
/* FAQ accordion fix: native <details> toggling is unreliable on some mobile browsers
   (flex-styled <summary>); bind an explicit tap toggle so every question expands/collapses. */
document.querySelectorAll('details > summary').forEach(function(sum){
  sum.addEventListener('click', function(e){
    e.preventDefault();
    var d = sum.parentNode;
    d.open = !d.open;
  });
});
