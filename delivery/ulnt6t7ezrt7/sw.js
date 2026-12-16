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
const CACHE = 'usai-ulnt6t7ezrt7-976c4574';
const PRECACHE = ["./", "index.html", "documents.html", "client-concerns.html", "exterior.html", "interior.html", "tires-brakes.html", "engine.html", "underneath.html", "trunk.html", "scan.html", "road-test.html", "videos.html", "videos.html", "assets/manifest.webmanifest", "assets/share.jpg", "assets/display.woff2", "assets/ABS Module and Brake Lines.jpg", "assets/Backup Camera Display.jpg", "assets/Battery Test Result.jpg", "assets/Body Panel Measurement 1.jpg", "assets/Body Panel Measurement 10.jpg", "assets/Body Panel Measurement 2.jpg", "assets/Body Panel Measurement 3.jpg", "assets/Body Panel Measurement 4.jpg", "assets/Body Panel Measurement 5.jpg", "assets/Body Panel Measurement 6.jpg", "assets/Body Panel Measurement 7.jpg", "assets/Body Panel Measurement 8.jpg", "assets/Body Panel Measurement 9.jpg", "assets/Brake Fluid - Cap Open.jpg", "assets/Brake Fluid Reservoir - MAX and MIN.jpg", "assets/Brake Fluid Reservoir.jpg", "assets/Brake Rotor - Front Driver.jpg", "assets/Brake Rotor - Rear Driver.jpg", "assets/Cargo Area.jpg", "assets/Climate Controls and Seat Heating-Cooling.jpg", "assets/Cockpit - Passenger View.jpg", "assets/Cold Start - Engine Start and Idle.mp4", "assets/Coolant - Filler Neck.jpg", "assets/Coolant Reservoir - Second View.jpg", "assets/Coolant Reservoir.jpg", "assets/Cover Photo - Hood Open.jpg", "assets/Dash Switch Panel - HUD and Liftgate.jpg", "assets/Door Jamb Label - VIN and Build Data.jpg", "assets/Drive Mode Dial.jpg", "assets/Driver Door Handle - Slight Play.mp4", "assets/Driver Door Panel - Full View.jpg", "assets/Driver Door Panel and Controls.jpg", "assets/Driver Side - Full View.jpg", "assets/Driveshaft Center Bearing.jpg", "assets/Driveshaft and Catalytic Converter.jpg", "assets/Driveshaft at Rear Differential.jpg", "assets/ECU and Wiring.jpg", "assets/Engine - Cover Removed.jpg", "assets/Engine - Driver Side Top.jpg", "assets/Engine Bay - Overview.jpg", "assets/Engine Oil Pan and Filter.jpg", "assets/Front 3-4 View - Driver Side.jpg", "assets/Front 3-4 View - Passenger Side.jpg", "assets/Front CV Axle and Knuckle.jpg", "assets/Front Cabin - Driver Side.jpg", "assets/Front Center Armrest - Cracking and Puncture.jpg", "assets/Front Center Armrest - Surface Cracking Close-Up.jpg", "assets/Front Panel - Water Spots and Light Marks.jpg", "assets/Front Passenger Door Panel - Alternate.jpg", "assets/Front Passenger Door Panel.jpg", "assets/Front Seat Backs and Rear Vents.jpg", "assets/Front Seats - Passenger Side.jpg", "assets/Front Strut - Driver Side.jpg", "assets/Front Strut - Passenger Side.jpg", "assets/Front View.jpg", "assets/Fuel Door and Cap.jpg", "assets/Fuel Tank and Underbody Panels.jpg", "assets/Fuse Box.jpg", "assets/Glove Box.jpg", "assets/Heated Seat Switches.jpg", "assets/Infotainment - Home Menu.jpg", "assets/Infotainment - Navigation and Radio.jpg", "assets/Instrument Cluster - Eco Mode.jpg", "assets/Instrument Cluster - End of Inspection.jpg", "assets/Instrument Cluster - Idle in Park.jpg", "assets/Instrument Cluster - Odometer 73,111 Miles.jpg", "assets/Instrument Cluster - Sport Mode.jpg", "assets/Intake Manifold and Valve Cover.jpg", "assets/Jack and Tools.jpg", "assets/Key Fob.jpg", "assets/Moonroof Shade - Closed.jpg", "assets/Oil Dipstick.jpg", "assets/Oil Filler Cap.jpg", "assets/Oil Filler Neck - Interior.jpg", "assets/Panel Edge - Small Paint Marks.jpg", "assets/Panel Reflection - Light Surface Marks.jpg", "assets/Panoramic Moonroof - Open.jpg", "assets/Parking Brake - Engaged.jpg", "assets/Passenger Side - Profile.jpg", "assets/Radiator Cap.jpg", "assets/Radiator Filler Neck.jpg", "assets/Radiator and Upper Hose.jpg", "assets/Radio - FM Playing.jpg", "assets/Rear 3-4 View - Driver Side.jpg", "assets/Rear 3-4 View - Passenger Side.jpg", "assets/Rear Armrest - Light Scuffs.jpg", "assets/Rear Differential - Coupling Side.jpg", "assets/Rear Differential.jpg", "assets/Rear Door Panel - Driver Side.jpg", "assets/Rear Seats - Driver Side.jpg", "assets/Rear Seats - Passenger Side.jpg", "assets/Rear Shock Mount Area.jpg", "assets/Rear Suspension - Coil and Shock.jpg", "assets/Rear Suspension - Opposite Side.jpg", "assets/Rear Underbody - Wide View.jpg", "assets/Rear View.jpg", "assets/Road Test - 48 MPH.jpg", "assets/Road Test - 49 MPH Cruise Set.jpg", "assets/Road Test - 51 MPH.jpg", "assets/Road Test - Climate Display 84F.jpg", "assets/Road Test - Climate Display Lo.jpg", "assets/Scanner - VIN Entry.jpg", "assets/Scanner - Vehicle Profile Confirmation.jpg", "assets/Seat Ventilation Switches.jpg", "assets/Serpentine Belt - Second View.jpg", "assets/Serpentine Belt and Pulleys.jpg", "assets/Side Mirror - Scuff Marks.jpg", "assets/Spare Tire - DOT Date 2619.jpg", "assets/Spare Tire Well.jpg", "assets/Spare Tire and Jack Tools.jpg", "assets/Steering Rack - Opposite Side.jpg", "assets/Steering Rack and Tie Rod.jpg", "assets/Steering Wheel and Center Stack.jpg", "assets/Tire DOT - Front Driver - 5124.jpg", "assets/Tire DOT - Front Passenger.jpg", "assets/Tire DOT - Rear Driver - 1821.jpg", "assets/Tire DOT - Rear Passenger.jpg", "assets/Tire Tread - Rear Driver - Second View.jpg", "assets/Tire Tread - Rear Driver.jpg", "assets/Tire Tread - Rear Passenger.jpg", "assets/Tire and Wheel - Front Driver.jpg", "assets/Tire and Wheel - Front Passenger.jpg", "assets/Tire and Wheel - Rear Driver.jpg", "assets/Tire and Wheel - Rear Passenger.jpg", "assets/Transfer Case - Close View.jpg", "assets/Transfer Case and Oil Pan.jpg", "assets/Transmission and Transfer Case - Underside.jpg", "assets/Tread Depth Gauge - Front Driver.jpg", "assets/Tread Depth Gauge - Front Passenger.jpg", "assets/Tread Depth Gauge - Rear Driver.jpg", "assets/Tread Depth Gauge - Rear Passenger.jpg", "assets/VIN Plate - Windshield.jpg", "assets/Window Sticker and Buyers Guide.jpg", "assets/audio-summary.mp3", "assets/diagnostic-report.pdf", "assets/inspection-report.pdf", "assets/lexus-rx350-profile.png", "assets/scan-page-1.png", "assets/scan-page-2.png", "assets/scan-page-3.png", "assets/summary-1-page.pdf", "assets/vehicle-history.pdf"];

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
