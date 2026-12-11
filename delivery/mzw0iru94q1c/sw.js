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
const CACHE = 'usai-mzw0iru94q1c-763f513d';
const PRECACHE = ["./", "index.html", "documents.html", "client-concerns.html", "exterior.html", "interior.html", "tires-brakes.html", "engine.html", "underneath.html", "trunk.html", "scan.html", "road-test.html", "assets/manifest.webmanifest", "assets/share.jpg", "assets/display.woff2", "assets/2021-Tesla-Model-Y-Long-Range-1-Page-Summary-Jorge-Benitez.pdf", "assets/2021-Tesla-Model-Y-Long-Range-Inspection-Report-Jorge-Benitez.pdf", "assets/audio-summary.mp3", "assets/documents-service-mode-vin-odometer.jpg", "assets/documents-vin-windshield-plate.jpg", "assets/ev-battery-graphic.jpg", "assets/ev-charge-port-open-1.jpg", "assets/ev-charge-port-open-2.jpg", "assets/ev-charge-port-status.jpg", "assets/ev-charging-check.jpg", "assets/ev-charging-screen.jpg", "assets/ev-controls-screen.jpg", "assets/ev-hv-battery.jpg", "assets/ev-hv-diagram.jpg", "assets/exterior-cover-front-trunk-open.jpg", "assets/exterior-driver-side-profile.jpg", "assets/exterior-front-three-quarter-driver.jpg", "assets/exterior-front-three-quarter-passenger.jpg", "assets/exterior-front-view.jpg", "assets/exterior-paint-chip-rear-hatch.jpg", "assets/exterior-passenger-side-profile.jpg", "assets/exterior-rear-three-quarter-driver.jpg", "assets/exterior-rear-three-quarter-passenger.jpg", "assets/exterior-rear-view.jpg", "assets/interior-cockpit.jpg", "assets/interior-driver-seat.jpg", "assets/interior-front-cabin-driver.jpg", "assets/interior-front-cabin-passenger.jpg", "assets/interior-front-driver-door.jpg", "assets/interior-front-passenger-door.jpg", "assets/interior-glass-roof.jpg", "assets/interior-glovebox.jpg", "assets/interior-rear-door-driver.jpg", "assets/interior-rear-door-passenger.jpg", "assets/interior-rear-seats-driver.jpg", "assets/interior-rear-seats-passenger.jpg", "assets/interior-rear-seats.jpg", "assets/scan-alerts-1.jpg", "assets/scan-alerts-2.jpg", "assets/scan-body-seats.jpg", "assets/scan-cameras.jpg", "assets/scan-drive-units.jpg", "assets/scan-driver-assist.jpg", "assets/scan-homelink.jpg", "assets/scan-hvil.jpg", "assets/scan-low-voltage.jpg", "assets/scan-maintenance.jpg", "assets/scan-self-driving.jpg", "assets/scan-steering-column.jpg", "assets/scan-steering.jpg", "assets/scan-wheel-config.jpg", "assets/tesla-profile.png", "assets/tires-fl-brake.jpg", "assets/tires-fl-dot.jpg", "assets/tires-fl-gauge.jpg", "assets/tires-fl-wheel.jpg", "assets/tires-fr-dot.jpg", "assets/tires-fr-gauge.jpg", "assets/tires-fr-gouge.jpg", "assets/tires-fr-wheel.jpg", "assets/tires-lr-brake.jpg", "assets/tires-lr-dot.jpg", "assets/tires-lr-gauge.jpg", "assets/tires-lr-wheel.jpg", "assets/tires-rr-cracking.jpg", "assets/tires-rr-dot.jpg", "assets/tires-rr-gauge.jpg", "assets/tires-rr-wheel.jpg", "assets/trunk-charging-case.jpg", "assets/trunk-frunk-open.jpg", "assets/trunk-frunk-tub.jpg", "assets/trunk-rear-trunk-open.jpg", "assets/trunk-seats-folded.jpg", "assets/trunk-underfloor-well.jpg", "assets/under-front-aero-panel.jpg", "assets/under-front-rack.jpg", "assets/under-front-suspension-driver.jpg", "assets/under-front-suspension-passenger.jpg", "assets/under-front-under-driver.jpg", "assets/under-front-under-passenger.jpg", "assets/under-pack-underside-1.jpg", "assets/under-pack-underside-2.jpg", "assets/under-pack-underside-close.jpg", "assets/under-rear-subframe.jpg", "assets/under-rear-suspension-driver.jpg", "assets/under-rear-suspension-spring.jpg"];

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
