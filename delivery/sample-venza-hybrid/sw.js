/* U.S. Auto Inspection — delivery page service worker.
   Scope-limited to this delivery folder: on first open it caches the page
   shell and every asset of THIS job (photos, audio, font, icons), so the
   client can reopen the whole inspection with no signal — at the dealer,
   in a concrete building, anywhere. Cache-first; a new build carries a new
   cache name and the old cache is dropped on activate. */
const CACHE = 'usai-sample-venza-hybrid-196a0a83';
const PRECACHE = ["./", "index.html", "documents.html", "exterior.html", "interior.html", "tires-brakes.html", "engine.html", "underneath.html", "trunk.html", "scan.html", "road-test.html", "assets/manifest.webmanifest", "assets/share.jpg", "assets/display.woff2", "assets/033.jpg", "assets/033.jpg", "assets/033.jpg", "assets/027.jpg", "assets/028.jpg", "assets/029.jpg", "assets/030.jpg", "assets/033.jpg", "assets/033.jpg", "assets/034.jpg", "assets/033.jpg", "assets/033.jpg", "assets/033.jpg", "assets/033.jpg", "assets/033.jpg", "assets/040.jpg", "assets/041.jpg", "assets/042.jpg", "assets/043.jpg", "assets/044.jpg", "assets/045.jpg", "assets/047.jpg", "assets/048.jpg", "assets/049.jpg", "assets/050.jpg", "assets/051.jpg", "assets/052.jpg", "assets/053.jpg", "assets/054.jpg", "assets/055.jpg", "assets/056.jpg", "assets/058.jpg", "assets/033.jpg", "assets/033.jpg", "assets/033.jpg", "assets/033.jpg", "assets/065.jpg", "assets/066.jpg", "assets/067.jpg", "assets/068.jpg", "assets/069.jpg", "assets/070.jpg", "assets/071.jpg", "assets/072.jpg", "assets/073.jpg", "assets/074.jpg", "assets/075.jpg", "assets/076.jpg", "assets/077.jpg", "assets/078.jpg", "assets/079.jpg", "assets/033.jpg", "assets/081.jpg", "assets/082.jpg", "assets/090.jpg", "assets/091.jpg", "assets/092.jpg", "assets/093.jpg", "assets/094.jpg", "assets/095.jpg", "assets/096.jpg", "assets/097.jpg", "assets/098.jpg", "assets/099.jpg", "assets/100.jpg", "assets/101.jpg", "assets/102.jpg", "assets/103.jpg", "assets/104.jpg", "assets/105.jpg", "assets/106.jpg", "assets/108.jpg", "assets/109.jpg", "assets/110.jpg", "assets/111.jpg", "assets/112.jpg", "assets/113.jpg", "assets/114.jpg", "assets/115.jpg", "assets/116.jpg", "assets/117.jpg", "assets/118.jpg", "assets/119.jpg", "assets/120.jpg", "assets/121.jpg", "assets/122.jpg", "assets/123.jpg", "assets/125.jpg", "assets/127.jpg", "assets/128.jpg", "assets/129.jpg", "assets/130.jpg", "assets/131.jpg", "assets/132.jpg", "assets/133.jpg", "assets/134.jpg", "assets/135.jpg", "assets/136.jpg", "assets/137.jpg", "assets/138.jpg", "assets/139.jpg", "assets/140.jpg", "assets/141.jpg", "assets/142.jpg", "assets/152.jpg", "assets/153.jpg", "assets/033.jpg", "assets/033.jpg", "assets/156.jpg", "assets/scanp1.png", "assets/scanp2.png", "assets/scanp3.png", "assets/summary-audio.mp3", "assets/venza-base.png"];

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

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // documents live on Drive — never intercepted
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match('index.html');
        return Response.error();
      });
    })
  );
});
