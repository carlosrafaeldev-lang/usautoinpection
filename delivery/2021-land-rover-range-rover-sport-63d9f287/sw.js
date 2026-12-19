/* U.S. Auto Inspection — delivery page service worker.
   Scope-limited to this delivery folder: on first open it caches the page
   shell and every asset of THIS job (photos, audio, font, icons), so the
   client can reopen the whole inspection with no signal — at the dealer,
   in a concrete building, anywhere.

   UPDATE PROPAGATION (owner fix, Dec 10, 2026 — the old worker was pure
   cache-first for EVERYTHING, including page HTML, so a browser that had
   opened a delivery once kept serving the old build's pages from its cache
   even after a corrected build was published; the on-page registration also
   never asked for an update and never reloaded when a new worker took
   over. That combination stranded the owner on the pre-correction build):
   - The cache name is versioned by a fingerprint of the FULL build (page
     HTML + asset names/sizes + this worker's own source), so any content
     change — pages or media — produces a new cache and a byte-different
     sw.js, which is what makes the browser notice the update at all.
   - Page HTML / navigations are NETWORK-FIRST: online, the page always
     comes from the server (and refreshes the cache copy); the cache copy
     is only the offline fallback.
   - Media/assets stay cache-first for speed and offline use, with a
     background revalidate so a corrected file under the same name still
     refreshes itself.
   - install uses skipWaiting and activate claims open clients and drops
     every older usai-* cache; the page reloads itself once when a new
     worker takes control (see the registration in the page template), so
     an already-open delivery swaps to the new build on its own. */
const CACHE = 'usai-2021-land-rover-range-rover-sport-63d9f287-v3721d3e9';
const PRECACHE = ["./", "documents.html", "engine.html", "exterior.html", "index.html", "interior.html", "road-test.html", "scan.html", "tires-brakes.html", "trunk.html", "underneath.html", "vehicle-history.html", "video.html", "assets/diagnostic-report.pdf", "assets/display.woff2", "assets/engine-1-oil-cap.jpg", "assets/engine-10-brake-fluid.jpg", "assets/engine-11-brake-fluid-close.jpg", "assets/engine-2-filler-neck.jpg", "assets/engine-3-dipstick.jpg", "assets/engine-4-dipstick-close.jpg", "assets/engine-5-valve-cover.jpg", "assets/engine-6-valve-cover-left.jpg", "assets/engine-7-coolant-reservoir.jpg", "assets/engine-8-coolant-inside.jpg", "assets/engine-9-coolant-cap.jpg", "assets/exterior-0-cover.jpg", "assets/exterior-1-hero.jpg", "assets/exterior-10-walkaround-2.jpg", "assets/exterior-11-walkaround-3.jpg", "assets/exterior-12-walkaround-4.jpg", "assets/exterior-13-walkaround-5.jpg", "assets/exterior-14-walkaround-6.jpg", "assets/exterior-15-walkaround-7.jpg", "assets/exterior-16-walkaround-8.jpg", "assets/exterior-2-taillight-left.jpg", "assets/exterior-3-taillight-left-close.jpg", "assets/exterior-4-taillight-right.jpg", "assets/exterior-5-taillight-close.jpg", "assets/exterior-6-lower-trim.jpg", "assets/exterior-7-pillar-trim.jpg", "assets/exterior-8-badge.jpg", "assets/exterior-9-walkaround-1.jpg", "assets/icon-180.png", "assets/icon-192.png", "assets/icon-512.png", "assets/icon-512m.png", "assets/info-1-vin-plate.jpg", "assets/info-2-tire-label.jpg", "assets/info-3-door-vin-label.jpg", "assets/info-4-key.jpg", "assets/inspection-report.pdf", "assets/interior-1-dash.jpg", "assets/interior-10-grass-gravel-snow.jpg", "assets/interior-11-mud-ruts.jpg", "assets/interior-12-sand.jpg", "assets/interior-13-radio.jpg", "assets/interior-14-front-camera.jpg", "assets/interior-15-vehicle-info.jpg", "assets/interior-2-rear-camera.jpg", "assets/interior-3-climate.jpg", "assets/interior-4-suspension-controls.jpg", "assets/interior-5-terrain-controls.jpg", "assets/interior-6-offroad-height.jpg", "assets/interior-7-navigation.jpg", "assets/interior-8-comfort.jpg", "assets/interior-9-eco.jpg", "assets/manifest.webmanifest", "assets/profile-render.jpg", "assets/profile-render.png", "assets/road-1-dash-55.jpg", "assets/road-2-dash-61.jpg", "assets/road-3-dash-cruise.jpg", "assets/road-4-dash-parked.jpg", "assets/scan-1-autel-connected.jpg", "assets/scan-2-autel-voltage.jpg", "assets/scan-3-report-page1.jpg", "assets/share.jpg", "assets/summary-1-page.pdf", "assets/vehicle-history.pdf"];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(PRECACHE.map(u => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('usai-') && k !== CACHE)
                                   .map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isPageRequest(req, url) {
  return req.mode === 'navigate' || req.destination === 'document'
      || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // documents live on Drive — never intercepted
  if (url.pathname.endsWith('/sw.js')) return; // the worker's own update check always goes to the network

  if (isPageRequest(req, url)) {
    // NETWORK-FIRST for pages: a republished correction is seen on the very
    // next open; the cache copy below is only the offline fallback.
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then(hit => hit || caches.match('index.html'))
      )
    );
    return;
  }

  // Assets: cache-first (fast, works offline) + background revalidate so a
  // replaced file under the same name does not stay stale forever.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const refresh = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => null);
      if (hit) {
        if (!req.headers.has('range')) e.waitUntil(refresh);
        return hit;
      }
      return refresh.then(res => res || Response.error());
    })
  );
});
