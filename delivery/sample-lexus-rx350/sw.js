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
const CACHE = 'usai-sample-lexus-rx350-v362faa55';
const PRECACHE = ["./", "client-concerns.html", "documents.html", "engine.html", "exterior.html", "index.html", "interior.html", "road-test.html", "scan.html", "tires-brakes.html", "trunk.html", "underneath.html", "vehicle-history.html", "video.html", "assets/audio-summary.mp3", "assets/cold-start-engine-start-and-idle.mp4", "assets/diagnostic-report.pdf", "assets/display.woff2", "assets/driver-door-handle-slight-play.mp4", "assets/engine-1-brake-fluid-reservoir.jpg", "assets/engine-10-oil-dipstick.jpg", "assets/engine-11-engine-bay-overview.jpg", "assets/engine-12-engine-cover-removed.jpg", "assets/engine-13-ecu-and-wiring.jpg", "assets/engine-14-abs-module-and-brake-lines.jpg", "assets/engine-15-intake-manifold-and-valve-cover.jpg", "assets/engine-16-radiator-and-upper-hose.jpg", "assets/engine-17-radiator-cap.jpg", "assets/engine-18-radiator-filler-neck.jpg", "assets/engine-19-engine-driver-side-top.jpg", "assets/engine-2-brake-fluid-cap-open.jpg", "assets/engine-20-fuse-box.jpg", "assets/engine-21-serpentine-belt-and-pulleys.jpg", "assets/engine-22-serpentine-belt-second-view.jpg", "assets/engine-3-brake-fluid-reservoir-max-and-min.jpg", "assets/engine-4-battery-test-result.jpg", "assets/engine-5-coolant-filler-neck.jpg", "assets/engine-6-coolant-reservoir.jpg", "assets/engine-7-coolant-reservoir-second-view.jpg", "assets/engine-8-oil-filler-cap.jpg", "assets/engine-9-oil-filler-neck-interior.jpg", "assets/exterior-1-fuel-door-and-cap.jpg", "assets/exterior-10-panel-edge-small-paint-marks.jpg", "assets/exterior-11-panel-reflection-light-surface-marks.jpg", "assets/exterior-12-front-panel-water-spots-and-light-marks.jpg", "assets/exterior-13-front-3-4-view-driver-side.jpg", "assets/exterior-2-driver-side-full-view.jpg", "assets/exterior-3-front-view.jpg", "assets/exterior-4-front-3-4-view-passenger-side.jpg", "assets/exterior-5-passenger-side-profile.jpg", "assets/exterior-6-rear-3-4-view-passenger-side.jpg", "assets/exterior-7-rear-view.jpg", "assets/exterior-8-rear-3-4-view-driver-side.jpg", "assets/exterior-9-side-mirror-scuff-marks.jpg", "assets/icon-180.png", "assets/icon-192.png", "assets/icon-512.png", "assets/icon-512m.png", "assets/inspection-report.pdf", "assets/interior-1-key-fob.jpg", "assets/interior-10-panoramic-moonroof-open.jpg", "assets/interior-11-moonroof-shade-closed.jpg", "assets/interior-12-cockpit-passenger-view.jpg", "assets/interior-13-rear-seats-passenger-side.jpg", "assets/interior-14-rear-door-panel-driver-side.jpg", "assets/interior-15-rear-armrest-light-scuffs.jpg", "assets/interior-16-rear-seats-driver-side.jpg", "assets/interior-17-front-seat-backs-and-rear-vents.jpg", "assets/interior-18-front-passenger-door-panel.jpg", "assets/interior-19-front-seats-passenger-side.jpg", "assets/interior-2-instrument-cluster-odometer-73-111-miles.jpg", "assets/interior-20-steering-wheel-and-center-stack.jpg", "assets/interior-21-glove-box.jpg", "assets/interior-22-front-passenger-door-panel-alternate.jpg", "assets/interior-23-drive-mode-dial.jpg", "assets/interior-24-seat-ventilation-switches.jpg", "assets/interior-25-heated-seat-switches.jpg", "assets/interior-26-parking-brake-engaged.jpg", "assets/interior-27-dash-switch-panel-hud-and-liftgate.jpg", "assets/interior-28-radio-fm-playing.jpg", "assets/interior-3-driver-door-panel-and-controls.jpg", "assets/interior-4-backup-camera-display.jpg", "assets/interior-5-climate-controls-and-seat-heating-cooling.jpg", "assets/interior-6-front-center-armrest-surface-cracking-close-up.jpg", "assets/interior-7-front-center-armrest-cracking-and-puncture.jpg", "assets/interior-8-driver-door-panel-full-view.jpg", "assets/interior-9-front-cabin-driver-side.jpg", "assets/listing-1-cover-photo-hood-open.jpg", "assets/manifest.webmanifest", "assets/profile-render.png", "assets/road-1-instrument-cluster-idle-in-park.jpg", "assets/road-2-road-test-51-mph.jpg", "assets/road-3-road-test-49-mph-cruise-set.jpg", "assets/road-4-road-test-48-mph.jpg", "assets/road-5-instrument-cluster-end-of-inspection.jpg", "assets/road-6-instrument-cluster-eco-mode.jpg", "assets/road-7-instrument-cluster-sport-mode.jpg", "assets/scan-1-scanner-vehicle-profile-confirmation.jpg", "assets/share.jpg", "assets/summary-1-page.pdf", "assets/tires-1-tire-and-wheel-front-driver.jpg", "assets/tires-10-tire-tread-rear-driver-second-view.jpg", "assets/tires-11-brake-rotor-rear-driver.jpg", "assets/tires-12-tire-and-wheel-rear-passenger.jpg", "assets/tires-13-tire-dot-rear-passenger.jpg", "assets/tires-14-tread-depth-gauge-rear-passenger.jpg", "assets/tires-15-tire-tread-rear-passenger.jpg", "assets/tires-16-tire-and-wheel-front-passenger.jpg", "assets/tires-17-tire-dot-front-passenger.jpg", "assets/tires-18-tread-depth-gauge-front-passenger.jpg", "assets/tires-19-front-strut-passenger-side.jpg", "assets/tires-2-tire-dot-front-driver-5124.jpg", "assets/tires-3-tread-depth-gauge-front-driver.jpg", "assets/tires-4-front-strut-driver-side.jpg", "assets/tires-5-brake-rotor-front-driver.jpg", "assets/tires-6-tire-and-wheel-rear-driver.jpg", "assets/tires-7-tire-dot-rear-driver-1821.jpg", "assets/tires-8-tread-depth-gauge-rear-driver.jpg", "assets/tires-9-tire-tread-rear-driver.jpg", "assets/trunk-1-cargo-area.jpg", "assets/trunk-2-spare-tire-well.jpg", "assets/trunk-3-spare-tire-dot-date-2619.jpg", "assets/trunk-4-spare-tire-and-jack-tools.jpg", "assets/trunk-5-jack-and-tools.jpg", "assets/under-1-front-cv-axle-and-knuckle.jpg", "assets/under-10-rear-underbody-wide-view.jpg", "assets/under-11-rear-suspension-opposite-side.jpg", "assets/under-12-rear-differential-coupling-side.jpg", "assets/under-13-rear-shock-mount-area.jpg", "assets/under-14-driveshaft-at-rear-differential.jpg", "assets/under-15-steering-rack-opposite-side.jpg", "assets/under-16-transfer-case-close-view.jpg", "assets/under-17-engine-oil-pan-and-filter.jpg", "assets/under-2-steering-rack-and-tie-rod.jpg", "assets/under-3-transmission-and-transfer-case-underside.jpg", "assets/under-4-transfer-case-and-oil-pan.jpg", "assets/under-5-driveshaft-and-catalytic-converter.jpg", "assets/under-6-driveshaft-center-bearing.jpg", "assets/under-7-fuel-tank-and-underbody-panels.jpg", "assets/under-8-rear-suspension-coil-and-shock.jpg", "assets/under-9-rear-differential.jpg", "assets/vehicle-history.pdf"];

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
