(()=>{
 'use strict';
 const canvas=document.getElementById('signalWave'),root=document.documentElement,ctx=canvas?.getContext('2d');if(!ctx)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),welcome=document.getElementById('welcome'),casePage=document.body.classList.contains('case-page');
 let w=innerWidth,h=innerHeight,dpr=1,raf=0,waves=[],wake=null,lastMove=0,scrollTime=-Infinity,scrollPoint=0,lastY=scrollY,hold=null,releaseTrail=null;
 const code='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789{}[]<>/+-.:#_=%*?@',dog=['woof','awoo','bak bak','hooman'];
 const hash=(x,y,seed)=>{let v=Math.imul(x+71,374761393)^Math.imul(y+19,668265263)^Math.imul(seed+3,1274126177);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967296};
 const allowed=e=>!reduce.matches&&(!welcome||welcome.hidden)&&!e.target.closest?.('button,a,input,textarea,select,summary,label,dialog,.studio-terminal,.studio-dock');
 function resize(){w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,2.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);ctx.imageSmoothingEnabled=false;draw(performance.now())}
 function draw(now){raf=0;ctx.clearRect(0,0,w,h);if(reduce.matches)return;
  const dark=root.dataset.theme==='dark',ink=dark?'#f4f1e9':'#898780',accent=casePage?(dark?'#a8decc':'#245c4c'):(dark?'#C8FF45':'#b85126');
  // In light mode only, a few transient glyphs receive stronger neutral ink
  // and the recognizable signal accent uses the studio's sunset family.
  const clickAccent=dark?accent:'#D94821',selectedInk='#62635D';
  // A large, filled signal bloom: crisp letters across the wave interior,
  // uneven expanding edges and a broad, softly dissolving wake. Draw at
  // native canvas resolution; no blur, glow filter or low-res upscaling.
  const compact=w<700||(w<1000&&matchMedia("(pointer:coarse)").matches);
  const duration=2450,cell=18,row=20,fontsize=compact?9:11,visibility=dark?(compact?.61:.671):(compact?.30:.35);
  waves=waves.filter(v=>now-v.time<duration);
  const glyphFont='500 '+fontsize+'px ui-monospace,SFMono-Regular,Consolas,monospace';
  ctx.font=glyphFont;ctx.textAlign='center';ctx.textBaseline='middle';
  for(const v of waves){
   const t=Math.max(0,(now-v.time)/duration),travel=1-Math.pow(1-t,2.3);
   const radius=24+v.max*travel,band=64+v.max*.105+65*t;
   const fade=Math.pow(1-t,.60)*Math.min(1,.50+t*12),reach=radius+band*1.8;
   const left=Math.max(0,Math.floor((v.x-reach)/cell)*cell),right=Math.min(w,v.x+reach);
   const top=Math.max(0,Math.floor((v.y-reach)/row)*row),bottom=Math.min(h,v.y+reach);
   const scramble=Math.floor((now-v.time)/95);
   for(let y=top;y<bottom;y+=row)for(let x=left;x<right;x+=cell){
    const gx=x/cell|0,gy=y/row|0,dx=x-v.x,dy=y-v.y;
    const n=hash(gx,gy,v.seed),grain=hash(gx/3|0,gy/2|0,v.seed+9);
    // An irregular anisotropic boundary instead of a small hard circle.
    const d=Math.hypot(dx,dy*1.05);
    const a=Math.atan2(dy,dx),edge=Math.sin(a*5+v.seed*.07)*band*.29+Math.sin(a*9-v.seed*.11)*band*.16;
    const displaced=d+edge+(grain-.5)*band*.62;
    const front=Math.exp(-Math.pow((displaced-radius)/band,2)*1.42);
    const inside=displaced<radius?Math.exp(-(radius-displaced)/(radius*.69+52))*.53:0;
    const strength=Math.min(1,front*.94+inside)*fade;
    if(strength<.075||n>Math.min(.66,.10+.56*strength)*.72)continue;
    const peak=hash(gx,gy,v.seed+41),choice=hash(gx,gy,v.seed+(front>.60?scramble:0)*29+7);
    // Bright, sharp transients with less intense letters in the wake.
    const alpha=Math.min(.96,strength*(.66+peak*.43))*visibility;
    const xx=Math.round(x+cell/2),yy=Math.round(y+row/2);
    const colored=peak>.965,strong=!dark&&peak>.815&&!colored;
    ctx.fillStyle=colored?clickAccent:strong?selectedInk:ink;
    ctx.globalAlpha=dark?alpha:Math.min(.63,alpha*(colored?1.66:strong?1.30:1));
    if(peak<.009&&strength>.68){
     ctx.fillRect(xx-(compact?3:4),yy-(compact?4:5),compact?6:8,compact?8:10);ctx.globalAlpha=.92*fade*visibility;
     ctx.fillStyle=dark?'#242424':'#deddd9';
    }
    ctx.fillText(code[Math.floor(choice*code.length)],xx,yy);
   }
   // A handful of recognizable ODD HOURS tokens travel with the cloud.
   ctx.font='500 '+(fontsize+1)+'px ui-monospace,SFMono-Regular,Consolas,monospace';
   for(let i=0;i<(compact?2:3);i++){
    const a=v.seed*.18+i*2.39996,dist=radius*(.28+hash(i,v.seed,2)*.69);
    const x=Math.round(v.x+Math.cos(a)*dist),y=Math.round(v.y+Math.sin(a)*dist);
    if(x<12||x>w-12||y<10||y>h-10)continue;
    const colored=i%3===0;
    ctx.globalAlpha=fade*.92*Math.min(1,t*10)*(dark?visibility:colored?(compact?.52:.61):visibility);
    ctx.fillStyle=colored?clickAccent:ink;
    ctx.fillText(dog[(i+v.seed)%dog.length],x,y);
   }
   ctx.font=glyphFont;
  }
  if(wake&&now-wake.time<520){const t=(now-wake.time)/520,range=34+t*47;ctx.fillStyle=ink;
   for(let y=Math.floor((wake.y-range)/cell)*cell;y<wake.y+range;y+=cell)for(let x=Math.floor((wake.x-range)/cell)*cell;x<wake.x+range;x+=cell){const d=Math.hypot(x-wake.x,y-wake.y),n=hash(x|0,y|0,4);if(d>range||n<.72)continue;ctx.globalAlpha=(1-t)*(1-d/range)*.17;ctx.fillText(code[Math.floor(n*code.length)],x,y)}
  }else wake=null;
  const scrollAge=(now-scrollTime)/620;
  if(casePage&&scrollAge<1){const y0=h*.5+scrollPoint*64,step=compact?18:9;ctx.fillStyle=accent;for(let y=Math.max(0,y0-65);y<Math.min(h,y0+65);y+=step)for(let x=0;x<w;x+=step){const n=hash(x|0,y|0,6),f=1-Math.abs(y-y0+Math.sin(x*.016)*10)/72;if(n<.8||f<=0)continue;ctx.globalAlpha=(1-scrollAge)*f*(compact?.065:.13);ctx.fillText(code[Math.floor(n*code.length)],x,y)}}
  // Deliberate hold: small, angular code packets orbit the click location.
  // It is not triggered by a normal click and never covers the whole screen.
  let loop=hold&&now-hold.time>290?hold:releaseTrail;
  if(loop&&(!getSelection()?.toString())){
   const elapsed=now-loop.time,release=loop.released?Math.max(0,1-(now-loop.released)/460):1;
   const active=Math.min(1,Math.max(0,(elapsed-290)/420))*release;
   if(active>0){
    const radius=27+Math.min(94,(elapsed-290)*.080),angle=elapsed*.0024;
    const packets=['run()','0xFF','shift','compile','woof','return','[ok]','ODD'];
    ctx.font='500 9px ui-monospace,Consolas,monospace';
    for(let i=0;i<packets.length;i++){const a=i*Math.PI/4+angle,rr=radius*(i%2?.86:1);
     const xx=loop.x+Math.cos(a)*rr,yy=loop.y+Math.sin(a)*rr;
     ctx.globalAlpha=active*(i%2?.38:.76)*(dark?1:.46);ctx.fillStyle=i===0?accent:ink;ctx.fillText(packets[i],xx,yy);
     ctx.globalAlpha=active*.44*(dark?1:.46);ctx.fillRect(Math.round(xx+Math.cos(a)*13),Math.round(yy+Math.sin(a)*13),2,2);
    }
   }
   if(loop.released&&release<=0)releaseTrail=null;
  }else if(releaseTrail&&now-releaseTrail.released>460)releaseTrail=null;
  ctx.globalAlpha=1;if(waves.length||wake||scrollAge<1||hold||releaseTrail)raf=requestAnimationFrame(draw)
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
 document.addEventListener('pointerdown',e=>{if(!allowed(e)||e.button!==0)return;waves.push({x:e.clientX,y:e.clientY,time:performance.now(),seed:Math.floor(Math.random()*1000),max:Math.min(1580,Math.max(520,Math.hypot(w,h)*.76))});if(waves.length>(w<700?1:2))waves.shift();
 if(e.pointerType==='mouse')hold={x:e.clientX,y:e.clientY,time:performance.now(),id:e.pointerId};schedule()},{passive:true});
 function endHold(e){if(!hold||e&&e.pointerId!==hold.id)return;if(performance.now()-hold.time>290)releaseTrail={...hold,released:performance.now()};hold=null;schedule()}
 document.addEventListener('pointerup',endHold,{passive:true});document.addEventListener('pointercancel',endHold,{passive:true});addEventListener('blur',()=>endHold());
 document.addEventListener('pointermove',e=>{if(hold&&hold.id===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>14){hold=null;schedule()}},{passive:true});
 document.addEventListener('pointermove',e=>{if(!casePage||!allowed(e)||e.pointerType!=='mouse'||performance.now()-lastMove<75)return;lastMove=performance.now();wake={x:e.clientX,y:e.clientY,time:lastMove};schedule()},{passive:true});
 if(casePage)addEventListener('scroll',()=>{if(reduce.matches)return;scrollPoint=Math.sign(scrollY-lastY);lastY=scrollY,hold=null,releaseTrail=null;scrollTime=performance.now();schedule()},{passive:true});
 addEventListener('resize',resize,{passive:true});reduce.addEventListener?.('change',()=>{waves=[];wake=null;hold=null;releaseTrail=null;ctx.clearRect(0,0,w,h)});resize();
})();
