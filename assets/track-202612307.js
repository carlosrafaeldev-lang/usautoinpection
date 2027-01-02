/* U.S. Auto Inspection — first-party site measurement (Dec 24, 2026; Fase 2 Dec 30, 2026: unified asset, paid-click attribution, Clarity form masking;
   Round 3 Dec 26, 2026: CTA position, 404s, contact-form funnel,
   scroll depth + dwell, return-visitor id, sample engagement,
   outbound clicks; Jan 2, 2027: full-page section/link/button/form/select measurement + section & page dwell seconds).
   Sends tiny beacons to the booking worker's /track endpoint, which
   stores them in D1 `site_events`. Async and failure-silent: a
   tracking failure never affects the page. No personal data. */
(function () {
  'use strict';
  try {
    var ENDPOINT = 'https://usautoinspection-booking.mflautomotivegroup.workers.dev/track';
    var path = location.pathname;
    if (path.indexOf('/delivery/') === 0) return;

    function get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
    function set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
    function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function ldel(k) { try { localStorage.removeItem(k); } catch (e) {} }

    // Internal-browser marker (Dec 25, 2026): the owner's own browsers
    // register once by opening any site page with ?internal=1, which
    // sets a persistent localStorage flag; ?internal=0 removes it.
    // While the flag is set, every beacon carries i=1 and the server
    // stores the row as internal so the owner's own visits never
    // appear as client activity in alerts or the daily digest.
    var internalParam = null;
    try { internalParam = new URLSearchParams(location.search).get('internal'); } catch (e) { internalParam = null; }
    if (internalParam === '1') {
      lset('usai_internal', '1');
      showInternalNotice(true);
    } else if (internalParam === '0') {
      ldel('usai_internal');
      showInternalNotice(false);
    }
    var isInternal = lget('usai_internal') === '1';
    function showInternalNotice(marked) {
      try {
        var show = function () {
          if (document.getElementById('usai-internal-note')) return;
          var d = document.createElement('div');
          d.id = 'usai-internal-note';
          d.setAttribute('role', 'status');
          d.textContent = marked
            ? 'Este navegador quedó marcado como interno — tus visitas no contarán como clientes.'
            : 'Marcador interno eliminado — este navegador vuelve a contar como visita normal.';
          d.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483647;background:#101827;color:#fff;font:600 14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:12px 18px;border-radius:10px;border:2px solid #C9A227;box-shadow:0 8px 28px rgba(0,0,0,.35);max-width:min(92vw,560px);text-align:center;';
          document.body.appendChild(d);
          setTimeout(function () { try { d.remove(); } catch (e) {} }, 7000);
        };
        if (document.body) show();
        else document.addEventListener('DOMContentLoaded', show);
      } catch (e) { /* silent */ }
    }

    var sid = get('usai_sid');
    if (!sid) {
      sid = 's-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
      set('usai_sid', sid);
    }
    // Return-visitor id (Round 3, Dec 26, 2026): a random anonymous
    // id persisted in localStorage beside the first-touch record, so
    // reports can count sessions per visitor and visits before a
    // booking. No fingerprinting, no personal data — deleting site
    // data simply mints a fresh id.
    var vid = lget('usai_vid');
    if (!vid || !/^[A-Za-z0-9-]{8,64}$/.test(vid)) {
      vid = 'v-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
      lset('usai_vid', vid);
    }
    // Attribution (Dec 25, 2026; Fase 2 Dec 30, 2026): first-touch
    // source persisted in localStorage (`usai_ft`), with two honest
    // exceptions: (1) a NEW paid click id (gclid/wbraid/gbraid)
    // always refreshes the record — last paid click wins, because
    // that is the click Ads can be charged for; (2) a stored paid
    // click id expires after 90 days (the Ads offline window) and
    // stops attributing. utm_term/utm_content ride along. Referrer
    // is stored as origin+path only (never its query string).
    function cleanRef(r) { try { var u = new URL(r); return (u.origin + u.pathname).slice(0, 500); } catch (e) { return ''; } }
    function cleanId(v) { return String(v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 200); }
    function cleanUtm(v) { return String(v || '').trim().slice(0, 120); }
    function cleanAttr(a) {
      a = a || {};
      return { r: cleanRef(a.r), us: cleanUtm(a.us), um: cleanUtm(a.um), uc: cleanUtm(a.uc),
               ut: cleanUtm(a.ut), un: cleanUtm(a.un), g: cleanId(a.g), wb: cleanId(a.wb), gb: cleanId(a.gb) };
    }
    var q = new URLSearchParams(location.search);
    var cur = cleanAttr({ r: document.referrer || '', us: q.get('utm_source'), um: q.get('utm_medium'),
      uc: q.get('utm_campaign'), ut: q.get('utm_term'), un: q.get('utm_content'),
      g: q.get('gclid'), wb: q.get('wbraid'), gb: q.get('gbraid') });
    if (!cur.us) {
      var refCode = (q.get('ref') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
      if (refCode) { cur.us = 'referral'; cur.um = 'referral'; cur.uc = refCode; }
      else if (q.get('fbclid')) { cur.us = 'facebook'; cur.um = 'social'; }
      else if (q.get('ttclid')) { cur.us = 'tiktok'; cur.um = 'social'; }
      else if (q.get('msclkid')) { cur.us = 'bing'; cur.um = 'cpc'; }
    }
    var ftStored = null;
    try { ftStored = JSON.parse(lget('usai_ft') || 'null'); } catch (e) { ftStored = null; }
    var attr = null;
    if (cur.g || cur.wb || cur.gb) {
      attr = cur;
      if (!attr.us) { attr.us = 'google'; attr.um = 'cpc'; }
      try { lset('usai_ft', JSON.stringify(Object.assign({}, attr, { lp: path, ts: Date.now() }))); } catch (e) {}
    } else {
      try { attr = JSON.parse(get('usai_attr') || 'null'); } catch (e) { attr = null; }
      if (attr) attr = cleanAttr(attr);
      if (!attr || !(attr.us || attr.um || attr.uc || attr.g || attr.wb || attr.gb || attr.r)) {
        var ft = ftStored ? cleanAttr(ftStored) : null;
        var ftHasSource = !!(ft && (ft.us || ft.um || ft.uc || ft.g || ft.wb || ft.gb || ft.r));
        if (ftHasSource) {
          attr = ft;
          var paidTs = ftStored && ftStored.ts ? Number(ftStored.ts) : 0;
          if ((attr.g || attr.wb || attr.gb) && (!paidTs || Date.now() - paidTs > 90 * 24 * 3600000)) {
            attr.g = ''; attr.wb = ''; attr.gb = '';
            if (attr.um === 'cpc') { attr.us = ''; attr.um = ''; attr.uc = ''; attr.ut = ''; attr.un = ''; }
          }
        } else {
          attr = cur;
          if (!ftStored || cur.us || cur.um || cur.uc || cur.r) {
            try { lset('usai_ft', JSON.stringify(Object.assign({}, attr, { lp: path, ts: Date.now() }))); } catch (e) {}
          }
        }
      }
    }
    set('usai_attr', JSON.stringify(attr));
    // Automation marker the browser itself volunteers
    // (navigator.webdriver): sent as payload key `w` so reports can
    // flag probable-bot sessions. Reporting-side only — it changes
    // nothing about anyone's visit.
    var isWebdriver = false;
    try { isWebdriver = navigator.webdriver === true; } catch (e) { isWebdriver = false; }
    function send(t, d) {
      try {
        var o = { t: t, s: sid, v: vid, p: path, r: attr.r, us: attr.us, um: attr.um, uc: attr.uc, ut: attr.ut, un: attr.un, g: attr.g, wb: attr.wb, gb: attr.gb, i: isInternal ? 1 : 0, w: isWebdriver ? 1 : 0 };
        // Coarse qualifier for the event types that carry one (Dec 25,
        // 2026): failure category, step number, sample source, load ms,
        // content key or field id. The worker re-validates it against
        // a closed set per type; it never holds personal/typed data.
        if (d !== undefined && d !== null && d !== '') o.d = String(d);
        var payload = JSON.stringify(o);
        var body = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
        if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, body)) return;
        fetch(ENDPOINT, { method: 'POST', body: body, keepalive: true }).catch(function () {});
      } catch (e) { /* silent */ }
    }

    // Page-driven events (retention prompt, /book/ request + step +
    // sample hooks, form field errors) come through this forwarder;
    // anything not on the list is ignored.
    var PAGE_EVENTS = ['form_start', 'prompt_shown', 'prompt_dismissed', 'pay_step', 'pay_attempt', 'pay_failed', 'step_reached', 'sample_view', 'field_error', 'faq_open', 'read_more', 'survey_answer', 'contact_submit', 'request_submit', 'submit_error', 'video_play', 'video_25', 'video_50', 'video_75', 'video_complete', 'video_progress'];
    window.usaiTrack = function (t, d) { if (PAGE_EVENTS.indexOf(t) !== -1) send(t, d); };
    window.__usaiInternal = isInternal;
    // Clarity masking (Fase 2 Dec 30, 2026): every form control is
    // masked before the deferred Clarity tag can load, so typed
    // personal data is not recorded in session replays.
    try {
      var maskEls = document.querySelectorAll('form, input, textarea, select');
      for (var mi = 0; mi < maskEls.length; mi++) maskEls[mi].setAttribute('data-clarity-mask', 'true');
    } catch (e) { /* silent */ }

    // Once-per-session guards for the repeatable content events.
    function firedOnce(storeKey, key) {
      try {
        var arr = JSON.parse(get(storeKey) || '[]');
        if (arr.indexOf(key) !== -1) return true;
        arr.push(key);
        set(storeKey, JSON.stringify(arr));
        return false;
      } catch (e) { return false; }
    }
    function slug(s, max) {
      return String(s || '').toLowerCase().replace(/&[a-z]+;/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max || 40);
    }

    // Custom 404 page (Round 3): GitHub Pages serves 404.html AT the
    // attempted URL, so `path` here IS the dead URL the visitor (or
    // an ad) hit. The page marks itself with data-usai-404 on <body>;
    // we fire not_found INSTEAD of pageview so pageview counts stay
    // clean and the digest can list the dead paths hit.
    var is404 = false;
    try { is404 = !!(document.body && document.body.hasAttribute('data-usai-404')); } catch (e) { is404 = false; }

    if (is404) {
      send('not_found');
    } else if (path === '/book/') {
      send('book_enter');
      var form = document.getElementById('requestForm');
      if (form) {
        var started = false;
        var mark = function () { if (!started) { started = true; send('form_start'); } };
        form.addEventListener('pointerdown', mark);
        form.addEventListener('focusin', mark);
        form.addEventListener('input', mark);
      }
    } else if (document.getElementById('requestForm')) {
      // Measurement audit Jan 1, 2027: the 3-step request form now
      // also lives on / (#contact) and /contact/; form_start only
      // fired on /book/, so starts on the embedded form were
      // invisible in D1. Same once-per-pageview guard as /book/.
      send('pageview');
      var rForm = document.getElementById('requestForm');
      var rStarted = false;
      var rMark = function () { if (!rStarted) { rStarted = true; send('form_start'); } };
      rForm.addEventListener('pointerdown', rMark);
      rForm.addEventListener('focusin', rMark);
      rForm.addEventListener('input', rMark);
    } else if (path === '/booking-confirmed/') {
      send('pageview');
      // Request hand-off: request_submit fires on /book/ at submit;
      // this page only records the pageview.
    } else {
      send('pageview');
    }

    // CTA clicks (delegated, capture phase): tel: -> cta_call,
    // sms: -> cta_text, mailto: -> cta_email, links into /book/ ->
    // cta_book. The same handler watches the "Read more" expansion
    // buttons (review cards + findings cards): a click that EXPANDS
    // (aria-expanded not yet true) fires read_more once per card per
    // session, keyed by the card's topic / reviewer — published page
    // content, never visitor data.
    document.addEventListener('click', function (ev) {
      try {
        var t = ev.target;
        var btn = t && t.closest ? t.closest('.review-toggle, .fc-toggle') : null;
        if (btn && btn.getAttribute('aria-expanded') !== 'true') {
          var key = '';
          if (btn.classList.contains('fc-toggle')) {
            var topic = (btn.getAttribute('aria-label') || '').replace(/^Read more about\s+/i, '');
            if (!topic) { var card = btn.closest('.fc-card, .finding-card, .form-section, article, li, div'); var h = card ? card.querySelector('h3') : null; topic = h ? h.textContent : ''; }
            key = topic ? 'finding-' + slug(topic) : '';
          } else {
            var rc = btn.closest('.review-card') || btn.parentElement;
            var who = rc ? rc.querySelector('.who') : null;
            var name = '';
            if (who) { for (var i = 0; i < who.childNodes.length; i++) { if (who.childNodes[i].nodeType === 3) { name = who.childNodes[i].textContent; break; } } }
            key = name && name.trim() ? 'review-' + slug(name) : '';
            if (!key) {
              var all = document.querySelectorAll('.review-toggle');
              for (var j = 0; j < all.length; j++) { if (all[j] === btn) { key = 'review-' + (j + 1); break; } }
            }
          }
          if (key && !firedOnce('usai_rm', key)) send('read_more', key);
        }
        var a = t && t.closest ? t.closest('a') : null;
        if (!a) return;
        var href = a.getAttribute('href') || '';
        if (href.indexOf('tel:') === 0) send('cta_call', ctaPosition(a));
        else if (href.indexOf('sms:') === 0) send('cta_text', ctaPosition(a));
        else if (href.indexOf('mailto:') === 0) send('cta_email', ctaPosition(a));
        else if (ctaPosition(a) === 'book-exit') send('cta_email', 'book-exit');
        else if (path !== '/book/' && href.indexOf('/book') !== -1 && href.indexOf('/book-preview') === -1) send('cta_book', ctaPosition(a));
        else if (/^https?:\/\//i.test(href)) {
          // Outbound click (Round 3): a link leaving the site. Only a
          // short destination key is sent — never the full URL or its
          // query string.
          var host = '';
          try { host = new URL(href).hostname.toLowerCase(); } catch (e2) { host = ''; }
          if (host && host !== location.hostname.toLowerCase()) send('outbound', outboundKey(host));
        }
      } catch (e) { /* silent */ }
    }, true);

    // CTA position (Round 3, Dec 26, 2026): WHERE on the page the
    // tapped button lives, resolved from DOM ancestry so every page
    // using the standard chrome inherits it with no markup change.
    // An explicit data-cta-pos attribute on the link or an ancestor
    // wins, for one-off placements. Most specific context first:
    // the rescue card and the /book/ rail contain contact-card
    // buttons, and the rail's own context is the honest answer.
    // The retention soft prompt (#ownerPrompt) and the /book/
    // "Not ready yet?" panel (.undecided-panel) count as contact-card:
    // they are the same retention component family.
    function ctaPosition(a) {
      try {
        var tagged = a.closest ? a.closest('[data-cta-pos]') : null;
        if (tagged) return tagged.getAttribute('data-cta-pos');
        if (a.closest('#payRescue, .pay-rescue')) return 'rescue-card';
        if (a.closest('.book-rail')) return 'book-rail';
        if (a.closest('.mobile-menu')) return 'menu';
        if (a.closest('.sticky-bar, .sticky-pay')) return 'sticky-bar';
        if (a.closest('.site-header')) return 'header';
        if (a.closest('.hero-widget')) return 'hero-widget';
        if (a.closest('.risk-bar')) return 'green-card';
        if (a.closest('.oc-main, #ownerPrompt, .undecided-panel')) return 'contact-card';
        if (a.closest('footer, .site-footer, .book-footer')) return 'footer';
      } catch (e) { /* silent */ }
      return 'other';
    }
    // Hero-widget door (Round 3): the quick widget's "Book My
    // Inspection" is a <button> that navigates by JS, not an anchor,
    // so the delegated CTA handler never saw it — the main door was
    // invisible. Count its click as cta_book from the hero widget.
    try {
      var hwBtns = document.querySelectorAll('.hero-widget button');
      for (var hi = 0; hi < hwBtns.length; hi++) {
        hwBtns[hi].addEventListener('click', function () { send('cta_book', 'hero-widget'); }, true);
      }
    } catch (e) { /* silent */ }
    function outboundKey(host) {
      if (host === 'share.google' || host === 'g.page' || host === 'maps.google.com') return 'google-reviews';
      if (/(^|\.)facebook\.com$/.test(host)) return 'facebook';
      if (/(^|\.)instagram\.com$/.test(host)) return 'instagram';
      if (/(^|\.)tiktok\.com$/.test(host)) return 'tiktok';
      if (/(^|\.)youtube\.com$/.test(host) || host === 'youtu.be') return 'youtube';
      if (/(^|\.)google\.com$/.test(host)) return 'google';
      return slug(host.replace(/^www\./, ''), 40) || 'other';
    }

    // FAQ accordions (native <details>): one faq_open per question
    // per session, keyed by the slug of the question text itself.
    try {
      var details = document.querySelectorAll('details');
      for (var di = 0; di < details.length; di++) {
        // Measurement audit Jan 1, 2027: menu accordions (.mm-details
        // "More services"/"Company"), blog TOC, video transcript and
        // form option toggles (.opt-toggle "Add VIN...") are NOT FAQ
        // questions; counting them inflated faq_open (35 of 51 rows in
        // 7 days were menu opens). Real FAQ <details> carry no class.
        if (details[di].className) continue;
        if (details[di].closest && details[di].closest('form, header, nav, footer, .mobile-menu')) continue;
        (function (det) {
          det.addEventListener('toggle', function () {
            try {
              if (!det.open) return;
              var sum = det.querySelector('summary');
              var key = slug(sum ? sum.textContent : '');
              if (key && !firedOnce('usai_faq', key)) send('faq_open', key);
            } catch (e) { /* silent */ }
          });
        })(details[di]);
      }
    } catch (e) { /* silent */ }

    // Contact-form funnel (Round 3, Dec 26, 2026): /contact/ and the
    // home #contact form (#leadForm) get the same treatment as
    // /book/ — form_start on first interaction, step_reached per
    // form section (1-4), field_error with the field's element id
    // ONLY on a failed submit. The page's own validation marks bad
    // fields with .field-invalid; we read exactly what the visitor
    // sees marked, never a typed value. Path distinguishes the two
    // entrances (/contact/ vs /).
    try {
      var leadForm = document.getElementById('leadForm');
      if (leadForm) {
        var leadStarted = false;
        var markLead = function () { if (!leadStarted) { leadStarted = true; send('form_start'); } };
        leadForm.addEventListener('pointerdown', markLead);
        leadForm.addEventListener('focusin', markLead);
        leadForm.addEventListener('input', markLead);
        var sections = leadForm.querySelectorAll('.form-section');
        if (sections.length && window.IntersectionObserver) {
          var stepKey = 'usai_csteps_' + path;
          var stepObs = new IntersectionObserver(function (entries) {
            for (var i = 0; i < entries.length; i++) {
              if (!entries[i].isIntersecting) continue;
              var idx = Array.prototype.indexOf.call(sections, entries[i].target) + 1;
              if (idx >= 1 && idx <= 4 && !firedOnce(stepKey, String(idx))) send('step_reached', String(idx));
            }
          }, { threshold: 0.2 });
          for (var si = 0; si < sections.length; si++) stepObs.observe(sections[si]);
        }
        var lastErrCheck = 0;
        var checkLeadErrors = function () {
          var now = Date.now();
          if (now - lastErrCheck < 600) return; // click + submit = one attempt
          lastErrCheck = now;
          setTimeout(function () {
            try {
              var bad = leadForm.querySelectorAll('.field-invalid');
              for (var i = 0; i < bad.length; i++) {
                if (bad[i].id) send('field_error', bad[i].id);
              }
            } catch (e) { /* silent */ }
          }, 80);
        };
        leadForm.addEventListener('submit', checkLeadErrors, true);
        var leadSubmit = document.getElementById('leadSubmit');
        if (leadSubmit) leadSubmit.addEventListener('click', checkLeadErrors, true);
      }
    } catch (e) { /* silent */ }

    // Scroll depth + dwell (Round 3, Dec 26, 2026): milestones at
    // 25/50/75/100% of the page, each ONCE per pageview, plus ONE
    // page_dwell event with the seconds bucket when the page is
    // first hidden or left. Skipped on the funnel pages (/book/,
    // /booking-confirmed/ — step_reached covers them) and on the
    // 404 page. Volume: at most 5 extra events per pageview.
    function dwellBucket(sec) {
      if (sec < 10) return '0-10';
      if (sec < 30) return '10-30';
      if (sec < 60) return '30-60';
      if (sec < 120) return '60-120';
      if (sec < 300) return '120-300';
      return '300+';
    }
    try {
      if (!is404 && path !== '/book/' && path !== '/booking-confirmed/') {
        var pageStart = Date.now();
        var dwellSent = false;
        var sendDwell = function () {
          if (dwellSent) return;
          dwellSent = true;
          send('page_dwell', dwellBucket((Date.now() - pageStart) / 1000));
        };
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'hidden') sendDwell();
        });
        window.addEventListener('pagehide', sendDwell);
        var milestones = [25, 50, 75, 100];
        var reached = {};
        var checkScroll = function () {
          try {
            var doc = document.documentElement;
            var total = Math.max(doc.scrollHeight, document.body ? document.body.scrollHeight : 0);
            if (!total) return;
            var seen = (window.scrollY + window.innerHeight) / total * 100;
            for (var i = 0; i < milestones.length; i++) {
              var m = milestones[i];
              if (!reached[m] && seen >= m - 1) { reached[m] = true; send('scroll_depth', String(m)); }
            }
          } catch (e) { /* silent */ }
        };
        var scrollTick = false;
        window.addEventListener('scroll', function () {
          if (scrollTick) return;
          scrollTick = true;
          (window.requestAnimationFrame || setTimeout)(function () { scrollTick = false; checkScroll(); });
        }, { passive: true });
        checkScroll();
      }
    } catch (e) { /* silent */ }

    // Sample engagement, modal side (Round 3): on /book/, watch the
    // sample modal open/close from the host page — dwell bucket on
    // close (or page exit while open) plus the deepest scroll
    // fraction inside the sample iframe, sampled while open. The
    // sample artifact itself is untouched; this is host-side only.
    // (The standalone sample page carries its own snippet.)
    try {
      var sampleModal = document.getElementById('sampleModal');
      if (sampleModal && window.MutationObserver) {
        var sampleOpenAt = 0;
        var sampleMaxScroll = 0;
        var sampleTimer = null;
        var sampleFrameEl = document.getElementById('sampleFrame');
        var sampleScrollBucket = function (frac) {
          if (frac < 0.25) return '0-25';
          if (frac < 0.5) return '25-50';
          if (frac < 0.75) return '50-75';
          return '75-100';
        };
        var sampleTick = function () {
          try {
            var win = sampleFrameEl && sampleFrameEl.contentWindow;
            var doc = win && win.document;
            if (!doc || !doc.documentElement) return;
            var total = Math.max(doc.documentElement.scrollHeight, doc.body ? doc.body.scrollHeight : 0);
            if (!total) return;
            var frac = (win.scrollY + win.innerHeight) / total;
            if (frac > sampleMaxScroll) sampleMaxScroll = Math.min(frac, 1);
          } catch (e) { /* silent */ }
        };
        var sampleClose = function () {
          if (!sampleOpenAt) return;
          var sec = (Date.now() - sampleOpenAt) / 1000;
          sampleOpenAt = 0;
          if (sampleTimer) { clearInterval(sampleTimer); sampleTimer = null; }
          sampleTick();
          send('sample_dwell', dwellBucket(sec));
          send('sample_scroll', sampleScrollBucket(sampleMaxScroll));
          sampleMaxScroll = 0;
        };
        new MutationObserver(function () {
          try {
            if (!sampleModal.hidden && !sampleOpenAt) {
              sampleOpenAt = Date.now();
              sampleMaxScroll = 0;
              sampleTimer = setInterval(sampleTick, 2000);
            } else if (sampleModal.hidden && sampleOpenAt) {
              sampleClose();
            }
          } catch (e) { /* silent */ }
        }).observe(sampleModal, { attributes: true, attributeFilter: ['hidden'] });
        window.addEventListener('pagehide', sampleClose);
      }
    } catch (e) { /* silent */ }

    // Real load time (Dec 25, 2026): ONE perf event per pageview with
    // the navigation's load-event duration in ms — the owner's
    // "never learn about a delay by accident again" metric. LCP is
    // deliberately not piggybacked: it keeps updating until the first
    // interaction, so a single fire-and-forget event cannot carry its
    // final value honestly; the load duration is the Dec 25 metric.
    function sendPerf() {
      try {
        var ms = 0;
        var nav = (window.performance && performance.getEntriesByType) ? performance.getEntriesByType('navigation')[0] : null;
        if (nav && nav.loadEventEnd) ms = Math.round(nav.loadEventEnd);
        else if (window.performance && performance.timing && performance.timing.loadEventEnd) ms = performance.timing.loadEventEnd - performance.timing.navigationStart;
        if (ms > 0 && ms <= 300000) send('perf', String(ms));
      } catch (e) { /* silent */ }
    }
    if (document.readyState === 'complete') sendPerf();
    else window.addEventListener('load', function () { setTimeout(sendPerf, 0); });

    // Full-page measurement (Jan 2, 2027, owner order: TODO ES TODO
    // — every section, button, link, form and page measured; dwell
    // per user/session/page/section; where each user clicks
    // (element, text, section, page, destination); what they read
    // (sections seen, time per section, scroll, FAQ). Details are
    // slugs and paths only — never typed/personal data.
    (function () {
      try {
        if (is404) return;
        var pageStartAll = Date.now();
        function elText(el) {
          try {
            var t = (el.getAttribute && (el.getAttribute('aria-label') || '')) || el.textContent || '';
            return slug(String(t).replace(/\s+/g, ' ').trim(), 60);
          } catch (e) { return ''; }
        }
        function sectionKey(sec, idx) {
          try {
            if (sec.id) return slug(sec.id, 80);
            var al = sec.getAttribute && sec.getAttribute('aria-label');
            if (al) return slug(al, 80);
            var h = sec.querySelector ? sec.querySelector('h1,h2,h3') : null;
            if (h && h.textContent.trim()) return slug(h.textContent, 80);
            var cls = (sec.className && typeof sec.className === 'string') ? sec.className.split(/\s+/).filter(function (c) { return c && c !== 'section'; })[0] : '';
            return slug((sec.tagName || 'section').toLowerCase() + '-' + (cls || (idx + 1)), 80);
          } catch (e) { return 'section-' + (idx + 1); }
        }
        function nearestSectionKey(el) {
          try {
            if (el.closest('header, .site-header')) return 'header';
            if (el.closest('.mobile-menu')) return 'mobile-menu';
            if (el.closest('.sticky-bar, .sticky-pay')) return 'sticky-bar';
            if (el.closest('footer, .site-footer, .book-footer')) return 'footer';
            var sec = el.closest ? el.closest('section, article, form, [data-section]') : null;
            if (sec) {
              var all = document.querySelectorAll('section, article, [data-section]');
              return sectionKey(sec, Math.max(0, Array.prototype.indexOf.call(all, sec)));
            }
          } catch (e) {}
          return 'page';
        }
        // --- Sections: view once per pageview + visible dwell ---
        var secEls = document.querySelectorAll('section, article, [data-section]');
        var secState = [];
        for (var i = 0; i < secEls.length; i++) {
          secState.push({ el: secEls[i], key: sectionKey(secEls[i], i), seen: false, since: 0, total: 0 });
        }
        // Dedupe identical keys on one page with an index suffix so
        // two same-heading sections stay distinguishable.
        var keyCount = {};
        secState.forEach(function (s) {
          keyCount[s.key] = (keyCount[s.key] || 0) + 1;
          if (keyCount[s.key] > 1) s.key = (s.key + '-' + keyCount[s.key]).slice(0, 80);
        });
        if (window.IntersectionObserver && secState.length) {
          var secObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
              var st = null;
              for (var j = 0; j < secState.length; j++) if (secState[j].el === en.target) { st = secState[j]; break; }
              if (!st) return;
              if (en.isIntersecting && en.intersectionRatio >= 0.25) {
                if (!st.seen) { st.seen = true; send('section_view', st.key); }
                if (!st.since) st.since = Date.now();
              } else if (st.since) {
                st.total += Date.now() - st.since;
                st.since = 0;
              }
            });
          }, { threshold: [0, 0.25, 0.5] });
          secState.forEach(function (s) { secObs.observe(s.el); });
        }
        var dwellFlushed = false;
        function flushDwell() {
          if (dwellFlushed) return;
          dwellFlushed = true;
          try {
            var now = Date.now();
            secState.forEach(function (s) {
              var ms = s.total + (s.since ? now - s.since : 0);
              if (s.seen && ms >= 1000) send('section_dwell', s.key + '|' + Math.min(3600, Math.round(ms / 1000)));
            });
            var pageSec = Math.round((now - pageStartAll) / 1000);
            if (pageSec >= 1) send('page_seconds', String(Math.min(3600, pageSec)));
          } catch (e) {}
        }
        window.addEventListener('pagehide', flushDwell);
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'hidden') flushDwell();
        });
        // --- Every link click: destination | text | section ---
        document.addEventListener('click', function (ev) {
          try {
            var t = ev.target;
            var a = t && t.closest ? t.closest('a') : null;
            if (a) {
              var href = a.getAttribute('href') || '';
              var dest = '';
              if (href.indexOf('tel:') === 0) dest = 'tel';
              else if (href.indexOf('sms:') === 0) dest = 'sms';
              else if (href.indexOf('mailto:') === 0) dest = 'mailto';
              else if (href.charAt(0) === '#') dest = 'hash';
              else {
                try {
                  var u = new URL(href, location.href);
                  dest = (u.hostname === location.hostname)
                    ? u.pathname.toLowerCase().replace(/[^a-z0-9\-\/]/g, '').slice(0, 120)
                    : 'ext:' + u.hostname.toLowerCase().replace(/^www\./, '').slice(0, 60);
                } catch (e2) { dest = ''; }
              }
              if (dest) send('link_click', dest + '|' + elText(a) + '|' + nearestSectionKey(a));
              return;
            }
            var btn = t && t.closest ? t.closest('button, [role="button"], input[type="submit"], input[type="button"]') : null;
            if (btn) {
              var bt = elText(btn) || slug(btn.id || btn.className || 'button', 60) || 'button';
              send('button_click', bt + '|' + nearestSectionKey(btn));
            }
          } catch (e) { /* silent */ }
        }, true);
        // --- Every form: view (once when 25% visible) + submit ---
        var forms = document.querySelectorAll('form');
        forms.forEach(function (f, fi) {
          var fk = slug(f.id || f.getAttribute('aria-label') || f.className || ('form-' + (fi + 1)), 80) || ('form-' + (fi + 1));
          f.addEventListener('submit', function () { send('form_submit', fk); }, true);
          if (window.IntersectionObserver) {
            var fo = new IntersectionObserver(function (entries) {
              entries.forEach(function (en) {
                if (en.isIntersecting && en.intersectionRatio >= 0.25) {
                  send('form_view', fk);
                  fo.disconnect();
                }
              });
            }, { threshold: [0.25] });
            fo.observe(f);
          }
        });
        // --- Every select: field + published option chosen ---
        document.addEventListener('change', function (ev) {
          try {
            var el = ev.target;
            if (!el || el.tagName !== 'SELECT') return;
            var field = slug(el.id || el.name || el.getAttribute('aria-label') || 'select', 40) || 'select';
            var opt = el.options && el.selectedIndex >= 0 ? el.options[el.selectedIndex] : null;
            var val = slug(opt ? (opt.textContent || opt.value) : el.value, 60);
            send('select_change', field + '|' + val);
          } catch (e) { /* silent */ }
        }, true);
      } catch (e) { /* silent */ }
    })();

    // Core Web Vitals beacon (Fase2-A Dec 30, 2026; scope fix Dec 31,
    // 2026): LCP/CLS/INP via PerformanceObserver, sent once on
    // pagehide as event type 'cwv' with detail
    // 'lcp:<ms>,cls:<x1000>,inp:<ms>'. This block MUST stay inside the
    // try block above: send() is a strict-mode block-scoped function
    // declaration, so a CWV block placed after the catch throws
    // "send is not defined" on pagehide and no cwv row ever lands
    // (that was the Dec 30-31 bug: worker allowlisted cwv, D1 stayed
    // at 0 rows). The worker sanitizes the detail to
    // ^lcp:\d{1,6},cls:\d{1,5},inp:\d{1,5}$ with caps.
    (function () {
      try {
        if (!window.PerformanceObserver) return;
        var lcp = 0, cls = 0, inp = 0, sent = false;
        try { new PerformanceObserver(function (l) { var e = l.getEntries(); if (e.length) lcp = Math.round(e[e.length - 1].startTime); }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {}
        try { new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { if (!e.hadRecentInput) cls += e.value; }); }).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}
        try { new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { if (e.duration > inp) inp = Math.round(e.duration); }); }).observe({ type: 'event', buffered: true, durationThreshold: 40 }); } catch (e) {}
        var flush = function () {
          if (sent) return; sent = true;
          try {
            if (lcp > 0) send('cwv', 'lcp:' + lcp + ',cls:' + Math.round(cls * 1000) + ',inp:' + inp);
          } catch (e) { /* silent: tracking never breaks the page */ }
        };
        window.addEventListener('pagehide', flush);
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
      } catch (e) { /* silent */ }
    })();
  } catch (e) { /* silent */ }
})();
