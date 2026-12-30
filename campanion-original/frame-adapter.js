// Browser host adapter; original tool scripts, assets and CSS remain unchanged.
const main=document.getElementById('main'),state={lang:localStorage.getItem('odd-hours-lang')==='th'?'th':'en'};
let guideView=()=>{};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const g172Sections=[{items:[['combat-boss']]}],g172CombatGroup={};
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let motionEnabled=!reducedMotion.matches;
reducedMotion.addEventListener('change',()=>{motionEnabled=!reducedMotion.matches;document.body.classList.toggle('camp-motion149',motionEnabled)});
document.body.classList.toggle('camp-motion149',motionEnabled);