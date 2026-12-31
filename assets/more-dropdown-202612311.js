/* h1-more-a11y: More dropdown Escape closes + aria-expanded tracks open state (hover/focus/click) */
(function(){document.querySelectorAll('.hq-drop').forEach(function(drop,i){
 var btn=drop.querySelector('.hq-more'),panel=drop.querySelector('.hq-panel');if(!btn)return;
 if(panel&&!panel.id){panel.id='hqPanel'+i;btn.setAttribute('aria-controls',panel.id);}
 function set(o){btn.setAttribute('aria-expanded',o?'true':'false');}
 function open(){drop.classList.remove('hq-closed');set(true);}
 function close(){drop.classList.add('hq-closed');set(false);}
 drop.addEventListener('mouseenter',open);
 drop.addEventListener('mouseleave',function(){drop.classList.remove('hq-closed');set(false);});
 drop.addEventListener('focusin',function(e){if(!drop.contains(e.relatedTarget))open();});
 drop.addEventListener('focusout',function(e){if(!drop.contains(e.relatedTarget)){drop.classList.remove('hq-closed');set(false);}});
 btn.addEventListener('click',function(){
   if(drop.classList.contains('hq-closed')||btn.getAttribute('aria-expanded')!=='true')open();else close();});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&btn.getAttribute('aria-expanded')==='true'){var inside=drop.contains(document.activeElement);close();if(inside)btn.focus();}});
 document.addEventListener('click',function(e){if(!drop.contains(e.target))set(false);});
});})();
