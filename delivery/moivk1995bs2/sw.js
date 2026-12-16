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
const CACHE = 'usai-moivk1995bs2-7e89f48a';
const PRECACHE = ["./", "index.html", "documents.html", "exterior.html", "interior.html", "tires-brakes.html", "engine.html", "underneath.html", "trunk.html", "scan.html", "road-test.html", "videos.html", "videos.html", "assets/manifest.webmanifest", "assets/share.jpg", "assets/display.woff2", "assets/1000442798_174_aob6.jpg", "assets/1000442799_175_cyat.jpg", "assets/1000442800_176_lne0.jpg", "assets/1000442801_177_lutd.jpg", "assets/1000442802_178_jx6a.jpg", "assets/1000442803_203_ejzk.jpg", "assets/1000442804_204_4sag.jpg", "assets/1000442805_205_9buk.jpg", "assets/1000442806_206_chvd.jpg", "assets/1000442807_207_n1dp.jpg", "assets/1000442808_208_eabw.jpg", "assets/1000442809_209_nywj.jpg", "assets/1000442810_210_66nn.jpg", "assets/1000442811_211_k59q.jpg", "assets/1000442812_212_ergo.jpg", "assets/1000442813_213_ocqg.jpg", "assets/1000442814_214_qxsh.jpg", "assets/1000442815_215_ab82.jpg", "assets/1000442816_216_zwb7.jpg", "assets/1000442817_217_0g6y.jpg", "assets/1000442818_218_vvwj.jpg", "assets/1000442819_219_1kt6.jpg", "assets/1000442820_220_sgsy.jpg", "assets/1000442821_221_jw2f.jpg", "assets/1000442822_222_4dak.jpg", "assets/1000442823_223_55ff.jpg", "assets/1000442824_224_q8sf.jpg", "assets/1000442825_225_lpeb.jpg", "assets/1000442826_226_9jzb.jpg", "assets/1000442827_227_7mxb.jpg", "assets/1000442828_228_ku4h.jpg", "assets/1000442829_229_j3e6.jpg", "assets/1000442830_230_xnly.jpg", "assets/1000442831_231_6q18.jpg", "assets/1000442834_232_lria.jpg", "assets/1000442836_233_r3em.jpg", "assets/1000442840_179_jlx5.jpg", "assets/1000442841_180_g8xh.jpg", "assets/1000442842_236_7ucm.jpg", "assets/1000442843_237_1s70.jpg", "assets/1000442844_238_zdoa.jpg", "assets/1000442845_181_u8f6.jpg", "assets/1000442846_182_lbif.jpg", "assets/1000442847_183_3hl6.jpg", "assets/1000442848_184_nu1f.jpg", "assets/1000442849_185_no7b.jpg", "assets/1000442850_186_9zl6.jpg", "assets/1000442851_187_krx4.jpg", "assets/1000442852_188_qld6.jpg", "assets/1000442853_189_7xhu.jpg", "assets/1000442854_190_6lm8.jpg", "assets/1000442855_191_o0gm.jpg", "assets/1000442856_192_erlv.jpg", "assets/1000442857_193_b5w5.jpg", "assets/1000442858_194_2pv8.jpg", "assets/1000442859_195_jp4s.jpg", "assets/1000442860_196_b2tb.jpg", "assets/1000442861_197_196v.jpg", "assets/1000442862_198_28nw.jpg", "assets/1000442863_199_sn61.jpg", "assets/1000442866_239_n2qo.jpg", "assets/1000442867_240_jfow.jpg", "assets/1000442868_241_yjde.jpg", "assets/1000442869_242_faxc.jpg", "assets/1000442870_243_qw5s.jpg", "assets/1000442871_244_qkq3.jpg", "assets/1000442872_245_sjc9.jpg", "assets/1000442873_246_gigm.jpg", "assets/1000442874_247_0si8.jpg", "assets/1000442875_248_9qle.jpg", "assets/1000442876_249_i0g4.jpg", "assets/1000442877_250_lbk9.jpg", "assets/1000442878_251_vr79.jpg", "assets/1000442879_252_6kba.jpg", "assets/1000442880_253_3k0o.jpg", "assets/1000442881_254_bxb3.jpg", "assets/1000442882_255_d1o6.jpg", "assets/1000442883_256_lj8a.jpg", "assets/1000442884_257_w5mr.jpg", "assets/1000442885_258_3tsa.jpg", "assets/1000442886_259_nhcx.jpg", "assets/1000442887_260_b3kt.jpg", "assets/1000442888_261_zqdh.jpg", "assets/1000442889_262_mwgc.jpg", "assets/1000442890_263_0w5b.jpg", "assets/1000442891_264_cb9e.jpg", "assets/1000442892_265_j4wv.jpg", "assets/1000442893_266_i61i.jpg", "assets/1000442894_267_fbzg.jpg", "assets/1000442896_268_djrb.jpg", "assets/1000442897_269_4jay.jpg", "assets/1000442899_270_d27c.jpg", "assets/1000442900_271_gcet.jpg", "assets/1000442901_272_cng1.jpg", "assets/1000442902_273_5mdd.jpg", "assets/1000442903_274_ahy0.jpg", "assets/1000442904_275_pxky.jpg", "assets/1000442905_276_g8gu.jpg", "assets/1000442906_277_s0zt.jpg", "assets/1000442907_278_hgtp.jpg", "assets/1000442908_279_sd70.jpg", "assets/1000442909_280_tfez.jpg", "assets/1000442910_281_050z.jpg", "assets/1000442911_282_hu0y.jpg", "assets/1000442912_283_imu6.jpg", "assets/1000442913_284_pqgh.jpg", "assets/1000442914_285_5uub.jpg", "assets/1000442915_286_nsh4.jpg", "assets/1000442916_287_llnz.jpg", "assets/1000442917_288_p6cs.jpg", "assets/1000442918_289_64ca.jpg", "assets/1000442919_290_la7t.jpg", "assets/1000442920_291_dmj8.jpg", "assets/1000442921_292_t0ks.jpg", "assets/audio-summary.mp3", "assets/audio-system-03.mp4", "assets/camaro-irocz-profile.png", "assets/engine-bay-closeup-02.mp4", "assets/engine-running-01.mp4", "assets/inspection-report.pdf", "assets/road-test-04.mp4", "assets/summary-1-page.pdf", "assets/vehicle-history.pdf"];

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
