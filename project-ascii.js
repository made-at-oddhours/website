// The real project preview is encoded as a fine ASCII plate until hovered/focused.
// Touch users tap once to reveal, again to open; View project stays a direct action.
(()=>{
  const project=document.querySelector('.project-visual'),canvas=document.getElementById('projectAscii');
  if(!project||!canvas)return;
  const ctx=canvas.getContext('2d'),images=[...project.querySelectorAll('.screen img')];
  if(!ctx)return;
  const mouse=matchMedia('(hover: hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const encoded=document.createElement('canvas'),ectx=encoded.getContext('2d');
  let amount=0,target=0,frame=0,previous=0,position={x:.5,y:.5},revealed=false,hovered=false,focused=false;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  function plate(){
    if(!images.every(i=>i.complete&&i.naturalWidth))return;
    const bounds=project.getBoundingClientRect(),w=Math.round(bounds.width),h=Math.round(bounds.height);
    if(w<10||h<10)return;
    const unit=w<430?5:7,cols=Math.ceil(w/unit),rows=Math.ceil(h/unit);
    const src=document.createElement('canvas');src.width=cols;src.height=rows;
    const light=document.documentElement.dataset.theme==='light',stone=light&&mouse.matches;const s=src.getContext('2d',{willReadFrequently:true});s.fillStyle=light?'#d8bfc3':'#242424';s.fillRect(0,0,cols,rows);
    for(const img of images){
      const box=img.getBoundingClientRect(),x=(box.left-bounds.left)/unit,y=(box.top-bounds.top)/unit;
      const iw=box.width/unit,ih=box.height/unit;
      s.fillStyle='#8e9895';s.fillRect(x-.25,y-.25,iw+.5,ih+.5);
      s.drawImage(img,x,y,iw,ih)
    }
    let data;try{data=s.getImageData(0,0,cols,rows).data}catch{return}
    canvas.width=encoded.width=w;canvas.height=encoded.height=h;
    // Fine-pointer daylight starts in neutral Stone; the existing aperture
    // reveals the original Sunset background only on hover/focus.
    // Coarse-pointer devices retain the original Sunset plate.
    if(light){const g=ectx.createLinearGradient(0,0,0,h);if(stone){g.addColorStop(0,'#C1BFB8');g.addColorStop(.52,'#D2CFC7');g.addColorStop(1,'#DFDCD3')}else{g.addColorStop(0,'#c3b6c5');g.addColorStop(.34,'#d4b8be');g.addColorStop(.68,'#e3c1b6');g.addColorStop(1,'#edcdb1')}ectx.fillStyle=g}else ectx.fillStyle='#202020';ectx.fillRect(0,0,w,h);
    ectx.textAlign='center';ectx.textBaseline='middle';ectx.font=(unit+1)+'px ui-monospace,Consolas,monospace';
    const alphabet=' .:;-=+*#%@';const base=31;
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const idx=4*(y*cols+x),l=data[idx]*.2126+data[idx+1]*.7152+data[idx+2]*.0722;
      const n=light?clamp((211-l)/175):clamp((l-18)/105),mark=alphabet[Math.min(alphabet.length-1,Math.round(n*(alphabet.length-1)))];
      const d=clamp(.09+n*.83+(Math.sin(x*13.7+y*23.1)>.97?.08:0));
      const color=Math.round(base+(218-base)*d);ectx.fillStyle=light?(stone?'rgba(65,66,60,':'rgba(62,46,52,')+(.12+d*.64)+')':'rgb('+color+','+color+','+Math.max(0,color-7)+')';
      ectx.fillText(mark===' '?'.':mark,x*unit+unit*.5,y*unit+unit*.5)
    }
    project.classList.add('ascii-ready');paint(amount)
  }
  // Preserve the original ASCII plate. Carve a fine, jagged aperture into
  // it to reveal the untouched full-colour project image immediately below.
  function paint(p){
    const w=canvas.width,h=canvas.height;
    if(!encoded.width||!w||!h)return;
    ctx.clearRect(0,0,w,h);
    if(p>=.999)return;
    ctx.drawImage(encoded,0,0);
    if(p<.001)return;
    const cx=position.x*w,cy=position.y*h,cell=w<500?5:7;
    const reachX=Math.max(cx,w-cx),reachY=Math.max(cy,h-cy);
    const rx=(reachX+w*.17)*p,ry=(reachY+h*.22)*p;
    for(let y=0;y<h;y+=cell){
      const dy=Math.abs(y+cell*.5-cy)/Math.max(ry,1);
      if(dy>1.12)continue;
      const half=rx*Math.pow(Math.max(0,1-Math.pow(dy,4)),.25);
      const noise=Math.sin(y*17.17+1.9)*Math.cos(y*7.43);
      const edgeJitter=noise*cell*2.3*Math.sin(p*Math.PI);
      const l=Math.round((cx-half+edgeJitter)/cell)*cell,r=Math.round((cx+half+edgeJitter)/cell)*cell;
      if(r>l)ctx.clearRect(l,y,r-l,cell+1);
      if(p>.06&&p<.94){
        if(noise>.18)ctx.clearRect(l-cell,y,cell,cell);
        if(noise<-.35)ctx.clearRect(r,y,cell,cell);
      }
    }
  }
  function animation(now){
    frame=0;const dt=clamp(now-previous,1,48);previous=now;
    amount+=(target-amount)*(1-Math.exp(-dt/74));
    if(Math.abs(target-amount)<.004)amount=target;
    paint(amount);
    if(amount!==target)frame=requestAnimationFrame(animation);
  }
  function toggle(next,e){
    revealed=next;
    project.classList.toggle('is-revealed',next);
    if(next&&e){const r=project.getBoundingClientRect();position={x:clamp((e.clientX-r.left)/r.width,.11,.89),y:clamp((e.clientY-r.top)/r.height,.13,.87)}}
    target=next?1:0;
    if(reduce.matches){cancelAnimationFrame(frame);frame=0;amount=target;paint(amount);return}
    if(!frame){previous=performance.now();frame=requestAnimationFrame(animation)}
  }
  let resize=0;const schedule=()=>{clearTimeout(resize);resize=setTimeout(plate,90)};
  images.forEach(i=>{if(!i.complete)i.addEventListener('load',schedule,{once:true})});
  if('ResizeObserver'in window)new ResizeObserver(schedule).observe(project);else addEventListener('resize',schedule);
  project.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;toggle(true,e)}});
  project.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovered=false;if(!focused)toggle(false)}});
  project.addEventListener('focus',()=>{if(project.matches(':focus-visible')){focused=true;toggle(true)}});
  project.addEventListener('blur',()=>{focused=false;if(!hovered&&mouse.matches)toggle(false)});
  project.addEventListener('click',e=>{
    if(!mouse.matches&&e.detail!==0&&project.classList.contains('ascii-ready')&&!revealed){
      e.stopImmediatePropagation();e.preventDefault();toggle(true,e);
    }
  },true);
  document.addEventListener('pointerdown',e=>{if(!project.contains(e.target)&&!mouse.matches)toggle(false)},{passive:true});
  mouse.addEventListener?.('change',schedule);
  reduce.addEventListener?.('change',()=>{if(reduce.matches){cancelAnimationFrame(frame);frame=0;amount=target;paint(amount)}});
  new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  plate()
})();
