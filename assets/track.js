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

    var sid = get('usai_sid');
    if (!sid) {
      sid = 's-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
      set('usai_sid', sid);
    }
    // Entry attribution, captured once per session from the landing URL
    // and carried on every event of the session.
    var attr = null;
    try { attr = JSON.parse(get('usai_attr') || 'null'); } catch (e) { attr = null; }
    if (!attr) {
      var q = new URLSearchParams(location.search);
      attr = {
        r: document.referrer || '',
        us: q.get('utm_source') || '',
        um: q.get('utm_medium') || '',
        uc: q.get('utm_campaign') || '',
        g: q.get('gclid') || ''
      };
      set('usai_attr', JSON.stringify(attr));
    }
    function send(t) {
      try {
        var payload = JSON.stringify({ t: t, s: sid, p: path, r: attr.r, us: attr.us, um: attr.um, uc: attr.uc, g: attr.g });
        var body = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
        if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, body)) return;
        fetch(ENDPOINT, { method: 'POST', body: body, keepalive: true }).catch(function () {});
      } catch (e) { /* silent */ }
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
    // sms: -> cta_text, links into /book/ -> cta_book.
    document.addEventListener('click', function (ev) {
      try {
        var a = ev.target && ev.target.closest ? ev.target.closest('a') : null;
        if (!a) return;
        var href = a.getAttribute('href') || '';
        if (href.indexOf('tel:') === 0) send('cta_call');
        else if (href.indexOf('sms:') === 0) send('cta_text');
        else if (path !== '/book/' && href.indexOf('/book') !== -1 && href.indexOf('/book-preview') === -1) send('cta_book');
      } catch (e) { /* silent */ }
    }, true);
  } catch (e) { /* silent */ }
})();
