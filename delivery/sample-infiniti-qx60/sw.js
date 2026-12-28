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
const CACHE = 'usai-sample-infiniti-qx60-v841873e3';
const PRECACHE = ["./", "assets/display.woff2", "assets/hero.jpg", "assets/img-0012a4d791.jpg", "assets/img-02f1e9acea.jpg", "assets/img-0322c8ebdb.jpg", "assets/img-04a6305135.jpg", "assets/img-059b68bf9c.jpg", "assets/img-068947499a.jpg", "assets/img-0e758eb3fc.jpg", "assets/img-15030f8c1f.jpg", "assets/img-151b7a8444.jpg", "assets/img-1b13c8bfa5.jpg", "assets/img-1b970bfe3c.jpg", "assets/img-1d3c66da99.jpg", "assets/img-20d7d12dc7.jpg", "assets/img-29b54217fe.jpg", "assets/img-2a3bde5685.jpg", "assets/img-2b2fc19eae.jpg", "assets/img-3969a1d1e8.jpg", "assets/img-3b112164aa.jpg", "assets/img-3de2785cb4.jpg", "assets/img-3f867cdb7b.jpg", "assets/img-48ba91d575.jpg", "assets/img-5157a30b8e.jpg", "assets/img-553d8782a9.jpg", "assets/img-573fbacd69.jpg", "assets/img-5d2f574cb3.jpg", "assets/img-5f5cf00f3b.jpg", "assets/img-684b289cc4.jpg", "assets/img-6bd3c5de32.jpg", "assets/img-75174da163.jpg", "assets/img-77f266414a.jpg", "assets/img-81347daa0e.jpg", "assets/img-83ce757fbc.jpg", "assets/img-8677a9c2a5.jpg", "assets/img-87ab73a41a.jpg", "assets/img-8a73f251fe.jpg", "assets/img-8d00d50bcc.jpg", "assets/img-8d03f5e0a3.jpg", "assets/img-98426a03c0.jpg", "assets/img-9868706bce.jpg", "assets/img-989a943b4a.jpg", "assets/img-a58e327e80.jpg", "assets/img-ad757d3013.jpg", "assets/img-ad899ac251.jpg", "assets/img-ae35640993.jpg", "assets/img-b023c591dc.jpg", "assets/img-b457184012.jpg", "assets/img-b46e5de069.jpg", "assets/img-bb4db14e25.jpg", "assets/img-bec36bd3c1.jpg", "assets/img-bf60c7cdcf.jpg", "assets/img-c91d7307e4.jpg", "assets/img-e27cddf894.jpg", "assets/img-e61a421fe8.jpg", "assets/img-e75cdd9393.jpg", "assets/img-efdff6b278.jpg", "assets/img-f014d2fe07.jpg", "assets/img-f788bb9b36.jpg", "assets/img-fce92fd7a9.jpg", "assets/img-fcf38cbf15.jpg", "assets/share.jpg", "client-concerns.html", "documents.html", "engine.html", "exterior.html", "index.html", "interior.html", "report.pdf", "road-test.html", "scan.html", "tires-brakes.html", "trunk.html", "underneath.html", "vehicle-history.html"];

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
