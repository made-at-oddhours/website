// ODD HOURS: one visual language, expressed through a small-scale pixel grid.
(()=>{
  'use strict';
  const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const welcome=document.getElementById('welcome'),desk=document.getElementById('entryDesk'),heroDesk=document.getElementById('nightArt');
  const tunnel=document.getElementById('entryTunnel'),field=document.getElementById('codeField'),curtain=document.getElementById('pixelCurtain');
  if(!welcome||!desk||!heroDesk||!tunnel||!field||!curtain)return;
  const tctx=tunnel.getContext('2d'),fctx=field.getContext('2d'),cctx=curtain.getContext('2d'),dctx=desk.getContext('2d');
  const under=[document.querySelector('.top'),document.querySelector('main'),document.querySelector('footer')].filter(Boolean);
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
  const random=(x,y,k=0)=>{const v=Math.sin(x*127.1+y*311.7+k*71.3)*43758.5453;return v-Math.floor(v)};
  const letters='01 OH/.:+[]<>#_* ABCDEF{}';
  const g=(x,y,k=0)=>letters[Math.floor(random(x,y,k)*letters.length)];
  const mono='ui-monospace,SFMono-Regular,Consolas,monospace';
  function palette(){return root.dataset.theme==='dark'?{bg:'#242424',deep:'#30302e',dark:'#454541',stone:'#66665d',muted:'#929284',ivory:'#c9c5b5',ink:'#f2efe6',opposite:'#deddd9',oppositeInk:'#343433'}:{bg:'#deddd9',deep:'#d0cfca',dark:'#c4c4bd',stone:'#a2a39d',muted:'#50534f',ivory:'#40463f',ink:'#242624',opposite:'#292929',oppositeInk:'#d7d7d0'}}
  let vw=innerWidth,vh=innerHeight,dpr=1,base=null,tunnelGrain=null,raf=0,last=0,anchor=null,entryTimer=0,entryTarget=0,entryProgress=0,entryDirty=true,prevY=scrollY,pulses=[];
  let scrollGlow=0,scrollDirection=1,scrollAt=-Infinity,held=null,fieldDirty=true,wakes=[],wakeAt=0;
  const fasterHash=(a,b,k=0)=>{let h=Math.imul(a+1,374761393)^Math.imul(b+1,668265263)^Math.imul(k+1,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=(a,b,v)=>ease(clamp((v-a)/(b-a)));
  const codeLines=['ODD HOURS // STUDIO ON','BUILD OUTSIDE THE USUAL HOURS','DESIGN / CODE / PLAY','function make() { explore(); }','// independent creative practice','const ideas = [ design, play, code ];','0x4F48  +  01:24  +  0xFF'];
  const tileLetters='01+.:/[]{}<>_#-';
  // Original point field, distributed in 3D, avoiding rigid concentric frames.
  // Every packet has a persistent identity so scroll reversals are continuous.
  const packets=[],packetTokens=['01','//','OH','0xFF','let','{ }','()','...','>_','if','run','void','const','+','woof','awoo','bak','hooman'];
  const laneCount=66,depthCount=52;
  for(let lane=0;lane<laneCount;lane++){
    const angle=lane/laneCount*Math.PI*2+(fasterHash(lane,13,2)-.5)*.16;
    for(let j=0;j<depthCount;j++){
      const seed=fasterHash(lane,j,6);
      const glyph=seed>.88?packetTokens[(lane+j*3)%packetTokens.length]:tileLetters[Math.floor(fasterHash(lane,j,7)*tileLetters.length)];
      packets.push({angle:angle+(fasterHash(lane,j,8)-.5)*.17,depth:(j+fasterHash(lane,j,10))/depthCount,radius:.74+fasterHash(lane,j,11)*.55,seed,glyph,drift:(fasterHash(lane,j,14)-.5)*.20});
    }
  }
  const entryArt=document.getElementById('entryArt'),screenEnter=document.getElementById('screenEnter'),entryHint=document.getElementById('entryHint');
  const entryLabels=[welcome.querySelector('.welcome-top'),welcome.querySelector('.welcome-bottom'),document.getElementById('entryButton')];
  const entryCenter=welcome.querySelector('.entry-center');
  const entryButton=document.getElementById('entryButton'),skipEntry=document.getElementById('skipEntry');
  const manualHint=welcome.querySelector('.welcome-bottom > span');
  if(manualHint)manualHint.classList.add('entry-manual');
  const introText=(en,th)=>root.lang==='th'?th:en;
  let touchInteraction=false;
  const touchEntry=()=>touchInteraction||matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>0&&innerWidth<=900);
  let holdTimer=0,holdPointer=null,holdOrigin=null,mobileEntering=false,mobileFallback=0,mobileStart=0;
  const MOBILE_HOLD_MS=520,MOBILE_TRAVEL_MS=1580;
  function updateEntryText(){
    const touch=touchEntry(),hint=touch?introText('Tap to enter the studio','แตะเพื่อเข้าสู่สตูดิโอ'):introText('Click to enter the studio','คลิกเพื่อเข้าสู่สตูดิโอ');
    entryHint.textContent=hint;
    entryButton.setAttribute('aria-label',hint);
    screenEnter.setAttribute('aria-label',touch?window.oddTranslate('Hold the screen to enter'):hint);
    if(manualHint)manualHint.textContent=touch?introText('Hold the screen to enter','แตะค้างที่จอเพื่อเข้า'):introText('Scroll to control manually','เลื่อนเพื่อควบคุมเอง');
    skipEntry.setAttribute('aria-label',window.oddTranslate('Skip intro'));
  }
  function useTouchEntrance(){
    welcome.classList.add('touch-entry');
    updateEntryText();
  }
  function cancelHold(){
    clearTimeout(holdTimer);holdTimer=0;holdPointer=null;holdOrigin=null;
    welcome.classList.remove('is-holding');
  }
  const sections=[document.getElementById('work'),document.getElementById('studio')].filter(Boolean);
  function size(){
    vw=innerWidth;vh=innerHeight;
    dpr=Math.min(1.75,Math.max(1,devicePixelRatio||1));
    [[field,fctx],[curtain,cctx],[tunnel,tctx]].forEach(([cv,ctx])=>{cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;});
    base=null;tunnelGrain=null;fieldDirty=true;copyDesk();measureAnchor();entryDirty=true;schedule();
  }
  // The exact studio illustration is also the portal. No second, competing art style.
  function copyDesk(){
    if(welcome.hidden)return;
    dctx.clearRect(0,0,desk.width,desk.height);dctx.imageSmoothingEnabled=false;
    if(window.oddHoursPaintEntrance)window.oddHoursPaintEntrance(dctx,welcome.classList.contains('is-armed'));
    else dctx.drawImage(heroDesk,0,0,desk.width,desk.height);
  }
  function syncTheme(){
    const dark=root.dataset.theme==='dark',b=document.getElementById('introTheme');
    document.getElementById('introThemeText').textContent=window.oddTranslate(dark?'Light mode':'Dark mode');
    b.setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' mode');
    base=null;fieldDirty=true;copyDesk();entryDirty=true;schedule();
  }
  document.getElementById('introTheme').addEventListener('click',()=>document.getElementById('themeToggle').click());
  function measureAnchor(){
    if(welcome.hidden)return;
    entryArt.style.transform='none';
    const r=screenEnter.getBoundingClientRect();
    anchor={x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height};
    entryDirty=true;
  }
  function openWelcome(){
    try{if(sessionStorage.getItem('odd-no-intro')){sessionStorage.removeItem('odd-no-intro');return}}catch{}
    if(location.hash&&location.hash!=='#welcome')return;
    welcome.hidden=false;document.body.classList.add('welcome-open');under.forEach(el=>el.inert=true);
    document.querySelector('.skip').setAttribute('tabindex','-1');
    window.scrollTo(0,0);welcome.scrollTop=0;copyDesk();measureAnchor();
    if(touchEntry()){useTouchEntrance();measureAnchor()}else updateEntryText();
    if(!reduce.matches)entryTimer=setInterval(copyDesk,1200);
  }
  function finish(){
    if(welcome.hidden)return;
    clearInterval(entryTimer);clearTimeout(mobileFallback);cancelHold();welcome.hidden=true;welcome.classList.remove('is-armed','is-revealing','touch-entry','is-mobile-entering');
    tunnel.style.opacity='0';tctx.clearRect(0,0,vw,vh);
    document.body.classList.remove('welcome-open');under.forEach(el=>el.inert=false);
    document.querySelector('.skip').removeAttribute('tabindex');
    const prior=root.style.scrollBehavior;root.style.scrollBehavior='auto';window.scrollTo(0,0);root.style.scrollBehavior=prior;
    document.querySelector('main').focus({preventScroll:true});document.dispatchEvent(new Event('oddhours:enter'));
    schedule();
  }
  function arm(){
    if(welcome.hidden)return;
    if(reduce.matches){finish();return}
    welcome.classList.add('is-armed');screenEnter.setAttribute('aria-pressed','true');
    copyDesk();
    updateEntryText();
    welcome.focus({preventScroll:true});
  }
  // Click, caption tap, keyboard activation, or the original touch hold
  // share the existing zoom/tunnel/reveal. Native wheel remains reversible.
  function startTimedEntry(touch=false){
    if(welcome.hidden||mobileEntering)return;
    cancelHold();if(touch)useTouchEntrance();
    // Only measure an untransformed, idle portal; a manual scroll may already
    // be in progress. Continue from its existing progress without a jump.
    if(!anchor||entryProgress<.001)measureAnchor();
    arm();if(welcome.hidden)return;
    const p=clamp(entryProgress);
    const t=p<.34?p/.34*.31:p<.71?.31+(p-.34)/.37*.42:.73+(p-.71)/.29*.27;
    mobileEntering=true;mobileStart=performance.now()-t*MOBILE_TRAVEL_MS;
    if(touch)window.OddHoursHaptics?.introReady();
    welcome.classList.add('is-mobile-entering');
    entryTarget=1;entryDirty=true;schedule();
    mobileFallback=setTimeout(finish,MOBILE_TRAVEL_MS+900);
  }
  function startMobileEntry(){startTimedEntry(true)}
  function startHold(id,x,y){
    if(welcome.hidden||mobileEntering||holdPointer!==null)return;
    holdPointer=id;holdOrigin={x,y};welcome.classList.add('is-holding');
    holdTimer=setTimeout(startMobileEntry,MOBILE_HOLD_MS);
  }
  function beginHold(e){
    if(e.pointerType==='touch'||e.pointerType==='pen'){
      if(!touchEntry()){touchInteraction=true;useTouchEntrance();measureAnchor()}
    }
    if(!touchEntry()||welcome.hidden||mobileEntering||e.isPrimary===false||(e.button!==undefined&&e.button!==0))return;
    if(e.cancelable)e.preventDefault();
    startHold(e.pointerId,e.clientX,e.clientY);
    try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
  }
  function moveHold(id,x,y){
    if(id!==holdPointer||!holdOrigin)return;
    if(Math.hypot(x-holdOrigin.x,y-holdOrigin.y)>26)cancelHold();
  }
  for(const target of [entryArt]){
    if('PointerEvent' in window){
      target.addEventListener('pointerdown',beginHold,{passive:false});
      target.addEventListener('pointermove',e=>moveHold(e.pointerId,e.clientX,e.clientY),{passive:true});
      for(const type of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(type,e=>{if(e.pointerId===holdPointer)cancelHold()});
    }else{
      // Older touch browsers: don't allow native callouts or scrolling to steal the hold.
      target.addEventListener('touchstart',e=>{
        if(e.touches.length!==1||welcome.hidden||mobileEntering)return;
        touchInteraction=true;useTouchEntrance();measureAnchor();
        const t=e.changedTouches[0];if(e.cancelable)e.preventDefault();startHold(t.identifier,t.clientX,t.clientY);
      },{passive:false});
      target.addEventListener('touchmove',e=>{for(const t of e.changedTouches)moveHold(t.identifier,t.clientX,t.clientY)},{passive:true});
      for(const type of ['touchend','touchcancel'])target.addEventListener(type,e=>{for(const t of e.changedTouches)if(t.identifier===holdPointer)cancelHold()},{passive:true});
    }
    target.addEventListener('contextmenu',e=>{if(touchEntry()&&!welcome.hidden)e.preventDefault()});
  }
  // Capture release even when the pointer moves outside the original button.
  for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{if(e.pointerId===holdPointer)cancelHold()},{passive:true});
  window.addEventListener('blur',cancelHold);
  function entryClick(e){
    // Desktop screen click and explicit primary caption always enter directly.
    // Keep the original hold-to-charge gesture on the mobile illustration.
    const touch=touchEntry();
    if(!touch||e.currentTarget===entryButton||e.detail===0)startTimedEntry(touch);
  }
  screenEnter.addEventListener('click',entryClick);
  entryButton.addEventListener('click',entryClick);
  document.getElementById('skipEntry').addEventListener('click',finish);
  document.addEventListener('keydown',e=>{
    if(welcome.hidden)return;
    if(e.key==='Escape'){e.preventDefault();finish();return}
    if(!e.target.closest?.('button')&&(e.key==='Enter'||touchEntry()&&e.key===' ')){e.preventDefault();startTimedEntry(touchEntry());return}
    // Keyboard works just as native touch/wheel scrolling does.
    if(!e.target.closest?.('button')&&['ArrowDown','ArrowUp','PageDown','PageUp',' ','End','Home'].includes(e.key)){
      const max=welcome.scrollHeight-welcome.clientHeight;
      const delta=e.key==='ArrowDown'?90:e.key==='ArrowUp'?-90:e.key==='PageUp'||e.key===' '&&e.shiftKey?-welcome.clientHeight*.65:welcome.clientHeight*.65;
      e.preventDefault();
      welcome.scrollTo({top:e.key==='End'?max:e.key==='Home'?0:welcome.scrollTop+delta,behavior:reduce.matches?'auto':'smooth'});
    }
  });
  welcome.addEventListener('scroll',()=>{
    if(welcome.hidden||touchEntry()||mobileEntering)return;
    if(!anchor)measureAnchor();
    const max=welcome.scrollHeight-welcome.clientHeight;
    entryTarget=clamp(welcome.scrollTop/Math.max(1,max));
    if(reduce.matches&&entryTarget>0){finish();return}
    if(entryTarget>.005&&!welcome.classList.contains('is-armed')){
      welcome.classList.add('is-armed');screenEnter.setAttribute('aria-pressed','true');
      copyDesk();
    }
    entryDirty=true;schedule()
  },{passive:true});
  // The CRT frame becomes a 3-dimensional corridor. Geometry is projected from
  // a single vanishing point; stable code packets travel with each plane.
  // All geometry is driven by scroll, not by a timed, one-way animation.
  function paintTunnel(p){
    if(!anchor)return;
    const z=smooth(0,.38,p),maxZoom=Math.max(vw/Math.max(1,anchor.w),vh/Math.max(1,anchor.h))*1.26;
    const zoom=Math.pow(maxZoom,z);
    const center=smooth(0,.35,p),cx=mix(anchor.x,vw*.5,center),cy=mix(anchor.y,vh*.5,center);
    entryArt.style.transform='translate3d('+(cx-anchor.x)+'px,'+(cy-anchor.y)+'px,0) scale('+zoom+')';
    screenEnter.style.outline=p>.045?'none':'';
    entryLabels.forEach(el=>{el.style.opacity=String(1-smooth(.025,.21,p));el.style.pointerEvents=p>.12?'none':''});
    entryCenter.style.opacity=String(1-smooth(.17,.29,p));
    welcome.classList.toggle('is-revealing',p>.49);
    const opacity=smooth(.145,.265,p);
    tunnel.style.opacity=String(opacity);
    tctx.clearRect(0,0,vw,vh);
    if(opacity<=0)return;
    const bg='#242424',ivory='#f2efe6',dim='#9c9b90';
    // Cache the phosphor noise so the animation does not repaint thousands
    // of stationary dots on every frame.
    if(!tunnelGrain){
      tunnelGrain=document.createElement('canvas');tunnelGrain.width=Math.round(vw*dpr);tunnelGrain.height=Math.round(vh*dpr);
      const bgCtx=tunnelGrain.getContext('2d');bgCtx.setTransform(dpr,0,0,dpr,0,0);
      bgCtx.fillStyle=bg;bgCtx.fillRect(0,0,vw,vh);
      const grain=vw<600?12:15;bgCtx.fillStyle=ivory;bgCtx.globalAlpha=.13;
      for(let y=grain/2;y<vh;y+=grain)for(let x=grain/2;x<vw;x+=grain)if(fasterHash(Math.round(x),Math.round(y),3)>.35)bgCtx.fillRect(Math.floor(x),Math.floor(y),1,1);
    }
    tctx.drawImage(tunnelGrain,0,0,vw,vh);
    // Project a field of code packets through the CRT. Several irregular
    // streams bend toward the optical centre, but there are no fixed rings
    // or rectangular outlines. Depth changes spacing, intensity and glyph size.
    const travel=smooth(.145,.87,p)*1.7;
    const extent=Math.hypot(vw,vh)*.56;
    const xAspect=vw<600?.83:1.1,yAspect=vw<600?1.10:1;
    const motion=(p-.2)*.24;
    tctx.textAlign='center';tctx.textBaseline='middle';
    // Batch by font size and opacity to keep the main thread light.
    const groups=Array.from({length:5},()=>Array.from({length:4},()=>[]));
    for(const node of packets){
      if(vw<600&&node.seed>=.22&&node.seed<.39)continue;
      const z=1-((node.depth+travel)%1);
      const r=extent*node.radius*(.18/(z+.078));
      const twist=(1-z)*.46+motion+Math.sin(node.angle*3+z*5)*.065;
      const a=node.angle+twist+node.drift*(1-z);
      const x=Math.round(cx+Math.cos(a)*r*xAspect),y=Math.round(cy+Math.sin(a)*r*yAspect);
      if(x<-16||x>vw+16||y<-16||y>vh+16)continue;
      const near=clamp((1-z)*1.4);
      // Faint far depth; sharp and brighter packets flow past the foreground.
      const brightness=clamp((1-z)*1.9)*clamp(z/.10)*(.5+node.seed*.5);
      if(brightness<.12||r<extent*.065)continue;
      const size=Math.round(near*4),level=Math.min(3,Math.max(0,Math.floor(brightness*4)));
      groups[size][level].push({x,y,node});
    }
    const sizes=vw<600?[6,7,7,8,9]:[7,8,9,11,12];
    for(let size=0;size<groups.length;size++){
      tctx.font=sizes[size]+'px '+mono;
      for(let level=0;level<4;level++){
        tctx.globalAlpha=[.23,.44,.67,.92][level];
        for(const item of groups[size][level]){
          const {x,y,node}=item;
          tctx.fillStyle=node.seed>.988?'#dbd2a8':ivory;
          if(node.seed<.16){const width=size>2?2:1;tctx.fillRect(x,y,width,width)}
          else if(node.seed<.194&&size>1)tctx.fillRect(x-1,y,Math.min(5,size+1),1);
          else tctx.fillText(node.glyph,x,y);
        }
      }
    }
    // Flecks of stationary phosphor bridge the foreground and the far field.
    // Their very low contrast keeps the motion legible rather than noisy.
    tctx.globalAlpha=1;
    // An aperture opens onto the real site, not a fake colour flash.
    // Expansion follows the CRT bevel, with a few tiny terminal cells at the edge.
    if(p>.52){
      const q=smooth(.52,.975,p),step=vw<600?4:5;
      const hw=(vw*.76+30)*q,hh=(vh*.76+30)*q;
      if(hw>0&&hh>0){
        const minX=Math.max(0,Math.floor((cx-hw)/step)*step),maxX=Math.min(vw,Math.ceil((cx+hw)/step)*step);
        tctx.font='7px '+mono;
        for(let x=minX;x<maxX;x+=step){
          const dx=Math.abs(x+step/2-cx)/Math.max(1,hw);
          if(dx>1)continue;
          const half=hh*Math.pow(Math.max(0,1-Math.pow(dx,2.75)),1/2.75);
          const jitter=(fasterHash(x/step|0,9,3)-.5)*step*(1-q)*5;
          const top=Math.round((cy-half+jitter)/step)*step,bottom=Math.round((cy+half+jitter)/step)*step;
          if(bottom>top)tctx.clearRect(x,top,step+.6,bottom-top);
          if(q<.98){
            for(const edge of [top,bottom]){
              const value=fasterHash(x/step|0,edge/step|0,8);
              if(value>.68)tctx.clearRect(x,edge-step,step,step);
              if(value>.82){tctx.globalAlpha=.44*(1-q);tctx.fillStyle=ivory;tctx.fillText(tileLetters[Math.floor(value*tileLetters.length)],x+step/2,edge-2)}
            }
          }
        }
      }
      tctx.globalAlpha=1;
    }
    if(p>.998&&entryTarget>.998)finish();
  }
  function createBase(){
    const cv=document.createElement('canvas');cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);
    const ctx=cv.getContext('2d'),c=palette();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.textBaseline='top';ctx.font='8px '+mono;
    ctx.fillStyle=c.ink;const compact=vw<700;ctx.globalAlpha=root.dataset.theme==='dark'?(compact?.027:.041):(compact?.022:.032);
    for(let y=1;y<vh;y+=(compact?14:10)){
      let line='';const span=Math.ceil(vw/4.8)+8;
      while(line.length<span)line+=codeLines[(line.length+y*3)%codeLines.length]+'  +  ';
      const offset=(y*7)%23;
      ctx.fillText(line.slice(offset),0,y);
    }
    return cv;
  }
  function paintField(now){
    const active=scrollGlow>.008||pulses.length>0||wakes.length>0;
    if(!base){base=createBase();fieldDirty=true}
    if(!fieldDirty&&!active)return;
    fctx.clearRect(0,0,vw,vh);fctx.drawImage(base,0,0,vw,vh);
    fieldDirty=false;
    const c=palette(),cell=vw<700?13:8;
    fctx.font='8px '+mono;fctx.textAlign='center';fctx.textBaseline='middle';fctx.fillStyle=c.ink;
    // Scroll adds only a soft, living signal UNDER content — no white curtain
    // covering the project or readable paragraphs.
    if(scrollGlow>.008){
      let lineY=vh*.55;
      for(const section of sections){
        const top=section.getBoundingClientRect().top;
        if(top>vh*.05&&top<vh*.95){lineY=top;break}
      }
      lineY+=scrollDirection*Math.min(42,scrollGlow*30);
      const band=Math.min(112,vh*.19);
      const y0=Math.max(0,Math.floor((lineY-band)/cell)*cell),y1=Math.min(vh,lineY+band);
      for(let y=y0;y<y1;y+=cell)for(let x=0;x<vw;x+=cell){
        const n=fasterHash(x/cell|0,y/cell|0,5),wave=Math.max(0,1-Math.abs(y-lineY+Math.sin(x*.009)*19)/band);
        if(n<.63||wave<=0)continue;
        fctx.globalAlpha=scrollGlow*wave*(n>.94?.31:.13)*(vw<700?.65:1);
        fctx.fillText(tileLetters[(x/cell+y/cell|0)%tileLetters.length],x+cell/2,y+cell/2);
      }
    }
    // A quiet magnetic wake: the fine code texture briefly resolves beside
    // the pointer as it travels through the negative space.
    wakes=wakes.filter(w=>now-w.time<420);
    for(const w of wakes){
      const age=(now-w.time)/420,fade=(1-age)*(1-age),reach=44+age*39;
      for(let y=Math.max(0,Math.floor((w.y-reach)/cell)*cell);y<Math.min(vh,w.y+reach);y+=cell){
        for(let x=Math.max(0,Math.floor((w.x-reach)/cell)*cell);x<Math.min(vw,w.x+reach);x+=cell){
          const d=Math.hypot(x-w.x,(y-w.y)*1.35),n=fasterHash(x/cell|0,y/cell|0,3);
          if(d>reach||n<.75)continue;
          fctx.globalAlpha=(1-d/reach)*fade*(n>.96?.22:.10);
          fctx.fillStyle=c.ink;
          fctx.fillText(tileLetters[Math.floor(n*tileLetters.length)],x+cell/2,y+cell/2)
        }
      }
    }

    fctx.globalAlpha=1;
    // Make one final clean base render after all effects decay.
    fieldDirty=active;
  }
  function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(render)}
  function render(now){
    raf=0;if(document.hidden)return;
    if(reduce.matches){curtain.classList.remove('is-active');return}
    const dt=clamp(now-last,1,48);last=now;
    const transitioning=!welcome.hidden&&(entryDirty||Math.abs(entryTarget-entryProgress)>.0006);
    if(transitioning){
      if(mobileEntering){
        const t=clamp((now-mobileStart)/MOBILE_TRAVEL_MS);
        // Give the zoom and the depth effect their own readable beats; the
        // final aperture opens more quickly. Real elapsed time avoids fast
        // refresh rates making the mobile entrance look like a single flash.
        entryProgress=t<.31?.34*(t/.31):t<.73?.34+.37*((t-.31)/.42):.71+.29*((t-.73)/.27);
      }else{
        // Desktop remains the existing reversible, scroll-driven portal.
        entryProgress+=(entryTarget-entryProgress)*(1-Math.exp(-dt/82));
        if(Math.abs(entryTarget-entryProgress)<.0014)entryProgress=entryTarget;
      }
      entryDirty=false;paintTunnel(entryProgress);
    }
    if(welcome.hidden){
      scrollGlow*=Math.exp(-dt/175);
      if(scrollGlow<.008)scrollGlow=0;

      paintField(now);
    }
    if((!welcome.hidden&&Math.abs(entryTarget-entryProgress)>.0006)||pulses.length||wakes.length||scrollGlow||fieldDirty&&welcome.hidden||held)schedule()
  }
  addEventListener('scroll',()=>{
    if(reduce.matches||scrollY===prevY||!welcome.hidden)return;
    const diff=scrollY-prevY,now=performance.now(),elapsed=Math.max(16,now-scrollAt);prevY=scrollY;scrollAt=now;
    scrollDirection=Math.sign(diff);scrollGlow=Math.max(scrollGlow,clamp(Math.abs(diff)/elapsed*1.3+.14));fieldDirty=true;schedule();
  },{passive:true});
  addEventListener('resize',size,{passive:true});
  const interactive=e=>e.target.closest?.('a,button,input,textarea,select,summary,label,dialog,.studio-terminal');
  function addPulse(x,y,time,factor=1){
    pulses.push({x,y,time,span:Math.min(1320,Math.hypot(vw,vh)*.76)*factor,seed:Math.floor(Math.random()*1000)});
    if(pulses.length>5)pulses.shift();fieldDirty=true;schedule();
  }
  document.addEventListener('pointerdown',e=>{
    if(reduce.matches||!welcome.hidden||e.button!==0||interactive(e))return;
    const now=performance.now();
    if(e.pointerType==='mouse'){held={id:e.pointerId,x:e.clientX,y:e.clientY,last:now};}
  },{passive:true});
  document.addEventListener('pointermove',e=>{
    if(held?.id===e.pointerId){held.x=e.clientX;held.y=e.clientY}
    if(reduce.matches||!welcome.hidden||e.pointerType!=='mouse'||held||interactive(e))return;
    const now=performance.now();if(now-wakeAt<65)return;wakeAt=now;
    wakes.push({x:e.clientX,y:e.clientY,time:now});if(wakes.length>5)wakes.shift();fieldDirty=true;schedule()
  },{passive:true});
  function release(e){if(held?.id===e.pointerId)held=null;root.classList.remove("code-press")}
  document.addEventListener('pointerup',release,{passive:true});document.addEventListener('pointercancel',release,{passive:true});addEventListener('blur',()=>{held=null;root.classList.remove('code-press')});
  new MutationObserver(syncTheme).observe(root,{attributes:true,attributeFilter:['data-theme']});
  reduce.addEventListener?.('change',()=>{base=null;fieldDirty=true;pulses=[];wakes=[];held=null;scrollGlow=0;if(!welcome.hidden&&entryTarget>0&&reduce.matches)finish();schedule()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelHold();cancelAnimationFrame(raf);raf=0;held=null;scrollGlow=0;pulses=[];wakes=[];fieldDirty=true;curtain.classList.remove('is-active')}else schedule()});
  // The owner's existing portrait is preserved; its alternate GIF reacts to a greeting.
  const portrait=document.getElementById('ownerPortrait'),creator=document.getElementById('creatorGif'),still=document.getElementById('creatorStill');
  if(portrait&&creator&&still){
    let timer=0;
    function wiggle(){if(reduce.matches)return;clearTimeout(timer);creator.src='assets/creator-wiggle.gif';timer=setTimeout(()=>creator.src='assets/creator-idle.gif',3810)}
    function syncReduced(){
      if(reduce.matches){const draw=()=>{still.getContext('2d').drawImage(creator,0,0,244,244);creator.hidden=true;still.hidden=false};if(creator.complete&&creator.naturalWidth)draw();else creator.addEventListener('load',draw,{once:true})}
      else{creator.hidden=false;still.hidden=true}
    }
    const bark=document.getElementById('ownerBark');let barkTimer=0;
    function greet(){
      wiggle();
      if(!bark)return;
      clearTimeout(barkTimer);bark.textContent=['BAK BAK!','WOOF WOOF!','AWOO!','HEY, HOOMAN!'][Math.floor(Math.random()*4)];
      barkTimer=setTimeout(()=>bark.textContent='',1600);
    }
    portrait.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')greet()});
    portrait.addEventListener('click',greet);
    reduce.addEventListener?.('change',syncReduced);syncReduced()
  }
  openWelcome();size();syncTheme()
})();
