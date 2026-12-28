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
const CACHE = 'usai-2019-lexus-rx-350-dc19c574-vdelta1228';
const PRECACHE = ["./", "client-concerns.html", "documents.html", "engine.html", "exterior.html", "index.html", "interior.html", "road-test.html", "scan.html", "tires-brakes.html", "trunk.html", "underneath.html", "vehicle-history.html", "video.html", "assets/cold-start-engine-web.mp4", "assets/diagnostic-report.pdf", "assets/display.woff2", "assets/engine-52-coolant-reservoir.jpg", "assets/engine-53-brake-fluid-reservoir.jpg", "assets/engine-54-oil-cap-underside.jpg", "assets/engine-55-oil-filler-neck.jpg", "assets/engine-56-oil-dipstick.jpg", "assets/engine-57-radiator-filler-neck.jpg", "assets/engine-58-radiator-cap.jpg", "assets/engine-59-engine-top-cover-off.jpg", "assets/engine-60-valve-cover-timing-area.jpg", "assets/engine-61-abs-module.jpg", "assets/engine-62-fuse-box-connectors.jpg", "assets/engine-63-battery.jpg", "assets/engine-64-battery-terminals.jpg", "assets/engine-65-air-intake-box.jpg", "assets/engine-66-engine-cover.jpg", "assets/engine-67-battery-test-report.jpg", "assets/engine-68-battery-tester.jpg", "assets/exterior-1-hero.jpg", "assets/exterior-10-exterior-passenger-rear.jpg", "assets/exterior-105-taillight-driver.jpg", "assets/exterior-106-taillight-passenger.jpg", "assets/exterior-107-headlight-passenger.jpg", "assets/exterior-108-headlight-driver.jpg", "assets/exterior-11-exterior-driver-rear.jpg", "assets/exterior-12-rear-bumper-closeup.jpg", "assets/exterior-13-rear-passenger-door-closeup.jpg", "assets/exterior-30-cover-hood-open.jpg", "assets/exterior-6-exterior-driver-front.jpg", "assets/exterior-7-exterior-front.jpg", "assets/exterior-8-exterior-passenger-side.jpg", "assets/exterior-9-exterior-passenger-front.jpg", "assets/history-1-vehicle-history-damage.jpg", "assets/icon-180.png", "assets/icon-192.png", "assets/icon-512.png", "assets/icon-512m.png", "assets/info-2-vin-windshield.jpg", "assets/info-3-window-sticker.jpg", "assets/info-4-door-jamb-vin.jpg", "assets/inspection-report-final.pdf", "assets/interior-101-scout-gps.jpg", "assets/interior-102-seat-heat-vent-parking-brake.jpg", "assets/interior-103-heated-steering-wheel.jpg", "assets/interior-104-radio-display.jpg", "assets/interior-18-center-console-storage.jpg", "assets/interior-19-steering-wheel-dash.jpg", "assets/interior-20-front-seats.jpg", "assets/interior-21-glove-box.jpg", "assets/interior-22-center-console.jpg", "assets/interior-23-dashboard-console.jpg", "assets/interior-24-front-passenger-door.jpg", "assets/interior-25-front-passenger-seat.jpg", "assets/interior-26-rear-passenger-seat-door.jpg", "assets/interior-27-rear-seat.jpg", "assets/interior-28-headliner-sunroof.jpg", "assets/interior-29-front-seatbacks.jpg", "assets/interior-90-key-fob.jpg", "assets/interior-93-climate-controls-lo.jpg", "assets/interior-94-climate-controls-hi.jpg", "assets/interior-95-climate-screen-hi.jpg", "assets/interior-96-climate-screen-lo.jpg", "assets/interior-98-backup-camera.jpg", "assets/listing-1.jpg", "assets/listing-2.jpg", "assets/listing-3.jpg", "assets/manifest.webmanifest", "assets/profile-render.png","assets/qr-delivery.png", "assets/road-100-dash-traction-indicator.jpg", "assets/road-109-road-dash-eco.jpg", "assets/road-110-road-dash-sport-cruise50.jpg", "assets/road-111-road-dash-sport-cruise40.jpg", "assets/road-112-road-dash-eco-return.jpg", "assets/road-113-road-dash-park-final.jpg", "assets/road-5-dash-odometer.jpg", "assets/road-97-dash-sport.jpg", "assets/road-99-dash-eco.jpg", "assets/scan-1-diagnostic-report.jpg", "assets/scan-69-scanner-vin.jpg", "assets/scan-70-scanner-profile.jpg", "assets/share.jpg", "assets/summary-1-page-final.pdf", "assets/tires-71-corner1-wheel.jpg", "assets/tires-72-corner1-dot.jpg", "assets/tires-73-corner1-tread-gauge.jpg", "assets/tires-74-corner1-strut.jpg", "assets/tires-75-corner1-rotor.jpg", "assets/tires-76-corner1-brake-pad.jpg", "assets/tires-77-corner2-wheel.jpg", "assets/tires-78-corner2-dot.jpg", "assets/tires-79-corner2-tread-gauge.jpg", "assets/tires-80-corner2-caliper.jpg", "assets/tires-81-corner2-brake-pad.jpg", "assets/tires-82-corner3-wheel.jpg", "assets/tires-83-corner3-dot.jpg", "assets/tires-84-corner3-tread-gauge.jpg", "assets/tires-85-corner3-caliper.jpg", "assets/tires-86-corner4-wheel.jpg", "assets/tires-87-corner4-dot.jpg", "assets/tires-88-corner4-tread-gauge.jpg", "assets/tires-89-corner4-caliper.jpg", "assets/trunk-14-trunk-cargo.jpg", "assets/trunk-15-spare-tire.jpg", "assets/trunk-16-jack-tools.jpg", "assets/trunk-17-cargo-cover.jpg", "assets/under-31-front-brake-cv.jpg", "assets/under-32-front-suspension-cv.jpg", "assets/under-33-oil-pan-filter.jpg", "assets/under-34-transmission-transfer.jpg", "assets/under-35-front-cv-axle.jpg", "assets/under-36-steering-rack-cv.jpg", "assets/under-37-exhaust-transmission.jpg", "assets/under-38-underbody-shield.jpg", "assets/under-39-exhaust-flex-catalyst.jpg", "assets/under-40-rear-suspension.jpg", "assets/under-41-rear-differential-coupling.jpg", "assets/under-42-rear-differential.jpg", "assets/under-43-rear-spring-caliper.jpg", "assets/under-44-rear-suspension-other.jpg", "assets/under-45-rear-subframe-spring.jpg", "assets/under-46-driveshaft-exhaust.jpg", "assets/under-47-driveshaft-center-bearing.jpg", "assets/under-48-front-knuckle-cv.jpg", "assets/under-49-oil-filter-closeup.jpg", "assets/under-50-oil-filter-side.jpg", "assets/under-51-oil-filter-pan.jpg", "assets/vehicle-history.pdf"];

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
