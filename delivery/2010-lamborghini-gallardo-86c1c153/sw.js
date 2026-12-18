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
const CACHE = 'usai-2010-lamborghini-gallardo-86c1c153-v6fcb7965';
const PRECACHE = ["./", "client-concerns.html", "convertible-top.html", "documents.html", "engine.html", "exterior.html", "index.html", "interior.html", "road-test.html", "scan.html", "tires-brakes.html", "trunk.html", "underneath.html", "vehicle-history.html", "video.html", "assets/audio-summary.mp3", "assets/convertible-top-1-soft-top.jpg", "assets/convertible-top-2-service-position.jpg", "assets/convertible-top-3-headliner-hole.jpg", "assets/convertible-top-video.mp4", "assets/diagnostic-report.pdf", "assets/display.woff2", "assets/engine-1-bay-topdown.jpg", "assets/engine-10-heat-shield.jpg", "assets/engine-11-ps-dipstick.jpg", "assets/engine-12-ps-reservoir.jpg", "assets/engine-13-oil-dipstick.jpg", "assets/engine-14-oil-cap.jpg", "assets/engine-15-oil-cap-2.jpg", "assets/engine-2-bay.jpg", "assets/engine-3-coolant-reservoir.jpg", "assets/engine-4-coolant-cap.jpg", "assets/engine-5-intake-throttles.jpg", "assets/engine-6-intake-hoses.jpg", "assets/engine-7-fuel-filler.jpg", "assets/engine-8-lines-fittings.jpg", "assets/engine-9-fuel-pump-area.jpg", "assets/engine-video.mp4", "assets/exterior-1-hero.jpg", "assets/exterior-10-rear-grille.jpg", "assets/exterior-11-headlight.jpg", "assets/exterior-12-headlight.jpg", "assets/exterior-13-taillight.jpg", "assets/exterior-14-taillight.jpg", "assets/exterior-15-front-bumper-crack.jpg", "assets/exterior-2-front-driver.jpg", "assets/exterior-3-rear-driver.jpg", "assets/exterior-4-rear.jpg", "assets/exterior-5-rear-passenger.jpg", "assets/exterior-6-passenger-profile.jpg", "assets/exterior-7-front-passenger.jpg", "assets/exterior-8-rear-quarter-closeup.jpg", "assets/exterior-9-rear-bumper-marker.jpg", "assets/history-1-vehicle-history-accidents.jpg", "assets/icon-180.png", "assets/icon-192.png", "assets/icon-512.png", "assets/icon-512m.png", "assets/info-1-vin-plate.jpg", "assets/info-2-door-jamb-plate.jpg", "assets/inspection-report.pdf", "assets/interior-1-dash-odometer.jpg", "assets/interior-10-seats.jpg", "assets/interior-11-overview.jpg", "assets/interior-12-seat-cushion.jpg", "assets/interior-13-seat-bolster.jpg", "assets/interior-14-seat-back.jpg", "assets/interior-15-driver-carpet.jpg", "assets/interior-16-cluster-warnings.jpg", "assets/interior-17-mirror-controls.jpg", "assets/interior-18-climate-controls.jpg", "assets/interior-19-vent-temp-135.jpg", "assets/interior-2-key-fob.jpg", "assets/interior-20-vent-temp-113.jpg", "assets/interior-21-vent-temp-64.jpg", "assets/interior-22-nav-map.jpg", "assets/interior-23-traffic.jpg", "assets/interior-24-screen-open.jpg", "assets/interior-25-fm-radio.jpg", "assets/interior-26-telephone.jpg", "assets/interior-27-cluster-icons.jpg", "assets/interior-28-backup-camera.jpg", "assets/interior-29-reading-lights.jpg", "assets/interior-3-dash-running.jpg", "assets/interior-4-glovebox-hinge.jpg", "assets/interior-5-glovebox-door.jpg", "assets/interior-6-passenger-footwell.jpg", "assets/interior-7-passenger-door.jpg", "assets/interior-8-console.jpg", "assets/interior-9-dash-stack.jpg", "assets/listing-1-vehicle-as-presented.jpg", "assets/manifest.webmanifest", "assets/profile-render.png", "assets/road-1-gear-2.jpg", "assets/road-2-gear-4.jpg", "assets/road-3-gear-4.jpg", "assets/road-4-gear-4.jpg", "assets/road-5-gear-6.jpg", "assets/road-6-esp-sport.jpg", "assets/road-7-aux-gauges.jpg", "assets/scan-1-vin-acquired.jpg", "assets/scan-2-vehicle-profile.jpg", "assets/scan-3-dtc-list.jpg", "assets/share.jpg", "assets/summary-1-page.pdf", "assets/tires-1-loading-label.jpg", "assets/tires-10-rp-sidewall.jpg", "assets/tires-11-rp-tread.jpg", "assets/tires-12-rp-parking-brake.jpg", "assets/tires-13-fp-wheel.jpg", "assets/tires-14-fp-sidewall.jpg", "assets/tires-15-fp-tread.jpg", "assets/tires-16-fp-caliper.jpg", "assets/tires-2-fd-wheel.jpg", "assets/tires-3-fd-dot.jpg", "assets/tires-4-fd-tread.jpg", "assets/tires-5-fd-brake-gauge.jpg", "assets/tires-6-rd-wheel.jpg", "assets/tires-7-rd-dot.jpg", "assets/tires-8-rd-tread.jpg", "assets/tires-9-rp-wheel.jpg", "assets/trunk-1-frunk-open.jpg", "assets/trunk-2-tool-bag.jpg", "assets/trunk-3-manual-case.jpg", "assets/trunk-4-frunk-side.jpg", "assets/under-1-differential.jpg", "assets/under-10-tie-rod.jpg", "assets/under-11-inner-structure.jpg", "assets/under-12-front-diff.jpg", "assets/under-13-diff-underside.jpg", "assets/under-14-diff-underside-2.jpg", "assets/under-15-fasteners-sheen.jpg", "assets/under-16-front-suspension-opp.jpg", "assets/under-2-suspension-exhaust.jpg", "assets/under-3-undertray.jpg", "assets/under-4-undertray.jpg", "assets/under-5-transaxle.jpg", "assets/under-6-oil-residue.jpg", "assets/under-7-fasteners.jpg", "assets/under-8-oil-spots.jpg", "assets/under-9-front-suspension.jpg", "assets/vehicle-history.pdf"];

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
