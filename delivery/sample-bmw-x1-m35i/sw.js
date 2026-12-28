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
const CACHE = 'usai-sample-bmw-x1-m35i-vd7b99b02';
const PRECACHE = ["./", "assets/display.woff2", "assets/hero.jpg", "assets/img-00d1bd223b.jpg", "assets/img-029d47b562.jpg", "assets/img-043b5912f1.jpg", "assets/img-06a71ac823.jpg", "assets/img-06c2fa5431.jpg", "assets/img-1079bf2b6a.jpg", "assets/img-12ed43b14f.jpg", "assets/img-2221c295a9.jpg", "assets/img-2eda88e1cc.jpg", "assets/img-33f1e9572b.jpg", "assets/img-37bd076e66.jpg", "assets/img-3b2aa32f9b.jpg", "assets/img-3e134c1808.jpg", "assets/img-411c570eae.jpg", "assets/img-41837ba920.jpg", "assets/img-42ce365b1f.jpg", "assets/img-4530e3282f.jpg", "assets/img-4d17421bb7.jpg", "assets/img-4eca6a8d39.jpg", "assets/img-4efb0e42d9.jpg", "assets/img-515cc139a2.jpg", "assets/img-51b03e6d19.jpg", "assets/img-5488221504.jpg", "assets/img-55a4d2a0cf.jpg", "assets/img-5c203997fe.jpg", "assets/img-603c98ffef.jpg", "assets/img-6923810e5b.jpg", "assets/img-697e231ec2.jpg", "assets/img-6d95fb8fae.jpg", "assets/img-6e421785c4.jpg", "assets/img-6fff82e3fe.jpg", "assets/img-701131f9ec.jpg", "assets/img-72c9e7ef63.jpg", "assets/img-747debecde.jpg", "assets/img-76c416b63e.jpg", "assets/img-78d552abcf.jpg", "assets/img-84d7f8b826.jpg", "assets/img-84e8c9a728.jpg", "assets/img-87d9d80329.jpg", "assets/img-8d93340299.jpg", "assets/img-8f10c3596d.jpg", "assets/img-8f85e61c5a.jpg", "assets/img-91f8ebbfb9.jpg", "assets/img-93a0339a8d.jpg", "assets/img-99dd530445.jpg", "assets/img-9b9d62a038.jpg", "assets/img-9cc721b3f6.jpg", "assets/img-9fad8aab78.jpg", "assets/img-a06b599ba5.jpg", "assets/img-a656396a1f.jpg", "assets/img-ab52d1c765.jpg", "assets/img-ac8111cda0.jpg", "assets/img-add31533ee.jpg", "assets/img-be2f3bdade.jpg", "assets/img-c0214389cf.jpg", "assets/img-c1895f7a1d.jpg", "assets/img-c9df74fbe6.jpg", "assets/img-cb4d5ee13c.jpg", "assets/img-cc494d3296.jpg", "assets/img-d98f5f6b14.jpg", "assets/img-d9e46b2a61.jpg", "assets/img-ddf91c4210.jpg", "assets/img-de66277c64.jpg", "assets/img-e4ee469541.jpg", "assets/img-e5603bfddf.jpg", "assets/img-e5ea86acd8.jpg", "assets/img-e66565e898.jpg", "assets/img-ea1a4f0606.jpg", "assets/img-eca6ad9acf.jpg", "assets/img-ed49dd5f9e.jpg", "assets/img-f664c46c1f.jpg", "assets/img-f797b5dd73.jpg", "assets/img-fc711b21a3.jpg", "assets/share.jpg", "documents.html", "engine.html", "exterior.html", "index.html", "interior.html", "report.pdf", "road-test.html", "scan.html", "tires-brakes.html", "trunk.html", "underneath.html", "vehicle-history.html"];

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
