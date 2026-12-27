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
const CACHE = 'usai-sample-audi-s5-dae136d4';
const PRECACHE = ["./", "index.html", "documents.html", "client-concerns.html", "exterior.html", "interior.html", "tires-brakes.html", "engine.html", "underneath.html", "trunk.html", "scan.html", "road-test.html", "assets/manifest.webmanifest", "assets/share.jpg", "assets/display.woff2", "assets/045.jpg", "assets/047.jpg", "assets/048.jpg", "assets/049.jpg", "assets/156.jpg", "assets/2025-Audi-S5-Prestige-Sportback-1-Page-Summary-Sample--NUEVO2.pdf", "assets/2025-Audi-S5-Prestige-Sportback-Inspection-Report-Sample--NUEVO2.pdf", "assets/attn-color-main.jpg", "assets/attn-handle-1.jpg", "assets/attn-scan-vin.jpg", "assets/attn-underbody-panel.jpg", "assets/audio-summary.mp3", "assets/exterior-main-front-three-quarter.jpg", "assets/documents-dashboard-odometer-start.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/engine-ac-coolant-lines.jpg", "assets/engine-ac-service-ports.jpg", "assets/engine-belt-coolant-pipe.jpg", "assets/engine-brake-fluid-reservoir-booster.jpg", "assets/engine-brake-fluid-reservoir.jpg", "assets/engine-brake-fluid-strainer.jpg", "assets/engine-catalytic-converter.jpg", "assets/engine-coils-fuel-rail.jpg", "assets/engine-coolant-tank-inside.jpg", "assets/engine-coolant-tank-level.jpg", "assets/engine-coolant-tank.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/engine-engine-bay-overview.jpg", "assets/engine-engine-block-casing.jpg", "assets/engine-hood-emissions-label.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/engine-hpfp-area.jpg", "assets/engine-oil-filler-cap.jpg", "assets/engine-oil-filler-neck.jpg", "assets/engine-oil-filter-element.jpg", "assets/engine-oil-filter-pcv-area.jpg", "assets/engine-strut-tower-1.jpg", "assets/engine-strut-tower-2.jpg", "assets/engine-throttle-body.jpg", "assets/engine-turbo-heat-shield.jpg", "assets/engine-vacuum-breather-hoses.jpg", "assets/engine-water-pump-thermostat-module.jpg", "assets/exterior-carbon-mirror-cap-1.jpg", "assets/exterior-carbon-mirror-cap-2.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-door-handle-closeup-1.jpg", "assets/exterior-door-handle-closeup-2.jpg", "assets/exterior-driver-front-rocker-panel.jpg", "assets/exterior-front-grille-headlights.jpg", "assets/exterior-front-three-quarter-2.jpg", "assets/exterior-front-view-above.jpg", "assets/exterior-fuel-door-label.jpg", "assets/exterior-fuel-door-open.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-panoramic-roof.jpg", "assets/exterior-rear-glass.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-roof-from-above.jpg", "assets/exterior-side-profile-1.jpg", "assets/exterior-side-profile-2.jpg", "assets/exterior-windshield-1.jpg", "assets/exterior-windshield-2.jpg", "assets/interior-climate-panel-hi.jpg", "assets/interior-climate-panel-lo-1.jpg", "assets/interior-climate-panel-lo-2.jpg", "assets/interior-cockpit-fuel-view.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/interior-console-switch-row-1.jpg", "assets/interior-console-switch-row-2.jpg", "assets/interior-dashboard-passenger-view.jpg", "assets/interior-drive-select-screen.jpg", "assets/interior-driver-door-panel.jpg", "assets/interior-driver-footwell-pedals.jpg", "assets/interior-driver-lower-dash.jpg", "assets/interior-front-cabin-overview.jpg", "assets/interior-front-sport-seats-1.jpg", "assets/interior-front-sport-seats-2.jpg", "assets/interior-glove-compartment.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/interior-headliner-panoramic.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/interior-lane-assist-menu.jpg", "assets/interior-map-update-prompt.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/interior-mmi-myaudi-note.jpg", "assets/interior-mmi-online-services-note.jpg", "assets/interior-mmi-settings-menu.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/interior-park-assist-screen.jpg", "assets/interior-parking-brake-switch.jpg", "assets/interior-passenger-door-panel.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/interior-rear-armrest-closed.jpg", "assets/interior-rear-armrest-storage.jpg", "assets/interior-rear-bench.jpg", "assets/interior-rear-cabin-open-door.jpg", "assets/interior-rear-climate-display.jpg", "assets/interior-rear-door-panel.jpg", "assets/interior-rear-seats-from-front.jpg", "assets/interior-steering-wheel-cockpit.jpg", "assets/interior-telephone-screen.jpg", "assets/roadtest-cluster-after-road-test.jpg", "assets/roadtest-road-test-acc.jpg", "assets/roadtest-road-test-cluster-drive.jpg", "assets/roadtest-road-test-consumption.jpg", "assets/roadtest-road-test-cruise.jpg", "assets/roadtest-road-test-manual-mode.jpg", "assets/s5-profile.png", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/exterior-main-front-three-quarter.jpg", "assets/tires-front-dot-1.jpg", "assets/tires-front-dot-2.jpg", "assets/tires-front-pad-gauge.jpg", "assets/tires-front-rotor-2.jpg", "assets/tires-front-rotor-edge-2.jpg", "assets/tires-front-tread-gauge-1.jpg", "assets/tires-front-tread-gauge-2.jpg", "assets/tires-front-wheel-1.jpg", "assets/tires-front-wheel-2.jpg", "assets/tires-rear-caliper-pad-closeup.jpg", "assets/tires-rear-dot-1.jpg", "assets/tires-rear-dot-2.jpg", "assets/tires-rear-pad-gauge.jpg", "assets/tires-rear-rotor-pad-window.jpg", "assets/tires-rear-rotor-surface.jpg", "assets/tires-rear-tread-gauge-1.jpg", "assets/tires-rear-tread-gauge-2.jpg", "assets/tires-rear-wheel-1.jpg", "assets/tires-rear-wheel-2.jpg", "assets/trunk-hatch-underside.jpg", "assets/trunk-rubber-mat-set.jpg", "assets/trunk-spare-dot.jpg", "assets/trunk-trunk-electronics.jpg", "assets/trunk-trunk-quarter-panel.jpg", "assets/underneath-control-arm-boot-closeup.jpg", "assets/underneath-exhaust-mid-section.jpg", "assets/underneath-factory-muffler.jpg", "assets/underneath-front-cv-boot-arm.jpg", "assets/underneath-rear-differential-closeup.jpg", "assets/underneath-rear-differential-cv.jpg", "assets/underneath-rear-differential-exhaust.jpg", "assets/underneath-rear-subframe-arm.jpg", "assets/underneath-rear-suspension-damper.jpg", "assets/underneath-tie-rod-rack-boot.jpg", "assets/underneath-tie-rod-rack-cv.jpg", "assets/underneath-transmission-casing.jpg", "assets/underneath-underbody-panel-2.jpg", "assets/underneath-underbody-panel-arm.jpg", "assets/underneath-underbody-panels.jpg", "assets/underneath-underside-casing.jpg"];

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
