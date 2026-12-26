/* U.S. Auto Inspection — first-party site measurement (Dec 24, 2026).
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
        var o = { t: t, s: sid, p: path, r: attr.r, us: attr.us, um: attr.um, uc: attr.uc, g: attr.g, i: isInternal ? 1 : 0, w: isWebdriver ? 1 : 0 };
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
    var PAGE_EVENTS = ['prompt_shown', 'prompt_dismissed', 'pay_step', 'pay_attempt', 'pay_failed', 'step_reached', 'sample_view', 'field_error', 'faq_open', 'read_more', 'survey_answer', 'contact_submit', 'finder_search', 'finder_view_dealer', 'finder_inspect_click'];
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

    if (path === '/book/') {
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
        send('pay_success');
      }
    } else {
      send('pageview');
    }

    // CTA clicks (delegated, capture phase): tel: -> cta_call,
    // sms: -> cta_text, mailto: -> cta_email, the contact card's
    // Message button (.oc-btn-mail, now a /contact/ link) -> cta_email,
    // links into /book/ ->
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
        if (a.classList && a.classList.contains('oc-btn-mail')) send('cta_email');
        else if (href.indexOf('tel:') === 0) send('cta_call');
        else if (href.indexOf('sms:') === 0) send('cta_text');
        else if (href.indexOf('mailto:') === 0) send('cta_email');
        else if (path !== '/book/' && href.indexOf('/book') !== -1 && href.indexOf('/book-preview') === -1) send('cta_book');
      } catch (e) { /* silent */ }
    }, true);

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
