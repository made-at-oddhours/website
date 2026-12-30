// Count one successful visit per browser tab session; no IP or account is stored.
(async()=>{const out=document.querySelector('[data-visitor-count]');if(!out)return;
const key='odd-hours-counted-v1';let counted=false;try{counted=sessionStorage.getItem(key)==='1'}catch{}
try{const res=await fetch('/api/visits',{method:counted?'GET':'POST',cache:'no-store',headers:{Accept:'application/json'}});if(!res.ok)throw Error('unavailable');const data=await res.json();if(!Number.isSafeInteger(data.visits)||data.visits<0)throw Error('invalid count');out.textContent=new Intl.NumberFormat(document.documentElement.lang||'en').format(data.visits);if(!counted)try{sessionStorage.setItem(key,'1')}catch{}}
catch{out.textContent='—';out.title='Visitor counter is not available yet';}})();
