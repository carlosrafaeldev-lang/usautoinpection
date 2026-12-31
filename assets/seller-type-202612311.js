
/* Fix 10 — seller-type selector: adapts the dealer field label and
   prefixes the payload's dealer value with the chosen seller type.
   The 12-key payload contract, worker and Turnstile flow are unchanged. */
function sellerTypeValue() {
  var st = document.querySelector('input[name="sellerType"]:checked');
  var inp = document.getElementById('dealer');
  var v = inp ? inp.value.trim() : '';
  var p = st ? st.value : 'Dealership';
  var out = v ? p + ' \u2014 ' + v : p;
  var cInp = document.getElementById('dealerContact');
  var c = cInp ? cInp.value.trim() : '';
  if (c) out += ' \u00b7 ' + (p === 'Private seller' ? 'Phone: ' : 'Salesperson: ') + c;
  return out;
}
(function () {
  function syncSellerType() {
    var st = document.querySelector('input[name="sellerType"]:checked');
    var priv = !!st && st.value === 'Private seller';
    var lbl = document.getElementById('dealerLabel');
    var inp = document.getElementById('dealer');
    if (lbl) lbl.textContent = priv ? 'Seller name & address' : 'Dealership name & address';
    if (inp) inp.placeholder = priv ? "The private seller's name and the address where the car is" : 'Dealership name and its address';
    var cLbl = document.getElementById('dealerContactLabel');
    var cInp = document.getElementById('dealerContact');
    if (cLbl) cLbl.textContent = priv ? 'Seller phone number' : 'Salesperson name & phone number';
    if (cInp) cInp.placeholder = priv ? 'e.g. 239-555-0147' : 'e.g. Brandon \u2014 239-999-1416';
  }
  var radios = document.querySelectorAll('input[name="sellerType"]');
  for (var i = 0; i < radios.length; i++) radios[i].addEventListener('change', syncSellerType);
  var form = document.getElementById('bookingForm');
  if (form) form.addEventListener('reset', function () { setTimeout(syncSellerType, 0); });
  syncSellerType();
})();
