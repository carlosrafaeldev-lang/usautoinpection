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
const CACHE = 'usai-sample-lexus-is250c-3126e208';
const PRECACHE = ["./", "index.html", "documents.html", "client-concerns.html", "exterior.html", "interior.html", "tires-brakes.html", "engine.html", "underneath.html", "trunk.html", "scan.html", "road-test.html", "convertible-top.html", "videos.html", "assets/manifest.webmanifest", "assets/share.jpg", "assets/display.woff2", "assets/A-C vent temperature \u2014 37.2 F IR reading.jpg", "assets/Backup camera \u2014 working, parking sensor indicator.jpg", "assets/Battery date label \u2014 01-26.jpg", "assets/Battery tester report \u2014 12.10V, 282 CCA, SOH 22 percent.jpg", "assets/Battery \u2014 DieHard Silver, terminals and hold-down.jpg", "assets/Both smart key fobs \u2014 close-up on the console.jpg", "assets/Front 3-4 passenger side view.jpg", "assets/Brake fluid reservoir \u2014 fluid surface.jpg", "assets/Brake fluid reservoir \u2014 side view.jpg", "assets/COVER \u2014 front 3-4, hood open, top down.jpg", "assets/Cabin from the passenger side.jpg", "assets/Cabin \u2014 dashboard, wheel and front seats.jpg", "assets/Center console \u2014 shifter and both keys.jpg", "assets/Climate screen \u2014 TEMP HI both sides, outside 81 F.jpg", "assets/Cold start \u2014 engine start.mp4", "assets/Coolant reservoir \u2014 filler neck interior.jpg", "assets/Coolant reservoir \u2014 side view.jpg", "assets/Driver door panel \u2014 upper trim and controls.jpg", "assets/Driver floor mat \u2014 in place.jpg", "assets/Driver headlight and fog light \u2014 illuminated.jpg", "assets/Driver pedals \u2014 mat removed, brake, accelerator and parking brake pedal.jpg", "assets/Driver rear taillight \u2014 illuminated.jpg", "assets/Driver rear taillight \u2014 lens detail.jpg", "assets/Driver seat and cabin.jpg", "assets/Engine bay \u2014 full view, hood open.jpg", "assets/Engine bay \u2014 full view.jpg", "assets/Engine front \u2014 timing cover area.jpg", "assets/Engine oil dipstick \u2014 level check.jpg", "assets/Engine \u2014 intake manifold and valve cover.jpg", "assets/Engine \u2014 top view, intake and throttle body.jpg", "assets/Front 3-4 driver side view.jpg", "assets/Front 3-4 driver side \u2014 second angle.jpg", "assets/Front 3-4 passenger side view.jpg", "assets/Front 3-4 view \u2014 2014 Lexus IS 250C at the dealer.jpg", "assets/Front driver brake pad gauge \u2014 8 mm.jpg", "assets/Front driver brake rotor \u2014 close-up.jpg", "assets/Front driver tire \u2014 DOT 1324.jpg", "assets/Front driver tire \u2014 tread gauge 9-32.jpg", "assets/Front driver wheel and brake.jpg", "assets/Front driver wheel \u2014 rim close-up.jpg", "assets/Front passenger tire \u2014 DOT 1424.jpg", "assets/Front passenger tire \u2014 sidewall close-up at the rim.jpg", "assets/Front passenger tire \u2014 tread gauge 8-9-32.jpg", "assets/Front passenger wheel and brake.jpg", "assets/Front passenger wheel \u2014 rim and tire close-up.jpg", "assets/Front view \u2014 grille and headlights.jpg", "assets/Glove box \u2014 open.jpg", "assets/Hardtop cycle \u2014 decklid open, roof folding.jpg", "assets/Hardtop cycle \u2014 rear glass panel folding in.jpg", "assets/Hardtop cycle \u2014 roof panel folding over the cabin.jpg", "assets/Hardtop cycle \u2014 roof seated, decklid open.jpg", "assets/Hardtop cycle \u2014 trunk lid open, mechanism in motion.jpg", "assets/Hardtop full cycle \u2014 closes and reopens.mp4", "assets/Hardtop fully open \u2014 rear seats and tonneau.jpg", "assets/Hardtop stowed \u2014 rear glass panel in the trunk.jpg", "assets/Heater vent temperature \u2014 80.4 F IR reading.jpg", "assets/Hood at windshield base \u2014 dirt and grime buildup.jpg", "assets/Infotainment \u2014 CD playing, Track08.wav.jpg", "assets/Infotainment \u2014 Information screen.jpg", "assets/Infotainment \u2014 Setup screen.jpg", "assets/Infotainment \u2014 radio 101.1 WAVV-HD.jpg", "assets/Instrument cluster \u2014 ODO 102469.jpg", "assets/Instrument cluster \u2014 odometer 102,469 miles.jpg", "assets/Manufacturer label \u2014 driver door jamb.jpg", "assets/Navigation screen \u2014 map displayed.jpg", "assets/Navigation \u2014 Destination screen.jpg", "assets/Oil filler cap \u2014 underside.jpg", "assets/Oil filler neck \u2014 interior.jpg", "assets/Paint gauge \u2014 hood 0.20 mm nFe.jpg", "assets/Paint gauge \u2014 panel 2, 0.20 mm Fe.jpg", "assets/Paint gauge \u2014 panel 3, 0.20 mm Fe.jpg", "assets/Paint gauge \u2014 panel 4, 0.25 mm Fe.jpg", "assets/Paint gauge \u2014 panel 5, 0.25 mm Fe.jpg", "assets/Paint gauge \u2014 panel 6, 0.20 mm Fe.jpg", "assets/Passenger floor mat \u2014 Lexus mat in place.jpg", "assets/Passenger floor \u2014 carpet lifted, floor check.jpg", "assets/Passenger headlight and fog light \u2014 illuminated.jpg", "assets/Passenger rear taillight \u2014 illuminated.jpg", "assets/Passenger rear taillight \u2014 small crack in the lens.jpg", "assets/Passenger seat and door panel.jpg", "assets/Radiator cap and filler neck \u2014 closed.jpg", "assets/Radiator cap \u2014 underside.jpg", "assets/Radiator filler neck \u2014 coolant surface.jpg", "assets/Rear 3-4 driver side view.jpg", "assets/Rear 3-4 passenger side view.jpg", "assets/Rear bumper \u2014 panel below the driver taillight slightly out.jpg", "assets/Rear driver pad gauge \u2014 6 mm.jpg", "assets/Rear driver tire \u2014 DOT 4921.jpg", "assets/Rear driver tire \u2014 tread gauge 6-32.jpg", "assets/Rear driver wheel and brake.jpg", "assets/Rear parking sensor \u2014 small paint peel.jpg", "assets/Rear passenger pad gauge.jpg", "assets/Rear passenger tire \u2014 DOT 4921.jpg", "assets/Rear passenger tire \u2014 tread close-up 1.jpg", "assets/Rear passenger tire \u2014 tread close-up 2.jpg", "assets/Rear passenger tire \u2014 tread gauge 6-32.jpg", "assets/Rear passenger wheel and brake.jpg", "assets/Rear quarter panel and trunk lid \u2014 heavy dirt on the paint.jpg", "assets/Rear seat cushion \u2014 close-up.jpg", "assets/Rear seats and seat belts.jpg", "assets/Rear seats \u2014 light grey leather.jpg", "assets/Rear seats \u2014 second view.jpg", "assets/Rear view \u2014 trunk and taillights.jpg", "assets/Retractable hardtop panels \u2014 dirt spots, top closed.jpg", "assets/Road test \u2014 cluster at 33 mph, ODO 102470.jpg", "assets/Road test \u2014 cluster at 40 mph, cruise on.jpg", "assets/Road test \u2014 cluster at 55 mph, cruise active, ODO 102471.jpg", "assets/Road test \u2014 final cluster, ODO 102473 in Park.jpg", "assets/Road test \u2014 wipers operating, view through the windshield.jpg", "assets/Roof and trunk seals \u2014 close-up at the mechanism.jpg", "assets/Scanner \u2014 Autel MX808 VIN acquired.jpg", "assets/Scanner \u2014 vehicle profile confirmed IS250C 2014 4GR-FSE.jpg", "assets/Seat climate controls \u2014 heating dials.jpg", "assets/Seat climate controls \u2014 ventilation dials.jpg", "assets/Seat leather \u2014 bolster close-up 1.jpg", "assets/Seat leather \u2014 bolster close-up 2.jpg", "assets/Serpentine belt and pulleys.jpg", "assets/Spare tire \u2014 compact spare close-up.jpg", "assets/Steering wheel and instrument cluster.jpg", "assets/Third brake light \u2014 illuminated.jpg", "assets/Trunk lid \u2014 dirt and water spots across the surface.jpg", "assets/Trunk \u2014 cargo area, top stowed.jpg", "assets/Trunk \u2014 spare tire well with foam cover and jack handle.jpg", "assets/Underbody \u2014 catalytic converters and heat shields.jpg", "assets/Underbody \u2014 driveshaft U-joint at the rear differential.jpg", "assets/Underbody \u2014 engine oil pan and drain plug.jpg", "assets/Underbody \u2014 engine oil pan through the cover opening.jpg", "assets/Underbody \u2014 exhaust pipe and catalytic converter.jpg", "assets/Underbody \u2014 front lower control arm and subframe.jpg", "assets/Underbody \u2014 front steering and suspension, other corner.jpg", "assets/Underbody \u2014 front steering, tie rod and lower control arm.jpg", "assets/Underbody \u2014 front subframe brace and exhaust flange.jpg", "assets/Underbody \u2014 front subframe brace and exhaust.jpg", "assets/Underbody \u2014 front subframe mount and control arm bushing.jpg", "assets/Underbody \u2014 front suspension corner, strut and caliper.jpg", "assets/Underbody \u2014 lower cover hanging, clips missing.jpg", "assets/Underbody \u2014 rear axle and suspension links.jpg", "assets/Underbody \u2014 rear differential and driveshaft.jpg", "assets/Underbody \u2014 rear differential housing close-up.jpg", "assets/Underbody \u2014 rear differential, mounts and muffler.jpg", "assets/Underbody \u2014 rear suspension corner, coil spring and caliper.jpg", "assets/Underbody \u2014 rear suspension corner, coil spring and shock.jpg", "assets/Underbody \u2014 steering rack boot, tie rod and control arm.jpg", "assets/Underbody \u2014 transmission oil pan.jpg", "assets/VIN plate \u2014 windshield.jpg", "assets/Wheel lock key \u2014 in its bag.jpg", "assets/Windshield and wipers \u2014 cowl area.jpg", "assets/Windshield header and front roof seal.jpg", "assets/audio-summary.mp3", "assets/diagnostic-report.pdf", "assets/inspection-report.pdf", "assets/lexus-is250c-profile.png", "assets/Front 3-4 passenger side view.jpg", "assets/Front 3-4 passenger side view.jpg", "assets/summary-1-page.pdf", "assets/vehicle-history.pdf"];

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
