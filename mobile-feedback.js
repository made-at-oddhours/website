/* ODD HOURS – tactile touches (firm). Touch-only, never a scroll or mouse hover. */
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const selector='button,a[href],summary,[role="button"],[role="tab"],input[type="checkbox"],input[type="radio"],input[type="button"],input[type="submit"],input[type="reset"],select,.project-visual,.entry-art';
 const find=e=>e.target?.closest?.(selector);
 const enabled=el=>el&&!el.disabled&&!el.closest('[aria-disabled="true"],[inert]');
 const touch=e=>e.pointerType==='touch'||e.pointerType==='pen';
 let press=null,released=null,lastPulse=-Infinity,refineUntil=0,terminalUntil=0;
 const timers=new WeakMap();
 const style=document.createElement('style');
 style.textContent='.oh-touch-pressed{filter:brightness(.81)!important} @media(prefers-reduced-motion: reduce){.oh-touch-pressed{transition:none!important}}';
 document.head.append(style);
 function highlight(el){if(!el)return;clearTimeout(timers.get(el));el.classList.add('oh-touch-pressed')}
 function clear(el,delay=0){if(!el)return;clearTimeout(timers.get(el));if(delay)timers.set(el,setTimeout(()=>el.classList.remove('oh-touch-pressed'),delay));else el.classList.remove('oh-touch-pressed')}
 function pulse(pattern){
  if(reduce.matches||document.hidden||typeof navigator.vibrate!=='function')return false;
  const now=performance.now();
  if(now-lastPulse<45)return false;
  lastPulse=now;try{return navigator.vibrate(pattern)}catch{return false}
 }
 function cancel(){clear(press?.el);press=null;released=null}
 document.addEventListener('pointerdown',e=>{
  cancel();
  if(!e.isTrusted||!touch(e)||e.isPrimary===false)return;
  const el=find(e);if(!enabled(el))return;
  press={el,id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now()};
  highlight(el);
 },{capture:true,passive:true});
 document.addEventListener('pointermove',e=>{
  if(press&&e.pointerId===press.id&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>13)cancel();
 },{capture:true,passive:true});
 document.addEventListener('pointercancel',e=>{if(press?.id===e.pointerId)cancel()},{capture:true,passive:true});
 document.addEventListener('pointerup',e=>{
  if(!press||e.pointerId!==press.id)return;
  released={el:press.el,at:performance.now()};
  if(press.introReady){pulse(40);released=null}
  clear(press.el,115);press=null;
 },{capture:true,passive:true});
 document.addEventListener('click',e=>{
  const el=find(e);
  // Require a matching touch release so scroll, keyboard and synthetic clicks
  // (including the dock forwarding clicks to the theme button) never buzz.
  const touched=e.isTrusted&&e.detail!==0&&released?.el===el&&performance.now()-released.at<950;
  released=null;
  if(!touched||!enabled(el))return;
  highlight(el);clear(el,130);
  if(el.matches('#screenEnter,#entryButton,.entry-art'))return;
  if(el.matches('#themeToggle,#introTheme,[data-dock-theme],#heroPalette'))pulse(36);
  else if(el.matches('#cassetteToggle'))pulse(el.getAttribute('aria-pressed')==='true'?[28,20,17]:[23,26,32]);
  else if(el.matches('#ownerPortrait'))pulse([22,35,22]);
  else if(el.matches('[data-r199-action="once"],[data-r199-action="route"]')){refineUntil=performance.now()+5000;pulse(30)}
  else if(el.matches('#terminalRun')){terminalUntil=performance.now()+5000;pulse(32)}
  else if(el.matches('[data-g213-run]'))pulse(36);
  else if(el.matches('[data-g150-key]'))pulse(22);
  else if(el.matches('.download-main'))pulse(32);
  else pulse(28);
 },{capture:true,passive:true});
 // Outcome events never trigger solely because an animation or render runs.
 window.OddHoursHaptics={
  introReady(){if(press?.el.matches('#screenEnter,#entryButton,.entry-art'))press.introReady=true},
  refineResult(kind){
   if(!refineUntil||performance.now()>refineUntil||document.hidden||!document.hasFocus()){refineUntil=0;return}
   refineUntil=0;
   // A crisp double strike for a win, a longer broken-anvil rumble for destruction.
   pulse(kind==='success'?[46,30,64]:kind==='break'?[90,45,110]:kind==='down'?[42,40,30]:[25,36,20]);
  },
  terminalImpact(){
   if(!terminalUntil||performance.now()>terminalUntil||document.hidden)return;
   terminalUntil=0;pulse(34);
  }
 };
 addEventListener('blur',()=>{cancel();refineUntil=0;terminalUntil=0});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();refineUntil=0;terminalUntil=0}});
})();
