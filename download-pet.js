// Original pet sprite; real download stays a normal anchor, no timer gates the file.
(()=>{const card=document.querySelector('[data-pet-download]');if(!card)return;
 let timer=0,stop=0,hover=false,celebrating=false;
 const pose=p=>{card.dataset.pose=p};
 function clear(){clearTimeout(timer);clearTimeout(stop)}
 function wake(){if(celebrating)return;clear();pose('wake');timer=setTimeout(()=>pose('stand'),220)}
 function rest(){if(celebrating)return;clear();pose('sleep')}
 function celebrate(){clear();celebrating=true;pose('wag');stop=setTimeout(()=>{celebrating=false;pose(hover?'stand':'sleep')},2200)}
 card.dataset.pose='sleep';
 card.addEventListener('pointerenter',()=>{hover=true;wake()});
 card.addEventListener('pointerleave',()=>{hover=false;rest()});
 card.addEventListener('focusin',wake);card.addEventListener('focusout',e=>{if(!card.contains(e.relatedTarget))rest()});
 card.addEventListener('click',e=>{if(e.target.closest('a.gallery-download-row'))celebrate()});
 window.addEventListener('pagehide',clear);
})();
