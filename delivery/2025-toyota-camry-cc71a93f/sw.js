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
const CACHE = 'usai-2025-toyota-camry-cc71a93f-v5d7fbd1a';
const PRECACHE = ["./", "client-concerns.html", "documents.html", "engine.html", "exterior.html", "index.html", "interior.html", "road-test.html", "scan.html", "tires-brakes.html", "trunk.html", "underneath.html", "vehicle-history.html", "video.html", "assets/audio-summary.mp3", "assets/diagnostic-report.pdf", "assets/display.woff2", "assets/engine-1-full-bay.jpg", "assets/engine-10-inverter-hv-connector.jpg", "assets/engine-11-abs-actuator-lines.jpg", "assets/engine-12-exhaust-manifold-shield.jpg", "assets/engine-13-radiator-filler-neck.jpg", "assets/engine-14-radiator-cap-underside.jpg", "assets/engine-2-brake-fluid-reservoir.jpg", "assets/engine-3-coolant-reservoir-hoses.jpg", "assets/engine-4-coolant-washer-reservoirs.jpg", "assets/engine-5-oil-filler-opening.jpg", "assets/engine-6-oil-cap-underside.jpg", "assets/engine-7-dipstick.jpg", "assets/engine-8-cover-off-coils.jpg", "assets/engine-9-heat-shield-valve-cover.jpg", "assets/engine-bay-video-2-web.mp4", "assets/engine-hybrid-system-video-web.mp4", "assets/exterior-0-hero.jpg", "assets/exterior-1-panoramic-roof-open.jpg", "assets/exterior-10-rear-high.jpg", "assets/exterior-11-rear-lower-trim-scratch-chip.jpg", "assets/exterior-12-rear-bumper-faint-mark.jpg", "assets/exterior-13-rear-bumper-paint-chip.jpg", "assets/exterior-14-scratch-below-left-taillight.jpg", "assets/exterior-15-front-driver-fender-scratches.jpg", "assets/exterior-17-inner-rear-door-repair-evidence-wide.jpg", "assets/exterior-18-inner-rear-door-repair-evidence-closeup.jpg", "assets/exterior-2-front-driver-three-quarter.jpg", "assets/exterior-20-cover-hood-open.jpg", "assets/exterior-21-passenger-headlight-lit.jpg", "assets/exterior-22-driver-headlight-lit.jpg", "assets/exterior-23-passenger-taillight-lit.jpg", "assets/exterior-24-driver-taillight-lit.jpg", "assets/exterior-3-driver-profile.jpg", "assets/exterior-4-rear-driver-three-quarter.jpg", "assets/exterior-5-rear-straight.jpg", "assets/exterior-6-rear-passenger-three-quarter.jpg", "assets/exterior-7-passenger-profile.jpg", "assets/exterior-8-front-passenger-three-quarter.jpg", "assets/exterior-9-front-high.jpg", "assets/history-1-vehicle-history-accidents.jpg", "assets/icon-180.png", "assets/icon-192.png", "assets/icon-512.png", "assets/icon-512m.png", "assets/info-1-vin-plate.jpg", "assets/info-2-door-jamb-label.jpg", "assets/info-3-two-key-fobs.jpg", "assets/inspection-report.pdf", "assets/interior-1-dash-odometer.jpg", "assets/interior-10-climate-ventilated-seats.jpg", "assets/interior-11-panoramic-roof-inside.jpg", "assets/interior-12-console-drive-modes.jpg", "assets/interior-13-wireless-charger-ports.jpg", "assets/interior-14-roof-shade-closed.jpg", "assets/interior-15-driver-seat-wear.jpg", "assets/interior-16-front-cabin-driver-door.jpg", "assets/interior-17-driver-door-panel.jpg", "assets/interior-18-rear-passenger-door-panel.jpg", "assets/interior-19-rear-seats-belts-vents.jpg", "assets/interior-2-panoramic-rear-camera.jpg", "assets/interior-20-rear-driver-door-panel.jpg", "assets/interior-21-front-passenger-door-panel.jpg", "assets/interior-22-front-passenger-seat-cabin.jpg", "assets/interior-23-glovebox-open.jpg", "assets/interior-24-console-storage-open.jpg", "assets/interior-25-rear-seat-belts-latch.jpg", "assets/interior-26-rear-cabin-wide.jpg", "assets/interior-27-climate-hi-heat.jpg", "assets/interior-28-radio-favorites.jpg", "assets/interior-29-service-activation.jpg", "assets/interior-3-climate-panel-heated-seat.jpg", "assets/interior-30-vehicle-alerts.jpg", "assets/interior-4-side-camera-view.jpg", "assets/interior-5-panoramic-top-view.jpg", "assets/interior-6-cluster-normal-mode.jpg", "assets/interior-7-cluster-eco-mode.jpg", "assets/interior-8-cluster-sport-mode.jpg", "assets/interior-9-dashcam-unit.jpg", "assets/listing-1-dealer-price-sheet.jpg", "assets/listing-2-buyers-guide.jpg", "assets/listing-3-toyota-certified-sheet.jpg", "assets/manifest.webmanifest", "assets/profile-render.jpg", "assets/profile-render.png", "assets/road-1-cluster-23mph-cruise-message.jpg", "assets/road-2-cluster-29mph-adaptive-cruise.jpg", "assets/road-3-cluster-50mph-cruise-set.jpg", "assets/road-4-cluster-after-road-test.jpg", "assets/scan-1-scanner-model-select.jpg", "assets/scan-2-scanner-vin-voltage.jpg", "assets/scan-3-battery-tester-trunk.jpg", "assets/scan-4-battery-report-failed.jpg", "assets/scan-5-diagnostic-report-page.jpg", "assets/share.jpg", "assets/summary-1-page.pdf", "assets/tires-1-wheel-tire-full.jpg", "assets/tires-10-dot-closeup-third.jpg", "assets/tires-11-caliper-pad-third.jpg", "assets/tires-12-tread-gauge-third.jpg", "assets/tires-13-caliper-rotor-third.jpg", "assets/tires-14-rim-curb-rash.jpg", "assets/tires-15-wheel-tire-fourth.jpg", "assets/tires-16-tread-gauge-fourth.jpg", "assets/tires-17-caliper-pad-fourth.jpg", "assets/tires-18-rotor-fourth.jpg", "assets/tires-19-rim-lip-chips.jpg", "assets/tires-2-dot-closeup.jpg", "assets/tires-3-tread-gauge.jpg", "assets/tires-4-brake-rotor.jpg", "assets/tires-5-wheel-tire-second.jpg", "assets/tires-6-dot-closeup-second.jpg", "assets/tires-7-tread-gauge-second.jpg", "assets/tires-8-rear-caliper-pad.jpg", "assets/tires-9-wheel-tire-third.jpg", "assets/trunk-1-lid-open-liner.jpg", "assets/trunk-2-spare-dot-closeup.jpg", "assets/trunk-3-temporary-spare-in-well.jpg", "assets/trunk-4-jack-tools-tray.jpg", "assets/trunk-5-cargo-area-mats.jpg", "assets/under-1-front-suspension-cv.jpg", "assets/under-10-rear-spring-arms-other.jpg", "assets/under-11-rear-sway-link-exhaust.jpg", "assets/under-12-underbody-covers.jpg", "assets/under-13-steering-rack-boot.jpg", "assets/under-14-control-arm-bushing.jpg", "assets/under-15-front-cv-tie-rod.jpg", "assets/under-2-covers-splash-shields.jpg", "assets/under-3-underbody-cover.jpg", "assets/under-4-front-suspension-cv-other.jpg", "assets/under-5-tie-rod-steering.jpg", "assets/under-6-subframe-covers.jpg", "assets/under-7-rear-suspension-arms.jpg", "assets/under-8-rear-coil-spring.jpg", "assets/under-9-muffler-exhaust-tank.jpg", "assets/vehicle-history.pdf"];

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
