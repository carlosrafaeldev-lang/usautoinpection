/* More dropdown: click-open persists until 2nd click, outside click or Escape.
   Hover/focus still open; caret tracks real open state via hq-open/hq-closed. */
(function(){document.querySelectorAll('.hq-drop').forEach(function(drop,i){
 var btn=drop.querySelector('.hq-more'),panel=drop.querySelector('.hq-panel');if(!btn)return;
 if(panel&&!panel.id){panel.id='hqPanel'+i;btn.setAttribute('aria-controls',panel.id);}
 function set(o){btn.setAttribute('aria-expanded',o?'true':'false');}
 function open(){drop.classList.remove('hq-closed');drop.classList.add('hq-open');set(true);}
 function close(){drop.classList.add('hq-closed');drop.classList.remove('hq-open');set(false);}
 function reset(){if(!drop.classList.contains('hq-open')&&!drop.contains(document.activeElement)){drop.classList.remove('hq-closed');set(false);}}
 drop.addEventListener('mouseenter',function(){if(!drop.classList.contains('hq-closed'))set(true);});
 drop.addEventListener('mouseleave',reset);
 drop.addEventListener('focusin',function(e){if(!drop.contains(e.relatedTarget)&&!drop.classList.contains('hq-closed'))set(true);});
 drop.addEventListener('focusout',function(e){if(!drop.contains(e.relatedTarget))reset();});
 btn.addEventListener('click',function(e){e.preventDefault();
   if(drop.classList.contains('hq-open'))close();else open();});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&btn.getAttribute('aria-expanded')==='true'){var inside=drop.contains(document.activeElement);close();if(inside)btn.focus();}});
 document.addEventListener('click',function(e){if(!drop.contains(e.target)&&drop.classList.contains('hq-open'))close();});
});})();
