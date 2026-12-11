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
const CACHE = 'usai-7a4obg53ub7j-b6579add';
const PRECACHE = ["./", "index.html", "documents.html", "exterior.html", "interior.html", "tires-brakes.html", "engine.html", "underneath.html", "trunk.html", "scan.html", "road-test.html", "videos.html", "assets/manifest.webmanifest", "assets/share.jpg", "assets/display.woff2", "assets/01-ac-compressor-below.jpg", "assets/01-autel-vehicle-profile.jpg", "assets/01-driver-seat-cushion-tear.jpg", "assets/01-front-left-tire-wheel.jpg", "assets/01-main-front-three-quarter-driver.jpg", "assets/01-oil-filler-cap.jpg", "assets/01-vin-door-sticker.jpg", "assets/02-autel-vin-screen.jpg", "assets/02-dashboard-odometer.jpg", "assets/02-driver-seat-side-trim-cracked.jpg", "assets/02-engine-oil-pan-area.jpg", "assets/02-front-left-tread-gauge.jpg", "assets/02-hood-paint-chip.jpg", "assets/02-oil-filler-neck.jpg", "assets/03-driver-seat-cushion-wear.jpg", "assets/03-front-left-dot.jpg", "assets/03-hood-surface.jpg", "assets/03-single-key.jpg", "assets/03-transmission-case.jpg", "assets/03-transmission-dipstick.jpg", "assets/04-engine-oil-dipstick.jpg", "assets/04-fender-door-edge-scratches.jpg", "assets/04-front-cabin-overview.jpg", "assets/04-front-left-brake-pad-gauge.jpg", "assets/04-front-underside-pan-exhaust.jpg", "assets/045.jpg", "assets/047.jpg", "assets/048.jpg", "assets/049.jpg", "assets/05-engine-top-cover-removed.jpg", "assets/05-front-passenger-door-panel.jpg", "assets/05-front-subframe-control-arm-mount.jpg", "assets/05-rear-left-tread-gauge.jpg", "assets/05-wheel-arch-panel-edge-chip.jpg", "assets/06-brake-fluid-reservoir.jpg", "assets/06-front-control-arm-sway-bar.jpg", "assets/06-lower-door-edge-splash-guard.jpg", "assets/06-rear-left-tire-wheel.jpg", "assets/06-second-row-bench.jpg", "assets/07-ceiling-console-rear-entertainment.jpg", "assets/07-coolant-reservoir.jpg", "assets/07-front-brake-caliper-cv-boot.jpg", "assets/07-mirror-base-trim.jpg", "assets/07-rear-left-tread-closeup.jpg", "assets/08-inner-cv-boot-grease.jpg", "assets/08-panel-paint-scratch.jpg", "assets/08-power-steering-reservoir.jpg", "assets/08-rear-left-brake-pad-gauge.jpg", "assets/08-third-row-seat-backs.jpg", "assets/09-fender-apron-paint-peeling.jpg", "assets/09-front-suspension-tie-rod-cv.jpg", "assets/09-rear-entertainment-screen.jpg", "assets/09-rear-left-dot.jpg", "assets/09-rear-wheel-arch-rust-spots.jpg", "assets/10-front-fender-scratches.jpg", "assets/10-hood-underside-cowl-wiper.jpg", "assets/10-rear-console-climate-controls.jpg", "assets/10-rear-right-tire-wheel.jpg", "assets/10-rear-subframe-differential-1.jpg", "assets/11-driver-side-profile.jpg", "assets/11-rear-coil-spring-bump-stop.jpg", "assets/11-rear-right-rotor-hat-rust.jpg", "assets/11-serpentine-belt.jpg", "assets/11-third-row-seats-side.jpg", "assets/12-rear-right-tread-closeup.jpg", "assets/12-rear-subframe-differential-2.jpg", "assets/12-rear-three-quarter-passenger.jpg", "assets/12-second-row-passenger-side.jpg", "assets/12-washer-fluid-reservoir.jpg", "assets/13-ac-lines-firewall.jpg", "assets/13-rear-right-tread-gauge.jpg", "assets/13-rear-shock-closeup.jpg", "assets/13-rear-view-dealer-plate.jpg", "assets/13-second-row-driver-side.jpg", "assets/14-coolant-hoses-thermostat-housing.jpg", "assets/14-passenger-side-profile.jpg", "assets/14-rear-brake-caliper-links.jpg", "assets/14-rear-right-dot.jpg", "assets/14-rear-window-sunshade-1.jpg", "assets/15-front-right-tire-wheel.jpg", "assets/15-front-three-quarter-passenger.jpg", "assets/15-fuel-tank-shield-rust.jpg", "assets/15-hood-latch.jpg", "assets/15-rear-window-sunshade-2.jpg", "assets/156.jpg", "assets/16-engine-cover.jpg", "assets/16-front-cabin-passenger-side.jpg", "assets/16-front-right-tread-gauge.jpg", "assets/16-front-view.jpg", "assets/16-rear-brake-suspension-corner.jpg", "assets/17-battery-test-result.jpg", "assets/17-front-right-strut-spring.jpg", "assets/17-front-three-quarter-driver-2.jpg", "assets/17-passenger-seat-cushion-spot.jpg", "assets/18-ac-vent-thermometer.jpg", "assets/18-front-right-brake-rotor.jpg", "assets/18-fuel-tank-exhaust-below.jpg", "assets/18-glove-compartment-open.jpg", "assets/18-taillight-closeup.jpg", "assets/19-ac-low-side-pressure-gauge.jpg", "assets/19-dashboard-center-stack.jpg", "assets/19-front-right-dot.jpg", "assets/19-passenger-mirror.jpg", "assets/19-rear-bump-stop-closeup.jpg", "assets/20-center-console-cupholders.jpg", "assets/20-engine-cold-start-idle.mp4", "assets/20-floor-pan-exhaust-run.jpg", "assets/20-rear-liftgate-open.jpg", "assets/21-ac-lines-area.mp4", "assets/21-center-console-ports-connector.jpg", "assets/21-cover-hood-open.jpg", "assets/21-rear-shock-sway-bar-link.jpg", "assets/22-ac-compressor-closeup.mp4", "assets/22-fuel-tank-shield-muffler.jpg", "assets/22-rear-door-sunshade-mesh.jpg", "assets/23-ac-pressure-gauge.mp4", "assets/23-front-subframe-rust.jpg", "assets/23-rear-door-sunshade-full.jpg", "assets/24-front-strut-tie-rod-wheel-well.jpg", "assets/24-infotainment-enter-code-1.jpg", "assets/25-center-stack-enter-code.jpg", "assets/25-transfer-case-driveshaft.jpg", "assets/26-infotainment-enter-code-2.jpg", "assets/26-subframe-mount-rusted-bolts.jpg", "assets/27-backup-camera-view.jpg", "assets/27-front-fender-liner-torn.jpg", "assets/28-radio-knob-missing-1.jpg", "assets/29-radio-knob-missing-2.jpg", "assets/attn672.jpg", "assets/audio-summary.mp3", "assets/inspection-report.pdf", "assets/pilot-profile.png", "assets/scanp1.png", "assets/scanp2.png", "assets/summary-1-page.pdf"];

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
