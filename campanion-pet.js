(()=>{
// Original local pixel art; a tiny 384×256 canvas animates only while the welcome is visible.
// Timeline phases: wag → run left → turn → run right → sit → scratch → rest.
const welcome163W=384,welcome163H=256,welcome163Cell=96,welcome163Frames=10,welcome163Cycle=12400;
const welcome217Fire={x:175,y:118,w:75,h:69,frames:12,ms:95};
const welcome163Embers=[
 [0,208,157,-12,35,2],[410,211,152,10,34,1],[800,217,157,19,43,2],
 [1050,204,154,-17,40,1],[1400,212,150,5,47,2],[1750,218,157,13,35,1],
 [2100,208,153,-6,39,2],[2500,214,151,20,45,1]
];
function welcome163Pose(ms){
 const t=((ms%welcome163Cycle)+welcome163Cycle)%welcome163Cycle;
 const altern=(a,b,pace,base=0)=>Math.floor((t-base)/pace)%2?a:b;
 if(t<2300)return {x:132,y:221,frame:altern(1,0,340),facing:1};
 if(t<3800)return {x:132-58*(t-2300)/1500,y:221,frame:altern(3,2,145,2300),facing:-1};
 if(t<4200)return {x:74,y:221,frame:0,facing:1};
 if(t<5900)return {x:74+58*(t-4200)/1700,y:221,frame:altern(3,2,145,4200),facing:1};
 if(t<7300)return {x:132,y:221,frame:4,facing:1};
 if(t<7550)return {x:132,y:221,frame:6,facing:1};
 // Authored tilted-head and hind-paw poses, never a warped whole sprite.
 if(t<9600)return {x:132,y:221,frame:altern(8,7,125,7550),facing:1};
 if(t<9900)return {x:132,y:221,frame:9,facing:1};
 if(t<11500)return {x:132,y:221,frame:5,facing:1};
 return {x:132,y:221,frame:4,facing:1};
}
function welcome163Paint(ctx,background,atlas,ms,animated=true,fire=null){
 const p=welcome163Pose(animated?ms:0);
 ctx.imageSmoothingEnabled=false;
 ctx.clearRect(0,0,welcome163W,welcome163H);
 ctx.drawImage(background,0,0,welcome163W,welcome163H);
 // Actual hand-pixel flame shape flickers; original scene/base logs are untouched.
 if(animated&&fire&&fire.width===welcome217Fire.w*welcome217Fire.frames&&fire.height===welcome217Fire.h){
  const f=Math.floor(ms/welcome217Fire.ms)%welcome217Fire.frames;
  ctx.drawImage(fire,f*welcome217Fire.w,0,welcome217Fire.w,welcome217Fire.h,welcome217Fire.x,welcome217Fire.y,welcome217Fire.w,welcome217Fire.h);
 }
 // A tiny ground-contact shadow anchors the paws rather than making the dog float.
 ctx.fillStyle='rgba(23,19,22,.45)';
 const x=Math.round(p.x),y=Math.round(p.y);
 ctx.fillRect(x-20,y-2,40,3);ctx.fillRect(x-14,y-4,28,5);
 ctx.save();ctx.translate(x,y);ctx.scale(p.facing,1);
 ctx.drawImage(atlas,p.frame*welcome163Cell,0,welcome163Cell,welcome163Cell,-48,-96,96,96);
 ctx.restore();
 if(!animated)return;
 // Low-cost square embers, with hard pixel edges and quiet warm flickering.
 for(const [phase,sx,sy,dx,dy,size] of welcome163Embers){
  const age=((ms+phase)%2850)/2850;
  if(age>.78)continue;
  const a=age/.78;
  ctx.globalAlpha=Math.min(1,(1-a)*1.9)*Math.min(1,age*36);
  ctx.fillStyle=a<.45?'#ffd38a':'#ef833b';
  ctx.fillRect(Math.round(sx+dx*a+Math.sin(a*5+phase)*3),Math.round(sy-dy*a),size,size);
 }
 ctx.globalAlpha=1;
 // Small discrete extra highlight in the bright fire core.
 if(Math.floor(ms/160)%3!==0){ctx.fillStyle='#ffe4a0';ctx.fillRect(211,179,2,4)}
}
// Cached daylight palette for the ORIGINAL pixels. No CSS filter on the dog,
// no new artwork, no per-frame pixel processing. The opaque fire atlas uses
// the same world-space Y palette so its rectangular frames never show a seam.
function twilightPlate(image,worldY=0){
 const plate=document.createElement('canvas');plate.width=image.width;plate.height=image.height;
 const ctx=plate.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
 const pixels=ctx.getImageData(0,0,plate.width,plate.height),d=pixels.data;
 const cap=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),mix=(a,b,t)=>a+(b-a)*t;
 // Select the connected sky, not similarly coloured mountain highlights.
 const width=plate.width,height=plate.height,skyMask=new Uint8Array(width*height);
 if(worldY===0){
  const queue=new Int32Array(width*height);let read=0,write=0;
  const visit=index=>{
   if(skyMask[index]||Math.floor(index/width)>=127)return;
   const k=index*4,r=d[k],g=d[k+1],b=d[k+2];
   if(r<35||b-g<22||b-r<29)return;
   skyMask[index]=1;queue[write++]=index;
  };
  for(let index=0;index<width*Math.min(50,height);index++)visit(index);
  while(read<write){
   const index=queue[read++],x=index%width,y=Math.floor(index/width);
   if(x>0)visit(index-1);if(x+1<width)visit(index+1);
   if(y>0)visit(index-width);if(y+1<height)visit(index+width);
  }
 }
 for(let i=0;i<d.length;i+=4){
  const r=d[i],g=d[i+1],b=d[i+2],y=Math.floor(i/4/plate.width)+worldY;
  // Warm fire, lantern, moon, wood and scarf stay exactly as authored.
  if(r>g*1.045&&r>b*1.09)continue;
  let out;
  const sky=skyMask[i/4]?1:0;
  if(y<127&&sky>.02){
   const t=cap(Math.floor(y/4)*4/111),a=t<.48?t/.48:(t-.48)/.52;
   const hi=t<.48?[120,112,144]:[184,139,160],lo=t<.48?[184,139,160]:[231,178,145];
   const color=hi.map((v,k)=>mix(v,lo[k],a));
   // Retain the original tonal detail while changing the sky illumination.
   const detail=(b-83)*.24;
   out=[mix(r+12,color[0]+detail,sky),mix(g+9,color[1]+detail,sky),mix(b+9,color[2]+detail,sky)];
  }else if(b-g>10&&b-r>15){
   const light=cap((b-34)/52),rise=1-cap((y-100)/118);
   out=[r+8+rise*light*57,g+7+rise*light*25,b+5+rise*light*10];
  }else if(g>r*1.03&&g>=b*.93){
   // Understory and tent retain their green-grey identity.
   out=[r+12,g+8,b+4];
  }else{
   out=[r+8,g+5,b+3];
  }
  d[i]=cap(Math.round(out[0]),0,255);d[i+1]=cap(Math.round(out[1]),0,255);d[i+2]=cap(Math.round(out[2]),0,255);
 }
 ctx.putImageData(pixels,0,0);return plate;
}
const canvas=document.getElementById('campScene'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),fallback=canvas.previousElementSibling;
 const load=src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src='assets/pet/'+src});
 Promise.all([load('welcome163-background.webp'),load('welcome163-dog.webp'),load('welcome217-fire.webp').catch(()=>null)]).then(([bg,atlas,fire])=>{
  if(!ctx||atlas.width!==960||atlas.height!==96)return;
  let visible=false,timer=0,last=0,elapsed=0;
  const light=()=>document.documentElement.dataset.theme==='light';
  let duskBg=null,duskFire=null;
  function paint(ms,animated){
   if(light()&&!duskBg){
    try{duskBg=twilightPlate(bg);duskFire=fire?twilightPlate(fire,welcome217Fire.y):null}catch{duskBg=bg;duskFire=fire}
   }
   welcome163Paint(ctx,light()?duskBg:bg,atlas,ms,animated,light()?duskFire:fire);
  }
  const allowed=()=>visible&&!document.hidden&&!reduce.matches;
  function tick(){timer=0;if(!allowed()){last=0;return}const now=performance.now();if(last)elapsed+=Math.min(120,now-last);last=now;paint(elapsed,true);timer=setTimeout(tick,Math.max(0,1000/12-(performance.now()-now)))}
  function sync(){if(allowed()){if(!timer){last=0;timer=setTimeout(tick,0)}}else{clearTimeout(timer);timer=0;last=0}}
  paint(0,false);canvas.hidden=false;fallback.hidden=true;
  new MutationObserver(()=>paint(elapsed,!reduce.matches)).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  if('IntersectionObserver'in window){new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas)}else{visible=true;sync()}
  document.addEventListener('visibilitychange',sync);reduce.addEventListener?.('change',sync);
 }).catch(()=>{/* Retain original static artwork if an asset cannot load. */});
}
const group=document.querySelector('.download-pet-group'),button=group?.querySelector('.download-main');
if(group&&button){
 let timer=0;const pose=p=>group.dataset.pose=p;
 function sleep(){clearTimeout(timer);pose('sleep')}
 function wake(){clearTimeout(timer);pose('wake');if(reduce.matches)return;timer=setTimeout(()=>{pose('bark');timer=setTimeout(()=>pose('awake'),2550)},200)}
 function wag(){clearTimeout(timer);pose('wag');timer=setTimeout(()=>{if(button.matches(':hover,:focus-visible'))pose('awake');else sleep()},1440)}
 button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&group.dataset.pose!=='wag')wake()});
 button.addEventListener('pointerleave',()=>{if(group.dataset.pose!=='wag')sleep()});
 button.addEventListener('focus',wake);button.addEventListener('blur',()=>{if(group.dataset.pose!=='wag')sleep()});button.addEventListener('click',wag);
}
})();
