(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),header=document.querySelector('header.top'),dock=document.querySelector('.studio-dock'),welcome=document.getElementById('welcome');
 if(dock){const links=[...dock.querySelectorAll('a[href^="#"]')],sections=links.map(a=>document.querySelector(a.getAttribute('href')));let raf=0;function update(){raf=0;const visible=header.getBoundingClientRect().bottom<12&&(!welcome||welcome.hidden);dock.hidden=!visible;if(!visible)return;let idx=0;sections.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.35)idx=i});if(scrollY+innerHeight>=document.documentElement.scrollHeight-8)idx=sections.length-1;links.forEach((a,i)=>{if(i===idx)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}const schedule=()=>{if(!raf)raf=requestAnimationFrame(update)};window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);document.addEventListener('oddhours:enter',schedule);dock.querySelector('[data-dock-theme]')?.addEventListener('click',()=>document.getElementById('themeToggle').click());update()}
 // Smooth cross-page navigation, retaining browser semantics and deep links.
 const root=document.documentElement,curtain=document.getElementById('routeCurtain'),routeCanvas=curtain?.querySelector('canvas');
 const mono='ui-monospace, SFMono-Regular, Consolas, monospace',tokens='CAMPANION WOOF BAK AWOO 0101 ODD HOURS const run void 0xFF + # = // ';
 function hash(x,y,k=0){let h=Math.imul(x+113,374761393)^Math.imul(y+89,668265263)^Math.imul(k+1,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296}
 function routeTexture(){
  if(!routeCanvas)return;
  const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2),ctx=routeCanvas.getContext('2d');
  routeCanvas.width=w*dpr;routeCanvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  ctx.font='9px '+mono;ctx.textAlign='center';ctx.textBaseline='middle';const dark=root.dataset.theme==='dark',ink=dark?'#dbd8cc':'#33352F',accent=dark?(root.dataset.routeTone==='camp'?'#a8decc':'#e5b58b'):ink;ctx.fillStyle=ink;

  const code='01{}[]+-//<>_#=.';
  for(let y=4;y<h;y+=9)for(let x=4;x<w;x+=9){const n=hash(x,y,4),d=Math.abs(y/h-(1-x/w)*.74-.12),band=Math.exp(-d*d*45);if(n<.48)continue;ctx.fillStyle=n>.88?accent:ink;ctx.globalAlpha=(.085+n*.14)*(.5+band*1.7);ctx.fillText(code[Math.floor(n*code.length)],x,y)}

  ctx.globalAlpha=1;
 }
 let routeTimer=0;
 function runRoute(arrival=false){
  const name=curtain.querySelector('.route-name');if(!name)return;
  clearInterval(routeTimer);const target=root.dataset.routeName||(root.dataset.routeTone==='camp'?'campanion':'studio');
  const command='> open("'+target+'");';const lines=[command,'> render();',arrival?'[ok] '+(target==='studio'?'ODD HOURS.':target.toUpperCase()):'> loading…'];
  if(arrival){name.textContent=lines.join('\n');return}
  name.textContent=command;let i=command.length;const full=lines.join('\n');
  routeTimer=setInterval(()=>{i+=3;name.textContent=full.slice(0,i);if(i>=full.length)clearInterval(routeTimer)},28)
 }
 function cleanRoute(){clearInterval(routeTimer);root.classList.remove('route-leaving','route-covered','route-arriving','route-reveal');root.style.removeProperty('--route-x');root.style.removeProperty('--route-y')}
 function point(x,y){root.style.setProperty('--route-x',x+'%');root.style.setProperty('--route-y',y+'%')}
 let launching=false;
 try{
  const raw=sessionStorage.getItem('odd-route'),r=raw?JSON.parse(raw):null;
  if(r&&root.classList.contains('route-arriving')){
   sessionStorage.removeItem('odd-route');root.dataset.routeName=r.name||(/\/(about|contact)\.html$/.exec(location.pathname)?.[1]|| (r.tone==='camp'?'campanion':'studio'));point(r.x,r.y);routeTexture();runRoute(true);
   requestAnimationFrame(()=>requestAnimationFrame(()=>{setTimeout(()=>{root.classList.add('route-reveal');setTimeout(cleanRoute,630)},260)}));
  }else if(raw)sessionStorage.removeItem('odd-route');
 }catch{cleanRoute()}
 window.addEventListener('pageshow',e=>{if(e.persisted){launching=false;cleanRoute()}});
 document.addEventListener('click',e=>{
  const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.download||a.target&&a.target!=='_self'||reduce.matches||launching)return;
  const next=new URL(a.href,location.href);
  if(next.origin!==location.origin||!/(?:\/|\/(?:index|campanion|about|contact)\.html)$/.test(next.pathname))return;
  const norm=p=>p.replace(/\/index\.html$/,'/');
  if(norm(next.pathname)===norm(location.pathname))return;
  e.preventDefault();launching=true;
  const x=e.detail?e.clientX/innerWidth*100:50,y=e.detail?e.clientY/innerHeight*100:50,tone=next.pathname.endsWith('campanion.html')?'camp':'studio';
  const name=/\/(about|contact)\.html$/.exec(next.pathname)?.[1]||(tone==='camp'?'campanion':'studio');root.dataset.routeTone=tone;root.dataset.routeName=name;point(x,y);root.classList.add('route-leaving');routeTexture();runRoute();void curtain.offsetWidth;
  requestAnimationFrame(()=>root.classList.add('route-covered'));
  setTimeout(()=>{try{sessionStorage.setItem('odd-route',JSON.stringify({path:next.pathname,tone,name,x,y,time:Date.now()}));if(tone==='studio')sessionStorage.setItem('odd-no-intro','1')}catch{}location.assign(next.href)},820);
 });
 // A fixed-width glyph exchange on the floating navigation, in TH and EN.
 if(dock){
  const chars='01/:+_#{}<>XYZ';
  dock.querySelectorAll('a:not(.dock-home)').forEach(a=>{
   const text=a.textContent.trim(),label=document.createElement('span');label.className='dock-label';label.textContent=text;a.replaceChildren(label);
   let frame=0,last=0;const count=Math.max(3,Array.from(text).length);
   function decode(){if(reduce.matches||performance.now()-last<320)return;last=performance.now();cancelAnimationFrame(frame);a.classList.add('dock-decoding');const started=performance.now();
    const tick=now=>{const t=(now-started)/285;if(t>=1){a.classList.remove('dock-decoding');a.removeAttribute('data-scramble');return}const resolved=Math.floor(t*count);a.dataset.scramble=Array.from({length:count},(_,i)=>i<resolved&&/^[A-Z ]+$/i.test(text)?text[i]||' ':chars[Math.floor(hash(i,Math.floor(t*10),count)*chars.length)]).join('');frame=requestAnimationFrame(tick)};
    frame=requestAnimationFrame(tick)
   }a.addEventListener('pointerenter',decode);a.addEventListener('focus',decode);
  })
 }
 // The same fixed-width glyph exchange as the dock, without scrambling the plus icon.
 const support=document.querySelector('.support-link'),supportLabel=support?.querySelector('.support-label');
 if(support&&supportLabel){
  const text=supportLabel.textContent.trim(),chars='01/:+_#{}<>XYZ',count=Math.max(3,Array.from(text).length);
  let frame=0,last=-Infinity;
  function decode(){if(reduce.matches||performance.now()-last<320)return;last=performance.now();cancelAnimationFrame(frame);support.classList.add('support-decoding');const started=performance.now();
   const tick=now=>{const t=(now-started)/285;if(t>=1){support.classList.remove('support-decoding');supportLabel.removeAttribute('data-scramble');return}const resolved=Math.floor(t*count);supportLabel.dataset.scramble=Array.from({length:count},(_,i)=>i<resolved&&/^[A-Z ]+$/i.test(text)?text[i]||' ':chars[Math.floor(hash(i,Math.floor(t*10),count)*chars.length)]).join('');frame=requestAnimationFrame(tick)};
   frame=requestAnimationFrame(tick)
  }
  support.addEventListener('pointerenter',decode);support.addEventListener('focus',decode);
 }
 // Fixed-width glyph exchange on every project action (including Thai).
 document.querySelectorAll('.project-actions :is(a,button)').forEach(control=>{
  const text=control.textContent.trim();if(!text)return;
  const label=document.createElement('span');label.className='project-decode-label';label.textContent=text;
  control.replaceChildren(label);control.setAttribute('aria-label',text);
  const chars='01/:+_#{}<>XYZ',units=Array.from(text),count=Math.max(3,units.length);
  let frame=0,last=-Infinity;
  function decode(){
   if(reduce.matches||performance.now()-last<320)return;last=performance.now();cancelAnimationFrame(frame);
   control.classList.add('project-decoding');const started=performance.now();
   const tick=now=>{const t=(now-started)/285;if(t>=1){control.classList.remove('project-decoding');label.removeAttribute('data-scramble');return}
    const resolved=Math.floor(t*count);label.dataset.scramble=Array.from({length:count},(_,i)=>i<resolved&&/^[A-Z ]+$/i.test(text)?units[i]||' ':chars[Math.floor(hash(i,Math.floor(t*10),count)*chars.length)]).join('');frame=requestAnimationFrame(tick)};
   tick(started)
  }
  control.addEventListener('pointerenter',decode);control.addEventListener('focus',decode);
 });
 // First tap keeps the existing close-up; a second tap, the visible +
 // label, keyboard activation or a deliberate hold opens the full image.
 const shotButtons=[...document.querySelectorAll('.case-shot-image')],shotDialog=document.getElementById('caseShotDialog');
 if(shotDialog&&shotButtons.length){
  const fullImage=document.getElementById('caseShotZoomImage'),fullTitle=document.getElementById('caseShotDialogTitle'),closeShot=document.getElementById('caseShotClose');
  let activeSource=null,holdId=null,holdTimer=0,holdAt=null,holdButton=null,heldOpenId=null,ignoreBackdropUntil=0;
  const shotTitle=b=>b.closest('.case-shot').querySelector('figcaption strong').textContent.trim();
  const thai=()=>root.lang==='th';
  const labels=()=>{shotButtons.forEach(b=>b.setAttribute('aria-label',(thai()?'ขยายภาพ ':'Enlarge ')+shotTitle(b)));closeShot.setAttribute('aria-label',thai()?'ปิดภาพ':'Close image')};
  function selectShot(button){
   shotButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  }
  function cancelShotHold(){
   clearTimeout(holdTimer);holdTimer=0;holdId=null;holdAt=null;holdButton=null;
  }
  function openShot(button,fromHold=false){
   if(shotDialog.open)return;
   const image=button.querySelector('img');if(!image)return;
   activeSource=button;selectShot(button);fullTitle.textContent=shotTitle(button);
   fullImage.src=image.currentSrc||image.src;fullImage.alt=image.alt;
   shotDialog.style.setProperty('--shot-preview-accent',getComputedStyle(button.closest('.case-shot')).getPropertyValue('--shot-accent').trim()||'var(--ink)');
   labels();document.body.classList.add('case-shot-open');
   if(fromHold){heldOpenId=holdId;ignoreBackdropUntil=performance.now()+500}
   cancelShotHold();
   shotDialog.showModal();closeShot.focus({preventScroll:true});
  }
  for(const button of shotButtons){
   button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','caseShotDialog');
   button.addEventListener('click',e=>{
    if(shotDialog.open)return;
    if(e.detail===0||e.target.closest('.shot-tag')||button.getAttribute('aria-pressed')==='true')openShot(button);
    else selectShot(button);
   });
   button.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.isPrimary===false||shotDialog.open)return;
    cancelShotHold();holdId=e.pointerId;holdAt={x:e.clientX,y:e.clientY};holdButton=button;
    holdTimer=setTimeout(()=>{if(holdButton===button)openShot(button,true)},520);
   },{passive:true});
   button.addEventListener('contextmenu',e=>{if(e.pointerType==='touch'||holdButton===button||shotDialog.open)e.preventDefault()});
   button.addEventListener('keydown',e=>{if(e.key==='Escape'&&!shotDialog.open)selectShot(null)});
  }
  document.addEventListener('pointermove',e=>{
   if(e.pointerId===holdId&&holdAt&&Math.hypot(e.clientX-holdAt.x,e.clientY-holdAt.y)>16)cancelShotHold();
  },{passive:true});
  const endShotHold=e=>{
   if(e.pointerId===holdId)cancelShotHold();
   if(e.pointerId===heldOpenId){heldOpenId=null;ignoreBackdropUntil=performance.now()+350}
  };
  for(const name of ['pointerup','pointercancel'])window.addEventListener(name,endShotHold,{passive:true});
  window.addEventListener('blur',cancelShotHold);
  document.addEventListener('scroll',cancelShotHold,{passive:true,capture:true});
  document.addEventListener('pointerdown',e=>{if(!shotDialog.open&&!e.target.closest('.case-shot-image'))selectShot(null)});
  closeShot.addEventListener('click',()=>shotDialog.close());
  shotDialog.addEventListener('click',e=>{
   if(e.target===shotDialog&&heldOpenId===null&&performance.now()>ignoreBackdropUntil){
    const box=shotDialog.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)shotDialog.close();
   }
  });
  shotDialog.addEventListener('close',()=>{
   document.body.classList.remove('case-shot-open');heldOpenId=null;ignoreBackdropUntil=0;
   if(activeSource?.isConnected)activeSource.focus({preventScroll:true});
   activeSource=null;fullImage.removeAttribute('src');
  });
  labels();new MutationObserver(labels).observe(root,{attributes:true,attributeFilter:['lang']});
 }
 // A quiet code field behind the entire case study, independent of the
 // accepted pointer effect. Like the home page, it remains after motion stops.
 const caseField=document.getElementById('caseCodeField');
 if(caseField){
  const ctx=caseField.getContext('2d'),lines=['CAMPANION // NIGHT CAMP','const project = { id: 1, name: "CAMPANION" };','function explore() { find(); refine(); }','ODD HOURS // 0101 0xFF','const guide = [ "element", "forge", "hotkeys" ];','// build, test, learn, repeat'];
  function paintBase(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);caseField.width=Math.round(w*dpr);caseField.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const dark=root.dataset.theme==='dark';ctx.font='8px '+mono;ctx.textBaseline='top';ctx.fillStyle=dark?'#eeece3':'#332e28';
   const compact=w<750;ctx.globalAlpha=compact?(dark?.036:.024):(dark?.068:.037);
   for(let y=2;y<h;y+=(compact?15:10)){let line='';const span=Math.ceil(w/4.8)+20;while(line.length<span)line+=lines[(line.length+y*3)%lines.length]+'   +   ';ctx.fillText(line.slice((y*7)%19),0,y)}
   ctx.globalAlpha=1
  }addEventListener('resize',paintBase,{passive:true});new MutationObserver(paintBase).observe(root,{attributes:true,attributeFilter:['data-theme']});paintBase();
 }
 // A quiet woodland clearing drawn as glyphs. The moon shines through the
 // taller foreground trees; irregular branches and overlapping depth layers
 // keep the scene feeling like a forest rather than a line of icons.
 const forest=document.getElementById('caseForest');
 if(forest){
  const scene=document.createElement('canvas'),sc=scene.getContext('2d',{willReadFrequently:true});const SW=400,SH=160;scene.width=SW;scene.height=SH;
  const rnd=(a,b,k=0)=>hash(Math.floor(a),Math.floor(b),k);
  function poly(points,color){sc.fillStyle=color;sc.beginPath();points.forEach(([x,y],i)=>i?sc.lineTo(x,y):sc.moveTo(x,y));sc.closePath();sc.fill()}
  function stroke(points,color,width){sc.strokeStyle=color;sc.lineWidth=width;sc.lineCap='round';sc.lineJoin='round';sc.beginPath();points.forEach(([x,y],i)=>i?sc.lineTo(x,y):sc.moveTo(x,y));sc.stroke()}
  function blob(cx,cy,rx,ry,c,seed){const pts=[];for(let i=0;i<24;i++){const a=i*Math.PI/12,n=.76+rnd(seed,i,32)*.41;pts.push([cx+Math.cos(a)*rx*n,cy+Math.sin(a)*ry*n])}poly(pts,c)}
  function pine(x,base,h,width,color,seed){
   const top=base-h,lean=(rnd(seed,12)-.5)*h*.08;
   stroke([[x,base],[x+lean*.35,base-h*.47],[x+lean,top+5]],color,Math.max(1,width*.12));
   // Uneven branches become progressively wider toward the ground.
   for(let n=0;n<8;n++){const t=n/7,peak=top+h*t*.74,bottom=top+h*(.27+t*.62),spread=width*(.13+t*.87);
    const l=spread*(.77+rnd(seed,n,1)*.46),r=spread*(.77+rnd(seed,n,2)*.46),cx=x+lean*(1-t),mid=peak+(bottom-peak)*.72;
    poly([[cx,peak],[cx-l*.25,peak+(bottom-peak)*.33],[cx-l*.56,mid],[cx-l,bottom],[cx-l*.52,bottom-3],[cx-l*.65,bottom+2],[cx-l*.16,bottom-1],[cx,bottom-5],[cx+r*.27,bottom-1],[cx+r*.64,bottom+2],[cx+r*.54,bottom-3],[cx+r,bottom],[cx+r*.48,mid]],color);
   }
  }
  // Far forest. The curved opening softens the centre and leaves sky visible.
  const farGround=[[0,137],[40,125],[73,131],[101,117],[141,127],[174,118],[196,129],[224,120],[263,132],[293,116],[327,124],[365,113],[400,130],[400,157],[0,157]];
  poly(farGround,'#36584f');
  for(let i=0;i<34;i++){
   const x=i*12+(rnd(i,23)-.5)*10, gap=Math.exp(-Math.pow((x-238)/48,2)),base=132+rnd(i,7)*12,h=28+rnd(i,8)*50-gap*16;
   pine(x,base,h,7+rnd(i,9)*7,['#47796b','#508576','#426e64','#5b8b79'][i%4],i+37);
  }
  // Backlit crescent and a fan of moonbeams. The rays sit behind the near
  // branches, so each overlapping trunk actually interrupts the light.
  const mx=253,my=29,R=14;
  sc.save();sc.beginPath();sc.rect(mx-R-2,my-R-2,R*2+4,R*2+4);sc.clip();
  sc.beginPath();sc.arc(mx,my,R,0,Math.PI*2);sc.arc(mx+6.2,my-4.6,R*.88,0,Math.PI*2,true);sc.fillStyle='#f0e9d8';sc.fill('evenodd');sc.restore();
  const beams=[[74,141,87,152,.43],[104,141,120,152,.54],[145,133,160,149,.63],[193,139,208,151,.52],[238,142,246,151,.31]];
  for(let i=0;i<beams.length;i++){const [lx,ly,rx,ry,a]=beams[i],grad=sc.createLinearGradient(mx,my,lx,ly);grad.addColorStop(0,'rgba(232,226,211,'+a+')');grad.addColorStop(.43,'rgba(210,206,193,'+(a*.8)+')');grad.addColorStop(1,'rgba(191,191,177,0)');poly([[mx-4+i*.7,my+5],[mx+4+i*.6,my+6],[rx,ry],[lx,ly]],grad)}
  // Midground pines overlap at varied heights. Keep the clearing and the
  // luminous corridor asymmetric, with depth rather than repeated geometry.
  const middle=[[6,146,108,24,1],[26,139,91,19,2],[49,145,125,26,3],[77,144,76,16,4],[101,143,111,22,5],[123,145,60,14,6],[151,147,81,19,7],[175,141,49,11,8],[299,141,70,17,9],[329,145,95,24,10],[351,147,122,24,11],[374,147,83,21,12],[398,146,131,29,13]];
  for(const [x,b,h,wd,seed] of middle)pine(x,b,h,wd,['#407366','#539182','#5b9b85','#467e72'][seed%4],seed);
  // Hand-shaped crooked trunks and branch clusters frame the open sky.
  function oak(x,y,side,seed){
   const trunk=[[x,160],[x+side*1.2,128],[x+side*5,80],[x+side*1,42],[x+side*4,-8]];
   stroke(trunk,'#508779',9);stroke(trunk.map(([u,v])=>[u+side*2.5,v]),'#75b09a',2);
   const branches=[[[x+side*3,66],[x+side*17,43],[x+side*38,22],[x+side*77,13]],[[x+side*4,41],[x+side*23,23],[x+side*52,4],[x+side*84,-7]],[[x+side*2,95],[x+side*18,67],[x+side*31,57]],[[x+side*24,39],[x+side*43,32],[x+side*63,26]],[[x+side*41,21],[x+side*64,18],[x+side*96,4]]];
   branches.forEach((b,i)=>stroke(b,i===1?'#64a18c':'#518979',i<2?4:2.2));
   for(let i=0;i<23;i++){const dx=i*4.3+(rnd(i,seed,5)-.5)*15,cx=x+side*dx,cy= 3+rnd(i,seed,6)*29+Math.sin(i*.7)*9;
    blob(cx,cy,9+rnd(i,seed,8)*13,5+rnd(i,seed,9)*9,['#4c8171','#639e87','#548f7d','#75ae95'][i%4],i+seed*20);
   }
  }
  oak(24,0,1,19);oak(379,0,-1,27);
  // A broken undergrowth edge, not a rectangle: warm ground reflected by
  // the clearing and smaller fern clusters in front of the trunks.
  poly([[0,145],[21,141],[44,146],[64,137],[80,143],[102,142],[126,149],[147,145],[166,153],[190,147],[211,153],[227,149],[246,154],[268,145],[284,148],[309,139],[327,144],[350,137],[368,144],[400,139],[400,160],[0,160]],'#41685d');
  for(let i=0;i<42;i++){const x=i*10+(rnd(i,44)-.5)*8,y=145+rnd(i,45)*10;if(x>166&&x<276&&i%2)continue;const c=i%5?'#609280':'#a69d7b';stroke([[x,y+7],[x-1,y],[x+1,y-7]],c,1.1);for(let k=0;k<3;k++){const yy=y-k*3;stroke([[x,yy],[x-2-k,yy-3],[x-5-k,yy-4]],c,1);stroke([[x,yy],[x+2+k,yy-3],[x+5+k,yy-4]],c,1)}}
  const pix=sc.getImageData(0,0,SW,SH).data,ctx=forest.getContext('2d');let w=0,h=0,dpr=1,raf=0,pointer=null,windAt=-Infinity;
  function draw(now=performance.now()){
   raf=0;if(w<5||h<5)return;ctx.clearRect(0,0,w,h);
   const step=w<420?3.4:4.25,dy=step*1.15,artW=w,artH=Math.min(h,w*SH/SW),top=Math.max(0,(h-artH)*.02);
   const dark=root.dataset.theme==='dark',active=pointer&&!reduce.matches&&now-windAt<1400,age=active?Math.min(1,(now-windAt)/1400):1;
   ctx.font='500 '+(step*1.20)+'px '+mono;ctx.textAlign='center';ctx.textBaseline='middle';
   for(let y=top+dy/2;y<top+artH;y+=dy)for(let x=step/2;x<w;x+=step){const sx=Math.min(SW-1,Math.floor(x/artW*SW)),sy=Math.min(SH-1,Math.floor((y-top)/artH*SH)),i=(sx+sy*SW)*4,rr=pix[i],g=pix[i+1],b=pix[i+2],alpha=pix[i+3]/255,n=hash(sx,sy,7);
    if(alpha<.10||n<.075)continue;
    const lum=(rr*.21+g*.72+b*.07)/255,edge=Math.min(1,Math.max(0,(x/w-.03)*7)),bottom=Math.min(1,Math.max(0,(top+artH-y)/(artH*.17)));
    const distance=pointer?Math.hypot(x-pointer.x,y-pointer.y):Infinity,breeze=active?Math.exp(-distance*distance/(w*.21)**2)*(1-age)**.65:0,shift=breeze*Math.sin(now*.009+y*.04)*2.8;
    const moon=rr>g*1.025&&rr>b*1.06;
    const strength=Math.min(.95,((moon?.10:.07)+lum*(moon?1.34:1.03))*alpha*edge*bottom*(.66+n*.6)+breeze*.18);
    ctx.globalAlpha=dark?strength:Math.min(.95,strength*1.20);
    ctx.fillStyle=dark?(moon?'#eae5d7':'#a6d7c4'):(moon?'#A19E94':'#777872');
    const phase=breeze>.14?Math.floor(now/100):0,ch=tokens[Math.floor(hash(sx,sy,13+phase)*tokens.length)];
    if(ch!==' ')ctx.fillText(ch,x+shift,y+breeze*Math.sin(now*.007+x*.03)*1.2);
   }ctx.globalAlpha=1;if(active)raf=requestAnimationFrame(draw)
  }
  function resize(){const r=forest.getBoundingClientRect();w=r.width;h=r.height;dpr=Math.min(devicePixelRatio||1,2);forest.width=Math.round(w*dpr);forest.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);if(raf)cancelAnimationFrame(raf);draw()}
  new ResizeObserver(resize).observe(forest);new MutationObserver(()=>{if(raf)cancelAnimationFrame(raf);draw()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
  forest.closest('.case-heading').addEventListener('pointermove',event=>{if(reduce.matches||event.pointerType!=='mouse')return;const r=forest.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)return;pointer={x:event.clientX-r.left,y:event.clientY-r.top};windAt=performance.now();if(!raf)raf=requestAnimationFrame(draw)},{passive:true});resize();
 }
})();

