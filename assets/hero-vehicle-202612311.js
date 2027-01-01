
    var HW_MODELS = window.HW_MODELS || {};
    (function(){
      var yearSel = document.getElementById('hwYear');
      for (var y = (yearSel.options.length<2?2027:1979); y >= 1980; y--) {
        var yo = document.createElement('option'); yo.value = y; yo.textContent = y; yearSel.appendChild(yo);
      }
      var makeSel = document.getElementById('hwMake');
      (makeSel.options.length<2?Object.keys(HW_MODELS):[]).forEach(function(mk){
        var o = document.createElement('option'); o.value = mk; o.textContent = mk; makeSel.appendChild(o);
      });
      var modelSel = document.getElementById('hwModel');
      makeSel.addEventListener('change', function(){
        modelSel.innerHTML = '';
        var ph = document.createElement('option'); ph.value = ''; ph.disabled = true; ph.selected = true; ph.textContent = 'Model'; modelSel.appendChild(ph);
        (HW_MODELS[makeSel.value] || []).forEach(function(md){
          var o = document.createElement('option'); o.value = md; o.textContent = md; modelSel.appendChild(o);
        });
        var other = document.createElement('option'); other.value = 'Other model'; other.textContent = 'Other model'; modelSel.appendChild(other);
        modelSel.disabled = false;
      });
      var hwBtn = document.querySelector('.hero-widget .btn');
      function hwSync(){
        // Fix 44: Request step states — the first incomplete step
        // is ACTIVE (full light + its "Step X of 4" tag), steps after
        // it that are not done yet render WAITING (muted), completed
        // steps keep the Fix 31 green done state. Fix 31/32 behavior
        // (ready pulse + body.hw-all-done sweep) is unchanged.
        var ids = ['hwYear','hwMake','hwModel','hwCity'];
        var states = ids.map(function(id){ return !!document.getElementById(id).value; });
        var done = states.filter(Boolean).length;
        var activeIdx = states.indexOf(false);
        ids.forEach(function(id, i){
          var w = document.getElementById(id).closest('.hw-field');
          w.classList.toggle('is-done', states[i]);
          w.classList.toggle('is-active', i === activeIdx);
          w.classList.toggle('is-waiting', !states[i] && activeIdx !== -1 && i > activeIdx);
        });
        if (hwBtn) hwBtn.classList.toggle('hw-ready', done === 4);
        document.body.classList.toggle('hw-all-done', done === 4);
      }
      ['hwYear','hwMake','hwModel','hwCity'].forEach(function(id){
        document.getElementById(id).addEventListener('change', function(){ this.classList.remove('hw-missing'); hwSync(); });
      });
      var hwPresetCity = '';
      var hwFormEl = document.querySelector('.hero-widget');
      if (hwFormEl) hwPresetCity = hwFormEl.getAttribute('data-city') || '';
      if (hwPresetCity) { var hwCitySel = document.getElementById('hwCity'); if (hwCitySel) hwCitySel.value = hwPresetCity; }
      hwSync();
      // Addition 22 (Dec 24, 2026): green check on each completed field.
      function hwMark(){ document.querySelectorAll('.hero-widget .hw-field').forEach(function(w){ var s = w.querySelector('select'); if (s) w.classList.toggle('hw-ok', !!s.value); }); }
      if (hwFormEl) hwFormEl.addEventListener('change', function(){ setTimeout(hwMark, 0); });
      hwMark();
    })();
    function heroVehicleGo(){
      // Dedicated /book/ handoff (Dec 24, 2026): whatever is selected
      // rides along as query params; /book/ validates and prefills.
      var qs = [];
      var y = document.getElementById('hwYear').value, mk = document.getElementById('hwMake').value,
          md = document.getElementById('hwModel').value, ct = document.getElementById('hwCity').value;
      if (y) qs.push('year=' + encodeURIComponent(y));
      if (mk) qs.push('make=' + encodeURIComponent(mk));
      if (md && md !== 'Other model') qs.push('model=' + encodeURIComponent(md));
      if (ct && ct !== 'Other / Not listed') qs.push('city=' + encodeURIComponent(ct));
      window.location.href = 'https://www.usautoinspection.com/book/' + (qs.length ? '?' + qs.join('&') : '');
      return false;
    }
