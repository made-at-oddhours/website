(()=>{
 const label=document.querySelector('[data-hooman]'),number=label?.querySelector('[data-hooman-id]');
 if(!number)return;
 const preview=location.hostname.endsWith('.chatgpt.site')||['localhost','127.0.0.1'].includes(location.hostname);
 if(preview){number.textContent='1';label.title='Preview example — live visitor count is not connected';label.setAttribute('aria-label','Hooman number 1, preview example');return}
 const unavailable=()=>{number.textContent='—';label.title='Visitor counter is not connected'};
 (async()=>{
  try{
   const key='odd-hours-hooman-v1';let token=localStorage.getItem(key);
   if(!token){token=crypto.randomUUID();localStorage.setItem(key,token)}
   const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),4500);
   try{
    const response=await fetch('/api/hooman',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),signal:abort.signal,cache:'no-store'});
    if(!response.ok)throw Error('Counter unavailable');
    const {id}=await response.json();
    if(!Number.isSafeInteger(id)||id<1)throw Error('Bad visitor number');
    number.textContent=String(id);label.title='Your browser’s anonymous visitor number';
   }finally{clearTimeout(timer)}
  }catch{unavailable()}
 })();
})();
