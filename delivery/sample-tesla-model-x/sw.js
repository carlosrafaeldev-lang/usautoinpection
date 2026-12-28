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
const CACHE = 'usai-sample-tesla-model-x-v91f1a901';
const PRECACHE = ["./", "assets/audio-summary-sample.mp3", "assets/display.woff2", "assets/img-00797c0504.jpg", "assets/img-039e5240ca.jpg", "assets/img-0642bc0c28.jpg", "assets/img-096ac44ac7.jpg", "assets/img-0fff7d37e9.jpg", "assets/img-12ed74669e.jpg", "assets/img-13748b5e0a.jpg", "assets/img-1472b77f17.jpg", "assets/img-16c3d02232.jpg", "assets/img-1b7683229e.jpg", "assets/img-1c1bee0874.jpg", "assets/img-1c411255a5.jpg", "assets/img-286005958e.jpg", "assets/img-28a9610ffe.jpg", "assets/img-2c3d1a3f69.jpg", "assets/img-2ecd8ce16c.jpg", "assets/img-302630dc9e.jpg", "assets/img-348e772dee.jpg", "assets/img-35604d99d4.jpg", "assets/img-3793f1a948.jpg", "assets/img-37c4f2db8f.jpg", "assets/img-3aa4447a04.jpg", "assets/img-3d23a38033.jpg", "assets/img-3d4a619935.jpg", "assets/img-3f958610a9.jpg", "assets/img-413bdd210c.jpg", "assets/img-414d5ebb19.jpg", "assets/img-41b208b65d.jpg", "assets/img-42b2da2ef0.jpg", "assets/img-42f4054a73.jpg", "assets/img-458e974d89.jpg", "assets/img-461b677020.jpg", "assets/img-4780c168aa.jpg", "assets/img-4be7d72ae1.jpg", "assets/img-50de55600c.jpg", "assets/img-52fe261a97.jpg", "assets/img-57472838c3.jpg", "assets/img-5cd4cb4ca9.jpg", "assets/img-5d3132380f.jpg", "assets/img-61fbe1c84a.jpg", "assets/img-6a52b6a553.jpg", "assets/img-6d33968484.jpg", "assets/img-6d3966db36.jpg", "assets/img-6de0c7dffb.jpg", "assets/img-6e8386f3a7.jpg", "assets/img-6ed7db594f.jpg", "assets/img-71ef1879cb.jpg", "assets/img-760ff28e92.jpg", "assets/img-768591d483.jpg", "assets/img-7942f9004e.jpg", "assets/img-7bc7c56c11.jpg", "assets/img-7bf1768679.jpg", "assets/img-7bf22f2e74.jpg", "assets/img-7ca6302629.jpg", "assets/img-7d2362e44d.jpg", "assets/img-7d2f169e6b.jpg", "assets/img-7eea0f7745.jpg", "assets/img-7fca490273.jpg", "assets/img-7ff76c9218.jpg", "assets/img-8132dc411d.jpg", "assets/img-82cd65a984.jpg", "assets/img-835898e72e.jpg", "assets/img-86811e38fd.jpg", "assets/img-8b8135d079.jpg", "assets/img-8ea6340e4b.jpg", "assets/img-93332d1fbd.jpg", "assets/img-950f72dcff.jpg", "assets/img-9585e1d623.jpg", "assets/img-9596c77777.jpg", "assets/img-95bb0af693.jpg", "assets/img-972b5cb415.jpg", "assets/img-9ac9e6c30a.jpg", "assets/img-9c48c43a8a.jpg", "assets/img-9c7ca0d715.jpg", "assets/img-a1e340c774.jpg", "assets/img-a3c8182d36.jpg", "assets/img-a4778654ec.jpg", "assets/img-a7e90f77a8.jpg", "assets/img-a8dc25d2a5.jpg", "assets/img-aaca679179.jpg", "assets/img-ab07bd561a.jpg", "assets/img-ac79f515c6.jpg", "assets/img-b086704d89.jpg", "assets/img-b2399233b8.jpg", "assets/img-b63d108715.jpg", "assets/img-b928e70ebd.jpg", "assets/img-b969738013.jpg", "assets/img-bfe5239ca5.jpg", "assets/img-c793cff279.jpg", "assets/img-c818f6e875.jpg", "assets/img-cd4f9052e8.jpg", "assets/img-d18a7a60ef.jpg", "assets/img-d469b39f28.jpg", "assets/img-d5e7d32a7f.jpg", "assets/img-d641461bd8.jpg", "assets/img-d7c15ed4a3.jpg", "assets/img-dc8b212e0c.jpg", "assets/img-e0d86932aa.jpg", "assets/img-e38ce71851.jpg", "assets/img-ecf7e0d864.jpg", "assets/img-f057ad1634.jpg", "assets/img-f2653ac0e3.jpg", "assets/img-f299673fcd.jpg", "assets/img-f3dc0ae437.jpg", "assets/img-f3e3ae1bd9.jpg", "assets/img-f48266c13f.jpg", "assets/img-f4e5208a67.jpg", "assets/img-f607601617.jpg", "assets/img-f86c077b29.jpg", "assets/img-fc1259896a.jpg", "assets/img-fc3116efc4.jpg", "assets/img-fd67afd27e.jpg", "assets/inspection-video-sample.mp4", "assets/profile-hero.jpg", "assets/share.jpg", "client-concerns.html", "documents.html", "engine.html", "exterior.html", "index.html", "interior.html", "report.pdf", "road-test.html", "scan.html", "tires-brakes.html", "trunk.html", "underneath.html", "vehicle-history.html", "video.html"];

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
