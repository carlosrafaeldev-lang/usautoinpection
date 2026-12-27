/* U.S. Auto Inspection — first-party site measurement (Dec 24, 2026;
   Round 3 Dec 26, 2026: CTA position, 404s, contact-form funnel,
   scroll depth + dwell, return-visitor id, sample engagement,
   outbound clicks).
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
    // First-touch attribution (Dec 25, 2026): the first source this
    // browser EVER arrived with, persisted in localStorage
    // (`usai_ft`) and never overwritten by a later visit — a later
    // direct visit keeps the original source. A stored first touch
    // that carries no source at all (a direct first visit) yields to
    // the first later visit that does bring a source. /book/ reads
    // the same record at order creation so the order row keeps it.
    // Entry attribution for the session, carried on every event.
    var attr = null;
    try { attr = JSON.parse(get('usai_attr') || 'null'); } catch (e) { attr = null; }
    if (!attr) {
      var ftStored = null;
      try { ftStored = JSON.parse(lget('usai_ft') || 'null'); } catch (e) { ftStored = null; }
      var ftHasSource = !!(ftStored && (ftStored.us || ftStored.um || ftStored.uc || ftStored.g || ftStored.r));
      if (ftHasSource) {
        attr = { r: ftStored.r || '', us: ftStored.us || '', um: ftStored.um || '', uc: ftStored.uc || '', g: ftStored.g || '' };
      } else {
        var q = new URLSearchParams(location.search);
        attr = {
          r: document.referrer || '',
          us: q.get('utm_source') || '',
          um: q.get('utm_medium') || '',
          uc: q.get('utm_campaign') || '',
          g: q.get('gclid') || ''
        };
        // Channel completeness (Estudio #9, Dec 27, 2026): arrivals that
        // carry no utm_source but do carry a referral code or a social
        // click-id were landing as (none) in measurement. Map them into
        // the utm fields so first-touch, events and the order row name
        // the channel. Explicit utm_* always wins.
        if (!attr.us) {
          var refCode = (q.get('ref') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
          if (refCode) { attr.us = 'referral'; attr.um = 'referral'; attr.uc = refCode; }
          else if (q.get('fbclid')) { attr.us = 'facebook'; attr.um = 'social'; }
          else if (q.get('ttclid')) { attr.us = 'tiktok'; attr.um = 'social'; }
          else if (q.get('msclkid')) { attr.us = 'bing'; attr.um = 'cpc'; }
        }
        if (!ftStored) {
          try { lset('usai_ft', JSON.stringify({ us: attr.us, um: attr.um, uc: attr.uc, g: attr.g, r: attr.r, lp: path, ts: Date.now() })); } catch (e) {}
        } else if (!ftHasSource && (attr.us || attr.um || attr.uc || attr.g || attr.r)) {
          try { lset('usai_ft', JSON.stringify({ us: attr.us, um: attr.um, uc: attr.uc, g: attr.g, r: attr.r, lp: path, ts: Date.now() })); } catch (e) {}
        }
      }
      set('usai_attr', JSON.stringify(attr));
    }
    // Automation marker the browser itself volunteers
    // (navigator.webdriver): sent as payload key `w` so reports can
    // flag probable-bot sessions. Reporting-side only — it changes
    // nothing about anyone's visit.
    var isWebdriver = false;
    try { isWebdriver = navigator.webdriver === true; } catch (e) { isWebdriver = false; }
    function send(t, d) {
      try {
        var o = { t: t, s: sid, v: vid, p: path, r: attr.r, us: attr.us, um: attr.um, uc: attr.uc, g: attr.g, i: isInternal ? 1 : 0, w: isWebdriver ? 1 : 0 };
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

    // Page-driven events (retention prompt, /book/ payment + step +
    // sample hooks, form field errors) come through this forwarder;
    // anything not on the list is ignored.
    var PAGE_EVENTS = ['prompt_shown', 'prompt_dismissed', 'pay_step', 'pay_attempt', 'pay_failed', 'step_reached', 'sample_view', 'field_error', 'faq_open', 'read_more', 'survey_answer', 'contact_submit'];
    window.usaiTrack = function (t, d) { if (PAGE_EVENTS.indexOf(t) !== -1) send(t, d); };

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
      var form = document.getElementById('payForm');
      if (form) {
        var started = false;
        var mark = function () { if (!started) { started = true; send('form_start'); } };
        form.addEventListener('pointerdown', mark);
        form.addEventListener('focusin', mark);
        form.addEventListener('input', mark);
      }
    } else if (path === '/booking-confirmed/') {
      send('pageview');
      // The paid hand-off: /book/ stores inspConfirmation at payment
      // success. Fire pay_success once per paid session.
      if (get('inspConfirmation') && !get('usai_pay_tracked')) {
        set('usai_pay_tracked', '1');
        // Method dimension (Dec 27, 2026): /book/ records how the
        // client paid (card/apple_pay/google_pay) in inspConfirmation;
        // older records without it report no detail (card era).
        var payMethod = '';
        try { payMethod = JSON.parse(get('inspConfirmation') || '{}').method || ''; } catch (e) {}
        send('pay_success', payMethod || undefined);
      }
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
  } catch (e) { /* silent */ }
})();
