// ODD HOURS: typography that prints in place, and a modest utility menu.
(()=>{
  'use strict';
  const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const welcome=document.getElementById('welcome'),groups=[...document.querySelectorAll('[data-print-group]')];
  const running=new Map();
  function finish(group){
    const state=running.get(group);if(state)cancelAnimationFrame(state.raf);
    running.delete(group);group.classList.remove('printing','print-pending');
    group.querySelectorAll('[data-print]').forEach(el=>el.style.removeProperty('clip-path'));
  }
  function print(group){
    if(reduce.matches||document.hidden){finish(group);return}
    if(group.dataset.printed)return;
    group.dataset.printed='true';group.classList.remove('print-pending');group.classList.add('printing');
    const items=[...group.querySelectorAll('[data-print]')].map(el=>{
      const rect=el.getBoundingClientRect(),line=parseFloat(getComputedStyle(el).lineHeight);
      const count=Math.max(1,Math.round(rect.height/line));
      return {el,height:rect.height,line,count}
    });
    if(!items.length){finish(group);return}
    const total=items.reduce((sum,item)=>sum+item.count,0),ms=Math.min(155,2300/Math.max(total,1)),start=performance.now();
    items.forEach(item=>item.el.style.clipPath='inset(0 100% 0 0)');
    const state={raf:0};running.set(group,state);
    const tick=now=>{
      if(!running.has(group))return;
      if(reduce.matches||document.hidden){finish(group);return}
      let elapsed=(now-start)/ms,offset=0;
      for(const item of items){
        const p=elapsed-offset;offset+=item.count;
        if(p>=item.count){item.el.style.removeProperty('clip-path');continue}
        if(p<=0){item.el.style.clipPath='inset(0 100% 0 0)';continue}
        const row=Math.floor(p),left=Math.min(item.height,row*item.line),bottom=Math.min(item.height,(row+1)*item.line);
        const fraction=Math.min(100,Math.floor((p-row)*12)/12*100);
        item.el.style.clipPath='polygon(0 0,100% 0,100% '+left+'px,'+fraction+'% '+left+'px,'+fraction+'% '+bottom+'px,0 '+bottom+'px)';
      }
      if(elapsed>=total){finish(group);return}
      state.raf=requestAnimationFrame(tick)
    };
    state.raf=requestAnimationFrame(tick)
  }
  let observer=null;
  function armPrint(){
    if(reduce.matches||!('IntersectionObserver'in window))return;
    if(observer)return;
    observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){observer.unobserve(entry.target);print(entry.target)}})
    },{threshold:.14,rootMargin:'0px 0px -38px 0px'});
    groups.forEach(group=>{if(!group.dataset.printed){group.classList.add('print-pending');observer.observe(group)}});
  }
  if(welcome&&!welcome.hidden)document.addEventListener('oddhours:enter',armPrint,{once:true});else armPrint();
  // On resize, reduced motion, or hidden tab, make text immediately readable.
  addEventListener('resize',()=>{for(const group of running.keys())finish(group)},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const group of running.keys())finish(group)});
  reduce.addEventListener?.('change',()=>{if(reduce.matches){observer?.disconnect();observer=null;groups.forEach(finish)}else armPrint()});

  // True character-by-character typing at the existing line breaks.
  // Range measures glyph boundaries without replacing text or shifting layout.
  const typeGroups=[...document.querySelectorAll('[data-type-group]')],typeRunning=new Map();
  let typeObserver;
  function finishType(group){
    const state=typeRunning.get(group);if(state){cancelAnimationFrame(state.raf);state.caret.remove()}
    typeRunning.delete(group);group.classList.remove('type-pending','type-active');
    group.querySelectorAll('[data-type]').forEach(el=>el.style.removeProperty('clip-path'));
  }
  function startType(group){
    if(group.dataset.typed||reduce.matches||document.hidden){finishType(group);return}
    group.dataset.typed='true';group.classList.remove('type-pending');group.classList.add('type-active');
    const range=document.createRange(),items=[];
    for(const el of group.querySelectorAll('[data-type]')){
      const rect=el.getBoundingClientRect(),walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),glyphs=[];
      const lh=parseFloat(getComputedStyle(el).lineHeight)||rect.height;let n;
      while(n=walker.nextNode())for(let i=0;i<n.length;i++){
        range.setStart(n,i);range.setEnd(n,i+1);const r=range.getBoundingClientRect();
        if(!r.width||!r.height)continue;
        const x=Math.min(rect.width,r.right-rect.left+.7),top=Math.max(0,r.top-rect.top-(lh-r.height)/2),bottom=Math.min(rect.height,top+lh);
        glyphs.push({x,top,bottom,caretY:r.top-rect.top,caretH:r.height});
      }
      if(glyphs.length)items.push({el,rect,glyphs});
      el.style.clipPath='inset(0 100% 0 0)';
    }
    if(!items.length){finishType(group);return}
    const caret=document.createElement('i');caret.className='type-caret';caret.setAttribute('aria-hidden','true');group.append(caret);
    const total=items.reduce((sum,x)=>sum+x.glyphs.length,0),duration=Math.min(11500,Math.max(3000,total*25)),start=performance.now(),state={caret,raf:0};
    typeRunning.set(group,state);
    const tick=now=>{
      if(!typeRunning.has(group))return;
      if(reduce.matches||document.hidden){finishType(group);return}
      let remaining=Math.floor((now-start)/duration*total)+1;
      const gr=group.getBoundingClientRect();
      for(const item of items){
        const count=item.glyphs.length;
        if(remaining>=count){item.el.style.removeProperty('clip-path');remaining-=count;continue}
        if(remaining<=0){item.el.style.clipPath='inset(0 100% 0 0)';continue}
        const g=item.glyphs[remaining-1],r=item.el.getBoundingClientRect();
        item.el.style.clipPath='polygon(0 0,100% 0,100% '+g.top+'px,'+g.x+'px '+g.top+'px,'+g.x+'px '+g.bottom+'px,0 '+g.bottom+'px)';
        caret.style.left=(r.left-gr.left+g.x+1)+'px';caret.style.top=(r.top-gr.top+g.caretY)+'px';caret.style.height=g.caretH+'px';
        remaining-=count;
      }
      if(now-start>=duration){finishType(group);return}
      state.raf=requestAnimationFrame(tick)
    };state.raf=requestAnimationFrame(tick)
  }
  function armType(){
    if(reduce.matches||!('IntersectionObserver'in window)||typeObserver)return;
    typeObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){typeObserver.unobserve(entry.target);startType(entry.target)}})},{threshold:.12,rootMargin:'0px 0px -22px 0px'});
    typeGroups.forEach(group=>{if(!group.dataset.typed){group.classList.add('type-pending');typeObserver.observe(group)}})
  }
  if(welcome&&!welcome.hidden)document.addEventListener('oddhours:enter',armType,{once:true});else armType();
  addEventListener('resize',()=>{for(const group of typeRunning.keys())finishType(group)},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const group of typeRunning.keys())finishType(group)});
  reduce.addEventListener?.('change',()=>{if(reduce.matches){typeObserver?.disconnect();typeObserver=null;typeGroups.forEach(finishType)}else armType()});
  typeGroups.forEach(group=>group.addEventListener('click',e=>{if(e.target.closest('[data-type]')&&typeRunning.has(group))finishType(group)}));
  document.getElementById('ownerPortrait')?.addEventListener('click',()=>{const g=typeGroups[0];if(!g||reduce.matches||typeRunning.has(g))return;delete g.dataset.typed;startType(g)});

  const toggle=document.querySelector('.studio-menu'),panel=document.getElementById('studioMenu');
  if(toggle&&panel){
    // The print layer uses the translated label verbatim; the original link remains accessible.
    panel.querySelectorAll('a').forEach(link=>{
      const label=link.textContent.trim(),print=document.createElement('span');
      print.className='menu-print-layer';print.setAttribute('aria-hidden','true');print.textContent=label;
      link.append(print);link.classList.add('menu-print-link');
    });
    let closeTimer=0;
    const isOpen=()=>toggle.getAttribute('aria-expanded')==='true';
    function set(open){
      clearTimeout(closeTimer);
      toggle.setAttribute('aria-expanded',String(open));
      const th=document.documentElement.lang==='th';
      toggle.setAttribute('aria-label',open?(th?'ปิดเมนู':'Close studio menu'):(th?'เปิดเมนู':'Open studio menu'));
      if(open){panel.hidden=false;panel.inert=false;panel.classList.remove('paper-closing');panel.classList.remove('paper-opening');void panel.offsetWidth;panel.classList.add('paper-opening')}
      else{panel.inert=true;panel.classList.remove('paper-opening');if(reduce.matches){panel.hidden=true;return}panel.classList.add('paper-closing');closeTimer=setTimeout(()=>{panel.hidden=true;panel.classList.remove('paper-closing')},260)}
    }
    panel.addEventListener('animationend',e=>{if(e.target===panel&&e.animationName==='menu-feed-out'&&isOpen())panel.classList.remove('paper-opening')});
    toggle.addEventListener('click',()=>set(!isOpen()));
    panel.addEventListener('click',e=>{if(e.target.closest('a')&&isOpen())set(false)});
    document.addEventListener('pointerdown',e=>{if(isOpen()&&!e.target.closest('.menu-wrap'))set(false)});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen()){set(false);toggle.focus()}});

  }
  const hint=document.getElementById('signalHint');
  if(hint){
    let timer=0,lastX=-1,lastY=-1;
    const blank=e=>{const art=e.target.closest?.('#heroPalette,#ownerPortrait,.case-camp-art');return !!art||!e.target.closest?.('a,button,input,textarea,select,summary,label,dialog,.project-visual,.owner-art,.menu-wrap,.studio-dock,.studio-terminal')};
    function hide(){clearTimeout(timer);hint.classList.remove('is-visible')}
    document.addEventListener('pointermove',e=>{
      if(reduce.matches||welcome&&!welcome.hidden||e.pointerType!=='mouse'||e.buttons||!blank(e)){hide();return}
      if(Math.abs(e.clientX-lastX)<2&&Math.abs(e.clientY-lastY)<2)return;
      hide();lastX=e.clientX;lastY=e.clientY;
      hint.style.left=Math.max(0,Math.min(innerWidth-70,lastX))+'px';
      hint.style.top=Math.max(0,Math.min(innerHeight-30,lastY))+'px';
      timer=setTimeout(()=>hint.classList.add('is-visible'),650);
    },{passive:true});
    document.addEventListener('pointerdown',hide,{passive:true});document.addEventListener('pointerleave',hide);
    document.addEventListener('scroll',hide,{passive:true,capture:true});window.addEventListener('blur',hide);
  }
})();
