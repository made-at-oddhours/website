// ODD HOURS — direct CRT pixel scan, with the earlier canvas wipe as a compatibility fallback.
(()=>{
  'use strict';
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=document.getElementById('themeTransition');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const tiles=document.createElement('canvas'),tileCtx=tiles.getContext('2d');
  if(!ctx||!tileCtx)return;
  const clamp=n=>Math.max(0,Math.min(1,n));
  const noise=(x,y)=>{const n=Math.sin(x*12.9898+y*78.233)*43758.5453;return n-Math.floor(n)};
  const codes='01+:/<>.[]';
  let job=null,raf=0;
  function apply(state){
    if(state.applied)return;
    state.applied=true;state.action()
  }
  function finish(){
    const state=job;if(!state)return;
    job=null;cancelAnimationFrame(raf);
    try{apply(state)}finally{
      canvas.hidden=true;ctx.clearRect(0,0,canvas.width,canvas.height);
      root.classList.remove('theme-switching')
    }
  }
  function paint(state,progress,opening){
    const {cols,rows,cell,order,data,pixels,width,height}=state;
    // A slight irregularity in the edge is stable between frames; not random flashing.
    const threshold=progress*1.10-.05;
    for(let i=0;i<order.length;i++){
      pixels[i*4+3]=(opening?order[i]>=threshold:order[i]<=threshold)?255:0
    }
    tileCtx.putImageData(data,0,0);
    ctx.clearRect(0,0,width,height);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(tiles,0,0,cols*cell,rows*cell);
    // A few tiny code fragments ride the front of the wipe.
    if(progress<=0||progress>=1)return;
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='8px ui-monospace,Consolas,monospace';
    ctx.fillStyle=state.ink;ctx.globalAlpha=.34;
    for(let i=0;i<order.length;i++){
      if(pixels[i*4+3]===0||Math.abs(order[i]-threshold)>.024)continue;
      const x=i%cols,y=Math.floor(i/cols);
      const n=noise(x+29,y+71);
      if(n>.81)ctx.fillText(codes[Math.floor(n*codes.length)%codes.length],x*cell+cell*.5,y*cell+cell*.5)
    }
    ctx.globalAlpha=1;
  }
  function tick(now){
    if(!job)return;
    const state=job;
    if(reduced.matches||document.hidden||innerWidth!==state.width||innerHeight!==state.height){finish();return}
    if(state.phase===0){
      const p=clamp((now-state.start)/260);
      paint(state,p,false);
      if(p>=1){
        // Switch behind the fully covered frame. The reveal shows the real new theme.
        try{apply(state)}catch(e){finish();throw e}
        state.phase=1;state.start=now;
      }
    }else{
      const p=clamp((now-state.start)/330);
      paint(state,p,true);
      if(p>=1){finish();return}
    }
    raf=requestAnimationFrame(tick);
  }
  const fallback=(action,kind)=>{
    if(kind!=='THEME'||reduced.matches||document.hidden){action();return}
    if(job)return; // Don't stack full-screen wipes if the toggle is pressed repeatedly.
    const width=innerWidth,height=innerHeight,cell=width<600?6:9;
    if(width<=0||height<=0){action();return}
    const cols=Math.ceil(width/cell),rows=Math.ceil(height/cell);
    canvas.width=width;canvas.height=height;tiles.width=cols;tiles.height=rows;
    const toLight=root.dataset.theme==='dark',rgb=toLight?[222,221,217]:[36,36,36];
    const intro=document.getElementById('welcome');
    const trigger=document.getElementById(intro&&!intro.hidden?'introTheme':'themeToggle');
    const box=trigger?.getBoundingClientRect();
    const ox=box&&box.width?box.left+box.width*.5:width*.9;
    const oy=box&&box.height?box.top+box.height*.5:height*.08;
    const max=Math.max(Math.hypot(ox,oy),Math.hypot(width-ox,oy),Math.hypot(ox,height-oy),Math.hypot(width-ox,height-oy),1);
    const data=tileCtx.createImageData(cols,rows),pixels=data.data,order=new Float32Array(cols*rows);
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const i=y*cols+x,j=i*4;
      const distance=Math.hypot(x*cell+cell*.5-ox,y*cell+cell*.5-oy)/max;
      const jitter=(noise(x,y)-.5)*.075+Math.sin(x*.23+y*.12)*.015;
      order[i]=clamp(distance+jitter);
      pixels[j]=rgb[0];pixels[j+1]=rgb[1];pixels[j+2]=rgb[2];pixels[j+3]=0;
    }
    job={action,applied:false,phase:0,start:performance.now(),width,height,cols,rows,cell,order,data,pixels,ink:toLight?'#242424':'#f2efe6'};
    root.classList.add('theme-switching');canvas.hidden=false;
    paint(job,0,false);raf=requestAnimationFrame(tick)
  };
  // Supported browsers juxtapose actual old/new rendered pages, so the color
  // changes in place rather than blanking the artwork beneath a solid wipe.
  let scan=null;
  const ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
  function scanClip(progress,width,height,fromTop){
    if(progress<=0)return fromTop?'inset(0 0 100% 0)':'inset(100% 0 0 0)';
    if(progress>=1)return 'inset(0)';
    const cell=width<600?6:8,band=width<600?30:40;
    const distance=-band+(height+2*band)*ease(progress);
    const points=['0px '+(fromTop?'0px':height+'px'),width+'px '+(fromTop?'0px':height+'px')];
    for(let x=Math.ceil(width/cell)*cell;x>0;x-=cell){
      const left=Math.max(0,x-cell),right=Math.min(width,x);
      if(left>=right)continue;
      const index=Math.floor(left/cell);
      const wave=Math.sin(left*.018+progress*2.1)*12+(noise(index,19)-.5)*28;
      const y=Math.max(0,Math.min(height,Math.round((distance+wave)/cell)*cell));
      const edge=fromTop?y:height-y;
      points.push(right+'px '+edge+'px',left+'px '+edge+'px')
    }
    return 'polygon('+points.join(',')+')'
  }
  function clearScan(state){
    if(scan!==state)return;
    cancelAnimationFrame(state.raf||0);
    scan=null;
    root.classList.remove('theme-scanning','theme-switching');
    root.style.removeProperty('--theme-scan-clip')
  }
  function directScan(action){
    const state={applied:false,raf:0,transition:null,fromTop:root.dataset.theme==='dark',width:innerWidth,height:innerHeight};
    scan=state;
    root.classList.add('theme-switching','theme-scanning');
    root.style.setProperty('--theme-scan-clip',scanClip(0,state.width,state.height,state.fromTop));
    try{
      state.transition=document.startViewTransition(()=>{
        state.applied=true;
        action();
      });
    }catch(e){
      clearScan(state);
      if(!state.applied)fallback(action,'THEME');
      return
    }
    state.transition.ready.then(()=>{
      if(scan!==state)return;
      const start=performance.now(),duration=600;
      const frame=now=>{
        if(scan!==state)return;
        const p=clamp((now-start)/duration);
        root.style.setProperty('--theme-scan-clip',scanClip(p,state.width,state.height,state.fromTop));
        if(p<1)state.raf=requestAnimationFrame(frame)
      };
      state.raf=requestAnimationFrame(frame)
    }).catch(()=>{}); // An interrupted native transition still runs its update callback.
    state.transition.finished.then(()=>clearScan(state),()=>clearScan(state))
  }
  window.oddHoursTransition=(action,kind)=>{
    if(kind!=='THEME'||reduced.matches||document.hidden){action();return}
    if(scan||job)return;
    if(typeof document.startViewTransition==='function'){directScan(action);return}
    fallback(action,kind)
  };
  const skipScan=()=>{if(scan)scan.transition?.skipTransition()};
  reduced.addEventListener?.('change',()=>{if(reduced.matches){finish();skipScan()}});

  document.addEventListener('visibilitychange',()=>{if(document.hidden){finish();skipScan()}});
  addEventListener('resize',()=>{if(job)finish();skipScan()},{passive:true});
})();