// CAMPANION exhibit: three actual product shots, no autoplay. The current
// HTML stays intact on disk; this progressively upgrades its preview only.
(()=>{
 'use strict';
 const deck=document.querySelector('.case-cover .project-screens');
 if(!deck||deck.classList.contains('is-coverflow'))return;
 const original=[...deck.children].filter(el=>el.classList.contains('screen'));
 if(original.length!==3||original.some(el=>!el.querySelector('img')))return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),thai=document.documentElement.lang==='th';
 const names=['Boss Hunt','Tonight','My Pack'];
 let active=Math.max(0,original.findIndex(el=>el.classList.contains('main-screen')));
 const cards=original.map((old,i)=>{
  const button=document.createElement('button');
  button.type='button';button.className=old.className;
  button.draggable=false;
  button.setAttribute('aria-label',thai?'เลือกภาพ '+names[i]:'Select '+names[i]+' preview');
  const img=old.querySelector('img');img.draggable=false;
  button.append(img);old.replaceWith(button);
  return button;
 });
 const wrap=n=>(n+cards.length)%cards.length;
 const position=i=>i===active?1:i===wrap(active-1)?0:2;
 const animations=new Map();
 function update(){
  cards.forEach((card,i)=>{
   const selected=i===active;
   card.classList.toggle('main-screen',selected);
   card.classList.toggle('side-screen',!selected);
   card.style.order=String(position(i));
   card.tabIndex=selected?0:-1;
   card.setAttribute('aria-pressed',String(selected));
  });
 }
 deck.setAttribute('role','group');
 deck.setAttribute('aria-label',thai?'ภาพตัวอย่าง CAMPANION ใช้ปุ่มลูกศรซ้ายและขวาเพื่อเลือก':'CAMPANION interface previews. Use left and right arrow keys to select.');
 deck.classList.add('is-coverflow');
 update();
 function cancelAnimations(){
  animations.forEach(a=>a.cancel());animations.clear();
 }
 function select(next,keyboard=false){
  next=wrap(next);
  if(next===active){if(keyboard)cards[next].focus({preventScroll:true});return}
  const motion=!reduce.matches&&typeof cards[0].animate==='function';
  // Sample the currently rendered rectangles before cancelling animations.
  // Repeated clicks remain continuous rather than jumping to stale positions.
  const before=motion?cards.map((card,i)=>({rect:card.getBoundingClientRect(),opacity:Number(getComputedStyle(card).opacity),slot:position(i)})):null;
  cancelAnimations();
  active=next;update();
  if(motion){
   cards.forEach((card,i)=>{
    const a=before[i],b=card.getBoundingClientRect(),from=a.rect;
    if(!b.width||!b.height||!from.width||!from.height)return;
    const dx=from.left-b.left,dy=from.top-b.top,sx=from.width/b.width,sy=from.height/b.height;
    const endOpacity=Number(getComputedStyle(card).opacity);
    const start='translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')';
    let frames=[{transform:start,opacity:a.opacity},{transform:'none',opacity:endOpacity}];
    // For a cyclical wrap, exit and re-enter at the opposing edge while
    // invisible. A background card never sweeps over the featured screen.
    const slot=position(i);
    if(Math.abs(a.slot-slot)===2){
     const exit=a.slot===0?-22:22,enter=slot===0?-22:22;
     frames=[{transform:start,opacity:a.opacity,offset:0},
      {transform:'translate('+(dx+exit)+'px,'+dy+'px) scale('+sx+','+sy+')',opacity:0,offset:.38},
      {transform:'translate('+enter+'px,0)',opacity:0,offset:.42},
      {transform:'none',opacity:endOpacity,offset:1}];
    }
    const animation=card.animate(frames,{duration:420,easing:'cubic-bezier(.22,.8,.3,1)'});
    animations.set(card,animation);
    animation.onfinish=()=>{if(animations.get(card)===animation)animations.delete(card)};
   });
  }
  if(keyboard)cards[active].focus({preventScroll:true});
 }
 let gesture=null,suppressUntil=0;
 cards.forEach((card,i)=>card.addEventListener('click',e=>{
  if(performance.now()<suppressUntil){e.preventDefault();return}
  select(i,e.detail===0);
 }));
 deck.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'&&e.key!=='Home'&&e.key!=='End')return;
  e.preventDefault();
  select(e.key==='Home'?0:e.key==='End'?cards.length-1:active+(e.key==='ArrowRight'?1:-1),true);
 });
 // Native vertical scrolling remains available. Only horizontal touch/pen
 // swipes that clearly pass the threshold rotate the exhibit.
 deck.addEventListener('pointerdown',e=>{
  if(e.isPrimary===false||(e.pointerType!=='touch'&&e.pointerType!=='pen'))return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY};
 },{passive:true});
 deck.addEventListener('pointerup',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
  if(Math.abs(dx)<32||Math.abs(dx)<Math.abs(dy)*1.35)return;
  suppressUntil=performance.now()+400;
  select(active+(dx<0?1:-1));
 },{passive:true});
 deck.addEventListener('pointercancel',()=>{gesture=null},{passive:true});
 reduce.addEventListener?.('change',()=>{if(reduce.matches)cancelAnimations()});
 window.addEventListener('resize',cancelAnimations,{passive:true});
})();
