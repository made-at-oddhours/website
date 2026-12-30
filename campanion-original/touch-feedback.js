/* Mobile-only, single-pulse feedback for the embedded CAMPANION playground.
   Delegation survives original tool re-renders; no game or sound logic is changed. */
(()=>{
 'use strict';
 const selectors='button[data-g213-run],button[data-g150-key],button[data-r199-action="once"],button[data-r199-action="route"]';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let lastTouch=null,lastPulse=-Infinity;
 const find=event=>event.target?.closest?.(selectors);
 document.addEventListener('pointerdown',event=>{
   lastTouch=event.pointerType==='touch'||event.pointerType==='pen'?{button:find(event),time:performance.now()}:null;
 },{capture:true,passive:true});
 document.addEventListener('pointercancel',()=>{lastTouch=null},{capture:true,passive:true});
 document.addEventListener('click',event=>{
   const button=find(event);
   const touched=event.pointerType==='touch'||event.pointerType==='pen'||
     (event.detail>0&&lastTouch?.button===button&&performance.now()-lastTouch.time<1200);
   lastTouch=null;
   if(!button||!touched||button.disabled||button.getAttribute('aria-disabled')==='true'||document.hidden||reduce.matches)return;
   const now=performance.now();
   if(now-lastPulse<55)return;
   lastPulse=now;
   const duration=button.hasAttribute('data-g150-key')?30:button.hasAttribute('data-g213-run')?48:65;
   if(typeof navigator.vibrate==='function'){
     try{navigator.vibrate(duration)}catch{/* Unsupported or blocked by the browser. */}
   }
 },true);
})();
