/* U.S. Auto Inspection — retention pass (Dec 25, 2026).
   1) Business-hours line swap on the "Questions? contact card"
      and the soft prompt: Mon–Fri 8 AM–4 PM America/New_York is
      "open"; anything else shows the honest closed line.
   2) ONE behavior-triggered soft prompt per session, only where
      the prompt markup exists (/book/ and /pricing/): hesitation
      (~45s), desktop exit intent (/book/), or a repeat /pricing/
      visit. Slide-in, dismissible, never a modal, never twice,
      never after the visitor started the form or paid.
   Events go through the measurement beacon's public API
   (window.usaiTrack) so they carry the session, attribution and
   internal-browser flag. Failure-silent throughout. */
(function () {
  'use strict';
  try {
    /* ---------------- business hours (ET) ---------------- */
    function isOpenNow() {
      try {
        var parts = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'short',
          hour: 'numeric', hourCycle: 'h23'
        }).formatToParts(new Date());
        var wd = '', hr = -1;
        for (var i = 0; i < parts.length; i++) {
          if (parts[i].type === 'weekday') wd = parts[i].value;
          if (parts[i].type === 'hour') hr = parseInt(parts[i].value, 10);
        }
        if (wd === 'Sat' || wd === 'Sun') return false;
        return hr >= 8 && hr < 16;
      } catch (e) { return true; }
    }
    var open = isOpenNow();
    var openEls = document.querySelectorAll('[data-owner-open]');
    var closedEls = document.querySelectorAll('[data-owner-closed]');
    for (var a = 0; a < openEls.length; a++) openEls[a].hidden = !open;
    for (var b = 0; b < closedEls.length; b++) closedEls[b].hidden = open;

    /* ---------------- soft prompt ---------------- */
    var prompt = document.getElementById('ownerPrompt');
    if (!prompt) return;
    var path = location.pathname;

    function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
    function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
    function track(t) { try { if (window.usaiTrack) window.usaiTrack(t); } catch (e) {} }

    if (sget('usai_prompt_seen')) return;      // once per session, site-wide
    if (sget('inspConfirmation')) return;      // this session already paid

    var shown = false;
    var timer = null;

    function show(exitVariant) {
      if (shown) return;
      if (sget('usai_prompt_seen')) return;
      if (path === '/book/' && sget('usai_fs')) return; // form already started
      shown = true;
      sset('usai_prompt_seen', '1');
      if (exitVariant) {
        var t = prompt.querySelector('[data-op-title]');
        if (t) t.textContent = 'Before you go —';
        // Swap the line only when the business-hours line is the
        // visible one; after hours the honest closed line (already
        // visible) is the right message as-is.
        var l = prompt.querySelector('[data-owner-open]');
        if (l && !l.hidden) l.textContent = 'Cars sell while buyers decide. If you\'d like an independent inspection before you commit, our team is here to help.';
      }
      // On phones, lift the prompt clear of any fixed bottom bar
      // (e.g. the /book/ sticky pay bar) so the two never overlap.
      if (window.innerWidth <= 760) {
        var bars = document.querySelectorAll('.sticky-pay, .sticky-bar');
        for (var bi = 0; bi < bars.length; bi++) {
          var cs = window.getComputedStyle(bars[bi]);
          var r = bars[bi].getBoundingClientRect();
          if (cs.position === 'fixed' && r.height > 0 && Math.abs(window.innerHeight - r.bottom) < 2) {
            prompt.style.bottom = (r.height + 12) + 'px';
            break;
          }
        }
      }
      prompt.hidden = false;
      // force reflow so the slide-in transition runs
      void prompt.offsetWidth;
      prompt.classList.add('is-in');
      track('prompt_shown');
    }
    function dismiss() {
      if (!shown) return;
      prompt.classList.remove('is-in');
      setTimeout(function () { prompt.hidden = true; }, 280);
      track('prompt_dismissed');
    }
    var closeBtn = document.getElementById('ownerPromptClose');
    if (closeBtn) closeBtn.addEventListener('click', dismiss);

    if (path === '/book/') {
      // Hesitation: 45s on the page with no form interaction.
      var form = document.getElementById('payForm');
      var markFs = function () { sset('usai_fs', '1'); if (timer) { clearTimeout(timer); timer = null; } };
      if (form) {
        form.addEventListener('pointerdown', markFs);
        form.addEventListener('focusin', markFs);
        form.addEventListener('input', markFs);
      }
      if (!sget('usai_fs')) timer = setTimeout(function () { show(false); }, 45000);
      // Desktop exit intent (never once the leave modal or the
      // sample modal is open, never after payment-step engagement).
      if (window.matchMedia && window.matchMedia('(pointer:fine)').matches) {
        document.addEventListener('mouseout', function (ev) {
          if (shown) return;
          if (ev.relatedTarget) return;
          if (ev.clientY > 8) return;
          if (window.__bookPayAttempt || window.__bookPaid) return;
          var lm = document.getElementById('leaveModal');
          if (lm && !lm.hidden) return;
          var sm = document.getElementById('sampleModal');
          if (sm && !sm.hidden) return;
          show(true);
        });
      }
    } else if (path === '/pricing/') {
      // Repeat pricing visit in the same session: quicker, softer.
      var visits = parseInt(sget('usai_pricing_visits') || '0', 10) + 1;
      sset('usai_pricing_visits', String(visits));
      timer = setTimeout(function () { show(false); }, visits >= 2 ? 8000 : 45000);
    }
  } catch (e) { /* silent */ }
})();
