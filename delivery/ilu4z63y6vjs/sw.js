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
const CACHE = 'usai-ilu4z63y6vjs-ab9672fd';
const PRECACHE = ["./", "index.html", "documents.html", "exterior.html", "interior.html", "tires-brakes.html", "engine.html", "underneath.html", "trunk.html", "scan.html", "road-test.html", "videos.html", "assets/manifest.webmanifest", "assets/share.jpg", "assets/display.woff2", "assets/001 Driver Side Profile.jpg", "assets/002 VIN Manufacturer Label.jpg", "assets/003 Tire and Loading Placard.jpg", "assets/004 Key Fob - One Key.jpg", "assets/005 Instrument Cluster Odometer 77546.jpg", "assets/006 Dent Rear Quarter Driver Close-Up.jpg", "assets/007 Rear Quarter Driver Wide.jpg", "assets/008 Scratch Rear Bumper Close-Up.jpg", "assets/009 Rear Bumper Scuffs.jpg", "assets/010 Rear Glass Adhesive Residue.jpg", "assets/011 Rear Spoiler Faded.jpg", "assets/012 Battery Test Report.jpg", "assets/013 Road Test Cluster 45.jpg", "assets/014 Road Test Cluster 53.jpg", "assets/015 Center Console Controls.jpg", "assets/016 Infotainment Compass No Nav.jpg", "assets/017 Warning Guidance.jpg", "assets/018 Maintenance Monitor.jpg", "assets/019 Infotainment Compass.jpg", "assets/020 Climate Controls Heated Seats.jpg", "assets/021 Cluster After Road Test 77550.jpg", "assets/022 Infotainment Screen Stained.jpg", "assets/023 Backup Camera Working.jpg", "assets/024 Cluster Sport Mode.jpg", "assets/025 Tachometer Brake Light.jpg", "assets/026 Parking Brake Switch.jpg", "assets/027 Driver Seat Bolster Wear.jpg", "assets/028 Driver Seat Backrest Scuffs.jpg", "assets/029 Driver Seat Overall.jpg", "assets/030 Front Cabin Overview.jpg", "assets/031 Driver Footwell Floor Mat.jpg", "assets/032 Sunroof Headliner.jpg", "assets/033 Front Seats Passenger Side.jpg", "assets/034 Driver Door Panel Open.jpg", "assets/035 Rear Seats.jpg", "assets/036 Rear Console Vents.jpg", "assets/037 Rear Door Panel Passenger.jpg", "assets/038 Headliner Rear.jpg", "assets/039 Fuel Door Cap.jpg", "assets/040 Cargo Area.jpg", "assets/041 Spare Tire Tools.jpg", "assets/042 Cargo View Forward.jpg", "assets/043 Rear Seats Driver Side.jpg", "assets/044 Rear Passenger Door Open.jpg", "assets/045 Front Passenger Door Panel.jpg", "assets/046 Front Cabin Passenger Side.jpg", "assets/047 Console Trim Marks.jpg", "assets/048 Console Storage USB.jpg", "assets/049 Dashboard Steering Wheel.jpg", "assets/050 Steering Wheel Wear.jpg", "assets/051 Dashboard HUD.jpg", "assets/052 Driver Side Profile Lights.jpg", "assets/053 Rear View Lights.jpg", "assets/054 Rear Three-Quarter Driver.jpg", "assets/055 Rear Three-Quarter Passenger.jpg", "assets/056 Front Three-Quarter Passenger.jpg", "assets/057 Front View Lights.jpg", "assets/058 Hood Paint Chips.jpg", "assets/059 Front Three-Quarter Driver.jpg", "assets/060 Headlight Passenger On.jpg", "assets/061 Headlight Driver On.jpg", "assets/062 Rear Brake Lights On.jpg", "assets/063 Tail Light Passenger.jpg", "assets/064 High Mount Brake Light.jpg", "assets/065 Tail Light Driver.jpg", "assets/066 AC Vent Temp 37F.jpg", "assets/067 Scanner VIN Read.jpg", "assets/068 Scanner Vehicle Profile.jpg", "assets/069 Tire Front Driver Wheel.jpg", "assets/070 Tire Front Driver DOT 4222.jpg", "assets/071 Tire Front Driver Gauge.jpg", "assets/072 Tire Front Driver Tread.jpg", "assets/073 Brake Front Driver Rotor.jpg", "assets/074 Brake Front Driver Pad.jpg", "assets/075 Suspension Front Driver Strut.jpg", "assets/076 Tire Rear Driver Wheel.jpg", "assets/077 Tire Rear Driver DOT 4222.jpg", "assets/078 Tire Rear Driver Gauge 8.jpg", "assets/079 Tire Rear Driver Tread.jpg", "assets/080 Brake Rear Driver Rotor.jpg", "assets/081 Tire Rear Passenger Wheel.jpg", "assets/082 Tire Rear Passenger DOT 4222.jpg", "assets/083 Tire Rear Passenger Gauge 8.jpg", "assets/084 Brake Rear Passenger Rotor.jpg", "assets/085 Tire Front Passenger Wheel.jpg", "assets/086 Front Passenger Lug Nut Missing.jpg", "assets/087 Tire Front Passenger DOT 1225.jpg", "assets/088 Tire Front Passenger Gauge 7.jpg", "assets/089 Suspension Front Passenger Strut.jpg", "assets/090 Panel Gauge 013.jpg", "assets/091 Panel Gauge Reading.jpg", "assets/092 Panel Gauge 010.jpg", "assets/093 Panel Gauge 010 B.jpg", "assets/094 Panel Gauge Reading B.jpg", "assets/095 Panel Scratches.jpg", "assets/096 Panel Gauge 010 C.jpg", "assets/097 Brake Fluid Reservoir Low.jpg", "assets/098 Coolant Reservoir Low.jpg", "assets/099 Engine Bay Overview.jpg", "assets/100 Battery Close-Up.jpg", "assets/101 Exhaust Manifold Heat Shield.jpg", "assets/102 Alternator.jpg", "assets/103 Engine Mount ABS.jpg", "assets/104 Engine Top Cover Removed.jpg", "assets/105 Oil Filler Cap.jpg", "assets/106 Oil Filler Neck Inside.jpg", "assets/107 Oil Filler Neck View.jpg", "assets/108 Engine Oil Dipstick.jpg", "assets/109 Oil Pan Gasket Leak.jpg", "assets/110 Oil Pan Gasket Leak B.jpg", "assets/111 Oil Pan Gasket Leak Wide.jpg", "assets/112 Underbody Front Suspension.jpg", "assets/113 Underbody Splash Shields.jpg", "assets/114 Front Caliper CV Boot.jpg", "assets/115 Steering Rack Tie Rod.jpg", "assets/116 Front Subframe Heat Shield.jpg", "assets/117 Exhaust Mid Pipe Valve.jpg", "assets/118 Rear Subframe Mount.jpg", "assets/119 Rear Suspension Coil Shock.jpg", "assets/120 Muffler Rear Subframe.jpg", "assets/121 Rear Suspension Other Side.jpg", "assets/122 Rear Subframe Exhaust Wide.jpg", "assets/123 Muffler Flange Rear.jpg", "assets/124 Rear Underbody Panel Arm.jpg", "assets/125 Steering Rack Boot Close.jpg", "assets/126 Cover Front Three-Quarter Hood Open.jpg", "assets/audio-summary.mp3", "assets/cx5-profile.png", "assets/diagnostic-report.pdf", "assets/engine-running-after-jump-start.mp4", "assets/engine-start-weak-battery.mp4", "assets/inspection-report.pdf", "assets/scan-page-1.png", "assets/scan-page-2.png", "assets/summary-1-page.pdf", "assets/vehicle-history.pdf"];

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
