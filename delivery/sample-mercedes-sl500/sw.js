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
const CACHE = 'usai-sample-mercedes-sl500-v56ad2395';
const PRECACHE = ["./", "assets/audio-summary-sample.mp3", "assets/display.woff2", "assets/hero.jpg", "assets/img-03ef0db770.jpg", "assets/img-05738fcf18.jpg", "assets/img-080c1a438a.jpg", "assets/img-0c95b17431.jpg", "assets/img-0df3e2088b.jpg", "assets/img-16bfb68877.jpg", "assets/img-20f485e7f4.jpg", "assets/img-21db401398.jpg", "assets/img-227e0547d3.jpg", "assets/img-25ad482402.jpg", "assets/img-2801eb9b60.jpg", "assets/img-32d7fa9d2a.jpg", "assets/img-36cd2972e9.jpg", "assets/img-375dcb2b45.jpg", "assets/img-379515589f.jpg", "assets/img-3a58cdef6f.jpg", "assets/img-3d51b73dc4.jpg", "assets/img-40dec6cdc8.jpg", "assets/img-4409f57b98.jpg", "assets/img-453c76ab0e.jpg", "assets/img-45d3dac6b1.jpg", "assets/img-49ad617ae3.jpg", "assets/img-4a65813dd7.jpg", "assets/img-4b3ff1ae52.jpg", "assets/img-4d729440f3.jpg", "assets/img-500f673a86.jpg", "assets/img-53ac91244a.jpg", "assets/img-53f2120ea4.jpg", "assets/img-5489bb9bc4.jpg", "assets/img-54a50f3eb3.jpg", "assets/img-58c68fdd99.jpg", "assets/img-58e01145b8.jpg", "assets/img-5aa124776a.jpg", "assets/img-5bdb5c452e.jpg", "assets/img-5f6f49ed50.jpg", "assets/img-6164f245fb.jpg", "assets/img-6f77bc580c.jpg", "assets/img-780d4d8088.jpg", "assets/img-7c7813e072.jpg", "assets/img-7dfae4ac58.jpg", "assets/img-845ba425e6.jpg", "assets/img-85dbbb086f.jpg", "assets/img-88b0652679.jpg", "assets/img-896d4bb893.jpg", "assets/img-8ad08c4fab.jpg", "assets/img-8bd1cbb050.jpg", "assets/img-97713f5e2f.jpg", "assets/img-9c442d166b.jpg", "assets/img-9eca0eb221.jpg", "assets/img-a15fb6ff83.jpg", "assets/img-a27adbf5be.jpg", "assets/img-a74b5c7663.jpg", "assets/img-a84bb6fe34.jpg", "assets/img-ac8e96626d.jpg", "assets/img-ae90f43c77.jpg", "assets/img-aeeedd47b2.jpg", "assets/img-af767d8baf.jpg", "assets/img-b59bdb7459.jpg", "assets/img-bb900cd5c3.jpg", "assets/img-c9216590e2.jpg", "assets/img-c9b3c0bbec.jpg", "assets/img-cab5c1edd7.jpg", "assets/img-cfb839fa9d.jpg", "assets/img-d3a1d008ce.jpg", "assets/img-d5b43b2d30.jpg", "assets/img-d90f48a5d6.jpg", "assets/img-dab5e1caa7.jpg", "assets/img-dbaa3513be.jpg", "assets/img-e350b860a0.jpg", "assets/img-e754528760.jpg", "assets/img-e77477c129.jpg", "assets/img-ebc9b953f9.jpg", "assets/img-ebdb52f6cb.jpg", "assets/img-ed1d8cf515.jpg", "assets/img-eed8aea377.jpg", "assets/img-f17a6e84ca.jpg", "assets/img-f1c7aa7b1c.jpg", "assets/img-f22519839c.jpg", "assets/img-f236ce3b6a.jpg", "assets/img-f3da546cbb.jpg", "assets/img-f62d85ac48.jpg", "assets/img-f6aef43133.jpg", "assets/img-f9daffaf06.jpg", "assets/img-fa657047a7.jpg", "assets/img-fdb2895a39.jpg", "assets/pos_007.mp4", "assets/pos_077.mp4", "assets/pos_103.mp4", "assets/share.jpg", "documents.html", "engine.html", "exterior.html", "index.html", "interior.html", "report.pdf", "road-test.html", "scan.html", "tires-brakes.html", "trunk.html", "underneath.html", "vehicle-history.html", "video.html"];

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
