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
const CACHE = 'usai-2025-mclaren-750s-6ad32a24-v688d1d4e';
const PRECACHE = ["./", "client-concerns.html", "convertible-top.html", "documents.html", "engine.html", "exterior.html", "index.html", "interior.html", "road-test.html", "tires-brakes.html", "trunk.html", "underneath.html", "vehicle-history.html", "video.html", "assets/audio-summary.mp3", "assets/convertible-top-1-cycle-mechanism.jpg", "assets/convertible-top-10-tonneau-angle1.jpg", "assets/convertible-top-11-tonneau-angle2.jpg", "assets/convertible-top-2-cycle-driver.jpg", "assets/convertible-top-3-rear-panel.jpg", "assets/convertible-top-4-cycle-passenger.jpg", "assets/convertible-top-5-mechanism-detail.jpg", "assets/convertible-top-6-tonneau.jpg", "assets/convertible-top-7-open-cabin-rear.jpg", "assets/convertible-top-8-open-cabin-top.jpg", "assets/convertible-top-9-open-cabin-nav.jpg", "assets/convertible-top-video.mp4", "assets/display.woff2", "assets/engine-1-limited-access.jpg", "assets/engine-2-limited-access.jpg", "assets/engine-3-limited-access.jpg", "assets/engine-4-limited-access.jpg", "assets/engine-5-limited-access.jpg", "assets/engine-6-limited-access.jpg", "assets/engine-7-limited-access.jpg", "assets/engine-8-limited-access.jpg", "assets/engine-9-limited-access.jpg", "assets/engine-running-video.mp4", "assets/exterior-1-hero.jpg", "assets/exterior-10-headlight-closeup-other.jpg", "assets/exterior-11-rear-spoiler-raised.jpg", "assets/exterior-12-rear-spoiler-raised-other.jpg", "assets/exterior-2-front-doors-open.jpg", "assets/exterior-3-front-driver-doors-open.jpg", "assets/exterior-4-driver-profile-lights.jpg", "assets/exterior-5-rear-driver-lights.jpg", "assets/exterior-6-rear.jpg", "assets/exterior-7-rear-passenger.jpg", "assets/exterior-8-front-passenger.jpg", "assets/exterior-9-headlight-closeup.jpg", "assets/frunk-1-open-driver.jpg", "assets/frunk-2-interior.jpg", "assets/frunk-3-open-passenger.jpg", "assets/icon-180.png", "assets/icon-192.png", "assets/icon-512.png", "assets/icon-512m.png", "assets/info-1-vin-plate.jpg", "assets/info-2-dealer-sticker.jpg", "assets/info-3-door-jamb-vin.jpg", "assets/info-4-tire-placard.jpg", "assets/inspection-report.pdf", "assets/interior-1-dash-odometer.jpg", "assets/interior-10-cabin-driver.jpg", "assets/interior-11-driver-seatback.jpg", "assets/interior-12-driver-cushion-console.jpg", "assets/interior-13-driver-controls.jpg", "assets/interior-14-pedals.jpg", "assets/interior-15-wheel-dash.jpg", "assets/interior-16-center-screen-parking.jpg", "assets/interior-17-reverse-camera.jpg", "assets/interior-18-aero-spoiler-buttons.jpg", "assets/interior-19-navigation-map.jpg", "assets/interior-2-sill-plaque.jpg", "assets/interior-20-audio-studio.jpg", "assets/interior-21-climate-lo.jpg", "assets/interior-22-audio-driver-focus.jpg", "assets/interior-23-climate-auto-lo.jpg", "assets/interior-24-climate-auto-hi.jpg", "assets/interior-25-climate-quick-cool.jpg", "assets/interior-26-light-controls.jpg", "assets/interior-3-key-fob.jpg", "assets/interior-4-cabin-passenger.jpg", "assets/interior-5-seats-detail.jpg", "assets/interior-6-console-open.jpg", "assets/interior-7-passenger-cushion.jpg", "assets/interior-8-seatbacks.jpg", "assets/interior-9-headliner.jpg", "assets/lights-operation-video.mp4", "assets/manifest.webmanifest", "assets/profile-render.png", "assets/share.jpg", "assets/summary-1-page.pdf", "assets/tires-1-fd-wheel.jpg", "assets/tires-10-rd-pad-gauge.jpg", "assets/tires-11-rd-pad-gauge-2.jpg", "assets/tires-12-rp-wheel.jpg", "assets/tires-13-rp-dot.jpg", "assets/tires-14-rp-tread-gauge.jpg", "assets/tires-15-rp-caliper.jpg", "assets/tires-16-rp-parking-caliper.jpg", "assets/tires-17-fp-wheel.jpg", "assets/tires-18-fp-dot.jpg", "assets/tires-19-fp-tread-gauge.jpg", "assets/tires-2-fd-tread-gauge.jpg", "assets/tires-20-fp-caliper-pad.jpg", "assets/tires-3-fd-pad-gauge.jpg", "assets/tires-4-fd-rotor.jpg", "assets/tires-5-fd-dot.jpg", "assets/tires-6-fd-suspension.jpg", "assets/tires-7-rd-wheel.jpg", "assets/tires-8-rd-dot.jpg", "assets/tires-9-rd-tread-gauge.jpg", "assets/under-1-transaxle-plate.jpg", "assets/under-10-underbody-panel-2.jpg", "assets/under-11-front-suspension-steering.jpg", "assets/under-12-lower-panel.jpg", "assets/under-13-hydraulic-pump.jpg", "assets/under-14-eibach-coilover.jpg", "assets/under-2-hydraulic-lines.jpg", "assets/under-3-rear-suspension.jpg", "assets/under-4-rear-arms.jpg", "assets/under-5-transaxle.jpg", "assets/under-6-transaxle-covers.jpg", "assets/under-7-front-suspension.jpg", "assets/under-8-front-suspension-2.jpg", "assets/under-9-underbody-panel.jpg", "assets/vehicle-history.pdf"];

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
