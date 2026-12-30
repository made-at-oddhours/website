'use strict';
(()=>{
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const glyphs='01/|[]<>_+*#{}:';
  const prepared=new WeakMap(),active=new WeakMap();
  const all=[...document.querySelectorAll('[data-decode]')];
  const pick=()=>glyphs[Math.floor(Math.random()*glyphs.length)];
  function prepare(el){
    if(prepared.has(el))return prepared.get(el);
    const label=el.textContent;
    const original=document.createElement('span');
    original.className='decode-original';original.textContent=label;
    const overlay=document.createElement('span');
    overlay.className='decode-overlay';overlay.hidden=true;overlay.setAttribute('aria-hidden','true');
    el.replaceChildren(original,overlay);el.classList.add('decode-target');
    const out={label,original,overlay};prepared.set(el,out);return out
  }
  all.forEach(prepare);
  function stopDecode(el){
    const p=prepared.get(el);if(!p)return;
    const a=active.get(el);if(a)cancelAnimationFrame(a.raf);
    active.delete(el);el.classList.remove('is-decoding');p.overlay.hidden=true;p.overlay.replaceChildren()
  }
  // Thai needs a whole-word reveal: keep its shaped label intact, overlay only signal glyphs.
  function decodeThai(el,p,duration){
    const rect=el.getBoundingClientRect(),count=Math.max(4,Math.min(16,Math.round(rect.width/8)));
    const parts=[];
    for(let i=0;i<count;i++){
      const part=document.createElement('span');
      part.className='decode-glyph unlocked';part.textContent=pick();
      part.style.left=(rect.width*i/count)+'px';p.overlay.append(part);parts.push(part)
    }
    p.overlay.hidden=false;el.classList.add('is-decoding');
    const start=performance.now(),state={raf:0};let last=-Infinity;
    active.set(el,state);
    function tick(now){
      if(active.get(el)!==state)return;
      if(reduce.matches||now-start>=duration*.82){stopDecode(el);return}
      if(now-last>=58){last=now;parts.forEach(part=>part.textContent=pick())}
      state.raf=requestAnimationFrame(tick)
    }
    state.raf=requestAnimationFrame(tick)
  }
  function decode(el,duration=480){
    if(!el||reduce.matches||!el.getClientRects().length)return;
    stopDecode(el);
    const p=prepare(el);
    const thai=el.hasAttribute('data-decode-thai')&&/[\u0e00-\u0e7f]/.test(p.label);
    if(thai&&typeof Intl.Segmenter!=='function'){decodeThai(el,p,duration);return}
    const chars=thai?Array.from(new Intl.Segmenter('th',{granularity:'grapheme'}).segment(p.label),v=>v.segment):Array.from(p.label);
    if(!p.original.firstChild||!chars.length)return;
    const base=el.getBoundingClientRect(),range=document.createRange();
    let offset=0;
    const parts=chars.map(ch=>{
      const idx=offset;offset+=ch.length;range.setStart(p.original.firstChild,idx);range.setEnd(p.original.firstChild,offset);
      const rect=range.getBoundingClientRect(),part=document.createElement('span');
      part.className='decode-glyph';part.style.left=(rect.left-base.left)+'px';
      if(ch===' ')part.textContent=' ';else{part.textContent=pick();part.classList.add('unlocked')}
      p.overlay.append(part);return {part,ch}
    });
    p.overlay.hidden=false;el.classList.add('is-decoding');
    const start=performance.now();let last=-Infinity;
    const state={raf:0};active.set(el,state);
    const tick=now=>{
      if(active.get(el)!==state)return;
      if(reduce.matches||now-start>=duration){stopDecode(el);return}
      if(now-last>=58){
        last=now;const progress=(now-start)/duration;
        const unlockedCount=Math.floor(progress*parts.length*1.25);
        parts.forEach(({part,ch},i)=>{
          if(i<unlockedCount||ch===' '){part.textContent=ch;part.classList.remove('unlocked')}
          else{part.textContent=pick();part.classList.add('unlocked')}
        })
      }
      state.raf=requestAnimationFrame(tick)
    };
    state.raf=requestAnimationFrame(tick)
  }
  function decodeInside(el,duration=530){el?.querySelectorAll('[data-decode]').forEach(t=>decode(t,duration))}
  // Boot signature: a single short decode followed by the original wordmark.
  const boot=all.filter(x=>x.dataset.decode==='boot');
  if(!reduce.matches){
    const playBoot=()=>boot.forEach((el,i)=>setTimeout(()=>{if(!document.hidden)decode(el,i<2?620:430)},100+i*75));
    document.addEventListener('oddhours:enter',playBoot);
    if(location.hash&&location.hash!=='#welcome')playBoot();
  }
  all.filter(x=>x.dataset.decode==='hover').forEach(el=>{
    const trigger=el.closest('a,button')||el;
    let last=0;
    const run=()=>{const now=performance.now();if(now-last<350)return;last=now;decode(el,trigger.classList.contains('support-link')?560:400)};
    trigger.addEventListener('pointerenter',run);
    trigger.addEventListener('focus',run)
  });
  if('IntersectionObserver'in window&&!reduce.matches){
    const observed=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){decode(entry.target,580);observed.unobserve(entry.target)}})
    },{threshold:.5});
    all.filter(x=>x.dataset.decode==='enter').forEach(x=>observed.observe(x))
  }
  // Theme changes have a separate pixel dissolve; scroll motion remains independent.
  const graphic=document.querySelector('.graphic-inner');
  function scan(){if(reduce.matches||!graphic)return;graphic.classList.remove('scan-pulse');void graphic.offsetWidth;graphic.classList.add('scan-pulse')}
  document.querySelector('.hero-graphic')?.addEventListener('pointerenter',scan);
  const gallery=document.getElementById('gallery');
  gallery?.addEventListener('oddhours:open',()=>{
    if(reduce.matches)return;
    gallery.classList.remove('signal-gallery');void gallery.offsetWidth;gallery.classList.add('signal-gallery');
    setTimeout(()=>decode(gallery.querySelector('[data-decode="gallery"]'),510),120)
  });
  gallery?.addEventListener('close',()=>gallery.classList.remove('signal-gallery'));
  const img=document.getElementById('galleryImage');
  img?.addEventListener('oddhours:shot',()=>{
    if(reduce.matches||!gallery?.open)return;
    const animate=()=>{img.classList.remove('signal-shot');void img.offsetWidth;img.classList.add('signal-shot')};
    if(img.complete)animate();else img.addEventListener('load',animate,{once:true})
  });
  reduce.addEventListener?.('change',()=>{if(reduce.matches)all.forEach(stopDecode)});
})();
