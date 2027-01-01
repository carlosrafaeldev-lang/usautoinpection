/* h1-more-a11y: More dropdown Escape closes + aria-expanded tracks open state (hover/focus/click).
   Jan 1 2027 fix: click toggles panel visibility directly (previously click
   closed the hover-opened panel, so More looked dead on click). */
(function(){document.querySelectorAll('.hq-drop').forEach(function(drop,i){
 var btn=drop.querySelector('.hq-more'),panel=drop.querySelector('.hq-panel');if(!btn)return;
 if(panel&&!panel.id){panel.id='hqPanel'+i;btn.setAttribute('aria-controls',panel.id);}
 function set(o){btn.setAttribute('aria-expanded',o?'true':'false');}
 function show(){if(panel){panel.style.opacity='1';panel.style.visibility='visible';panel.style.transform='translateY(0)';}}
 function hide(){if(panel){panel.style.opacity='';panel.style.visibility='';panel.style.transform='';}}
 function open(){drop.classList.remove('hq-closed');drop.classList.add('hq-open');show();set(true);}
 function close(){drop.classList.add('hq-closed');drop.classList.remove('hq-open');hide();set(false);}
 drop.addEventListener('mouseenter',function(){if(!drop.classList.contains('hq-closed'))set(true);});
 drop.addEventListener('mouseleave',function(){drop.classList.remove('hq-closed','hq-open');hide();set(false);});
 drop.addEventListener('focusin',function(e){if(!drop.contains(e.relatedTarget))set(true);});
 drop.addEventListener('focusout',function(e){if(!drop.contains(e.relatedTarget)){drop.classList.remove('hq-closed','hq-open');hide();set(false);}});
 btn.addEventListener('click',function(e){
   e.preventDefault();
   if(drop.classList.contains('hq-open'))close();else open();});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&btn.getAttribute('aria-expanded')==='true'){var inside=drop.contains(document.activeElement);close();if(inside)btn.focus();}});
 document.addEventListener('click',function(e){if(!drop.contains(e.target)){drop.classList.remove('hq-open');hide();set(false);}});
});})();
