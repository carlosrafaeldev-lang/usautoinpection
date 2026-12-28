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
const CACHE = 'usai-sample-mercedes-sl550-v33e62c9e';
const PRECACHE = ["./", "assets/display.woff2", "assets/hero.jpg", "assets/img-001dc7fc1e.jpg", "assets/img-04ffa7b10b.jpg", "assets/img-0691836459.jpg", "assets/img-078f49f3d6.jpg", "assets/img-0bb387bc74.jpg", "assets/img-0f4bded3fa.jpg", "assets/img-106cee2b02.jpg", "assets/img-115776fbea.jpg", "assets/img-12b5b2f60f.jpg", "assets/img-14bbc22bf9.jpg", "assets/img-1e3b2b5d24.jpg", "assets/img-1f6e287bc1.jpg", "assets/img-206898f574.jpg", "assets/img-265328cca7.jpg", "assets/img-2879e7b5bb.jpg", "assets/img-2b00dc2b25.jpg", "assets/img-2f44970545.jpg", "assets/img-2f56d18783.jpg", "assets/img-31053ce703.jpg", "assets/img-3263844fef.jpg", "assets/img-37d09afd59.jpg", "assets/img-3b72754ce7.jpg", "assets/img-3cb9666583.jpg", "assets/img-3e27c9010c.jpg", "assets/img-42cf4d9ad4.jpg", "assets/img-4392ee0492.jpg", "assets/img-45cae54f08.jpg", "assets/img-48d0da89fd.jpg", "assets/img-5173f0277c.jpg", "assets/img-5460f19e89.jpg", "assets/img-589b132e09.jpg", "assets/img-6467b277f4.jpg", "assets/img-6c6687c1c9.jpg", "assets/img-6c88dbc150.jpg", "assets/img-70eb1fff02.jpg", "assets/img-729d936e07.jpg", "assets/img-73d37256e4.jpg", "assets/img-7460f44b90.jpg", "assets/img-7544f04fb8.jpg", "assets/img-7643d268b7.jpg", "assets/img-78dfafdf2b.jpg", "assets/img-7d789d677d.jpg", "assets/img-7f4195e699.jpg", "assets/img-80b71d204f.jpg", "assets/img-83e314f00e.jpg", "assets/img-8690f9a2a7.jpg", "assets/img-86bf3d9667.jpg", "assets/img-88a8daa2c0.jpg", "assets/img-8cc1d3c952.jpg", "assets/img-8ed0a8c51a.jpg", "assets/img-9091cb47ed.jpg", "assets/img-98612c7edf.jpg", "assets/img-997454c9ca.jpg", "assets/img-99f067a4b6.jpg", "assets/img-9a68e19a80.jpg", "assets/img-9b028fcc0d.jpg", "assets/img-9b537554d8.jpg", "assets/img-9b62a4250f.jpg", "assets/img-9c34a29310.jpg", "assets/img-a05c41dc10.jpg", "assets/img-a667004975.jpg", "assets/img-a81a8d9630.jpg", "assets/img-ab9710102c.jpg", "assets/img-ac65b7ad97.jpg", "assets/img-ac8b5b10ea.jpg", "assets/img-ae85174724.jpg", "assets/img-b1c5113d3f.jpg", "assets/img-b245a890e1.jpg", "assets/img-b305b802a1.jpg", "assets/img-b3481d8340.jpg", "assets/img-b396f7a9ea.jpg", "assets/img-b65848bd2f.jpg", "assets/img-b72a8aba64.jpg", "assets/img-b7df941962.jpg", "assets/img-b8055fc398.jpg", "assets/img-baae9608bc.jpg", "assets/img-baf2e04b99.jpg", "assets/img-bd3dd58d68.jpg", "assets/img-bd74a8d139.jpg", "assets/img-bfd84610a0.jpg", "assets/img-bfe076e476.jpg", "assets/img-c8099bf444.jpg", "assets/img-cdf187ff9e.jpg", "assets/img-d0d04dc43e.jpg", "assets/img-d265b4e17d.jpg", "assets/img-d5dcd2fee3.jpg", "assets/img-d81bcd406a.jpg", "assets/img-dd4a4cec18.jpg", "assets/img-e1cae9b842.jpg", "assets/img-e6759681b3.jpg", "assets/img-ecb97e3247.jpg", "assets/img-ef7762ae2d.jpg", "assets/img-f557108c6c.jpg", "assets/img-f56feef7fa.jpg", "assets/img-f6804ecee0.jpg", "assets/img-fcff73dd8d.jpg", "assets/img-ff13660721.jpg", "assets/img-ffacb93239.jpg", "assets/share.jpg", "documents.html", "engine.html", "exterior.html", "index.html", "interior.html", "report.pdf", "road-test.html", "scan.html", "tires-brakes.html", "trunk.html", "underneath.html", "vehicle-history.html"];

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
