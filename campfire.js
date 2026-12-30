// ODD HOURS / CAMPANION: a tiny, quiet fire in the studio's muted pixel palette.
(()=>{
  'use strict';
  const canvas=document.getElementById('campfirePixels');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  canvas.width=50;canvas.height=62;ctx.imageSmoothingEnabled=false;
  const colors={shadow:'#3b3830',wood:'#685948',grain:'#9b8970',cut:'#b6a184',husk:'#8f795b',flame:'#c4a676',warm:'#e1ce99',core:'#f2e9cf',rock:'#77786e',rockLight:'#a6a397'};
  const r=(x,y,w,h,c)=>{ctx.fillStyle=colors[c]||c;ctx.fillRect(x,y,w,h)};
  // Every row describes actual pixels, never interpolated vectors.
  const flameFrames=[
    [
      '............a.........',
      '...........aa.........',
      '...........aba........',
      '..........abba........',
      '..........abbba.......',
      '.........abbbba...a...',
      '.........abccba..aa...',
      '....a...abcccbaaaba...',
      '....aa.abccccbabbba...',
      '....abaabbcdcbbbcba...',
      '...abbabccddccbccbba..',
      '...abbbccdddcccccba...',
      '...abbccdddddccccbba..',
      '....abbccdddccccbba...',
      '.....abbccccccbbba....',
      '.......abbbbbba.......',
      '.........aaaa.........'
    ],
    [
      '..........a...........',
      '..........aa..........',
      '..........aba.........',
      '.........abba.........',
      '.........abbba........',
      '........abbcba....a...',
      '........abccba...aa...',
      '.....a.abcccbaaaba....',
      '.....aaabccccbbba.....',
      '....abbabccdcbbbba....',
      '...abbbccdddccccbba...',
      '...abbccdddddccccba...',
      '...abbccdddddcccbba...',
      '....abbccccdccccba....',
      '.....abbccccccbbba....',
      '.......abbbbbba.......',
      '.........aaaa.........'
    ],
    [
      '.............a........',
      '............aa........',
      '...........aba........',
      '...........abbaa......',
      '..........abbba.......',
      '..........abbba.......',
      '.........abccba..a....',
      '....a...abcccba.aa....',
      '....aa.abccccbaaaba...',
      '...abbabbccdcbbbba....',
      '...abbbccddcccbcbba...',
      '...abbccddddccccbba...',
      '....abbcdddddccccba...',
      '....abbccdddccccba....',
      '.....abbccccccbbba....',
      '.......abbbbbba.......',
      '.........aaaa.........'
    ]
  ];
  const firePalette={a:'#a84222',b:'#e8782c',c:'#ffb84f',d:'#fff0b0'};
  const warmPalette={a:'#be4821',b:'#f68430',c:'#ffc15e',d:'#fff1bd'};
  const hotPalette={a:'#c34f2b',b:'#ef8b3b',c:'#ffbf58',d:'#fff0b9'};
  const holder=canvas.closest('.project-campfire'),project=holder.closest('.project-visual');
  let heat=0,near=false,over=false,lit=document.getElementById('heroPalette')?.getAttribute('aria-pressed')==='true';
  holder.classList.toggle('is-extinguished',!lit);
  function flame(frame){
    const palette=heat===2?hotPalette:heat===1?warmPalette:firePalette;
    flameFrames[frame].forEach((line,y)=>{
      // A broad, low campfire silhouette: two short tongues, a wide hot
      // heart, and the last row sitting directly in the coals.
      const yy=34+Math.round(y*15/16);
      for(let x=0;x<line.length;x++)if(palette[line[x]]){
        const left=6+Math.floor((x-11)*1.12+11),right=6+Math.floor((x-10)*1.12+11);
        r(left,yy,Math.max(1,right-left),1,palette[line[x]]);
      }
    })
  }
  function draw(frame,phase=0){
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,50,62);
    // Pixelated earth and ambient occlusion. The edges dissolve into the
    // code field rather than reading as a flat floating sticker.
    for(let y=49;y<62;y++)for(let x=1;x<49;x++){
      const d=((x-25)/23)**2+((y-55)/6.9)**2,n=((Math.imul(x+31,22695477)^Math.imul(y+47,1103515245))>>>0)%101/101;
      if(d>1.12||n>Math.max(.06,1-d*.73))continue;
      const near=Math.max(0,1-d),c=near>.7?'#63462f':near>.4?'#493b2c':near>.19?'#36322a':'#242a25';
      ctx.globalAlpha=.32+near*.58;r(x,y,1,1,c);
    }
    ctx.globalAlpha=1;ctx.translate(8,0);
    // Hearth shadow, irregular stone back-rim, and coals under the flame.
    r(3,54,28,1,'#151915');r(5,55,23,1,'#181b16');
    function stone(x,y,w,h,lit){
      r(x+1,y,w-2,1,lit);r(x,y+1,w,h-2,'#504b3d');r(x+1,y+1,w-2,1,lit);r(x+1,y+h-1,w-2,1,'#2c3029');r(x+w-2,y+2,1,1,'#39392e');
    }
    stone(4,49,6,4,'#8d8067');stone(9,48,6,4,'#9e8a68');stone(21,48,6,4,'#9e8865');stone(26,49,5,4,'#827b66');
    // Two dark, crossed logs, one recedes into the fire and one leans forward.
    // Each segment includes bark and a bright newly-cut end. The diagonal
    // outlines give continuity all the way from the ember bed to the flame.
    for(let i=0;i<7;i++){let x=8+i*2,y=50-Math.floor(i*.65);r(x,y,3,4,'#3d2b24');r(x,y,3,2,'#80543b');if(i<5)r(x+1,y,2,1,'#b07642')}
    for(let i=0;i<6;i++){let x=14+i*2,y=46+Math.floor(i*.8);r(x,y,3,4,'#3d2d25');r(x,y,3,2,'#795139');r(x+1,y,1,1,'#ad7443')}
    // A bed of live charcoal physically connects to the lowest flame pixels.
    if(lit){
      r(10,49,15,3,'#5a2b20');r(11,49,13,1,'#b74624');r(13,48,9,3,'#ec6d28');r(15,49,5,1,'#ffd272');
      flame(frame);
    }else{
      r(10,49,15,3,'#383632');r(11,49,13,1,'#42433e');r(13,48,9,3,'#343630');r(14,49,2,1,'#66665a');r(20,49,3,1,'#55564e');
    }
    // Front log partially covers the ember bed, so the fire appears to
    // actually burn between the crossed logs, rather than above a pedestal.
    r(8,52,7,2,'#392720');r(9,51,5,2,'#81583e');r(9,51,3,1,'#c79763');r(9,52,2,1,'#ae784c');
    r(12,50,4,2,'#6c3d26');r(13,50,3,1,'#d88b44');
    r(20,50,5,2,'#5b3927');r(21,50,4,1,'#b47842');r(24,51,4,3,'#634832');r(25,51,3,2,'#c28a55');r(26,52,1,1,'#815534');
    if(lit){r(15,51,3,1,'#fa963e');r(18,51,3,1,'#da6228');r(17,50,2,1,'#ffc962')}else{r(15,51,3,1,'#494a43');r(18,51,3,1,'#383a35');r(17,50,2,1,'#63645a')}
    // Low stones complete the perimeter, with light reflected from the fire.
    stone(3,51,6,4,'#9b896d');stone(8,54,7,4,'#b09a75');stone(15,55,6,3,'#bca17a');stone(21,54,6,4,'#a08b70');stone(27,51,5,4,'#847c65');
    r(0,56,2,1,'#454238');r(31,56,2,1,'#4c4435');r(11,59,2,1,'#66513b');r(24,58,1,1,'#715539');
    // Small square sparks soar high. Never stretch or blur the pixel sprite.
    const count=lit?(heat===2?14:heat===1?11:8):0;
    for(let i=0;i<count;i++){
      const t=((phase*.9+i*7.13)%44)/44, y=Math.round(42-t*40);
      const x=Math.round(17+Math.sin(i*5.23+t*6.4)*(2+t*8)+((i%3)-1)*2);
      const hue=t>.76?'#b85a30':t>.42?'#f28b39':'#ffd47a';
      ctx.globalAlpha=(1-t*.72)*(.75+.24*Math.sin(phase*.67+i*3)**2);
      r(x,y,1,1,hue);if(t<.19&&i%3===1)r(x,y+1,1,1,'#ec822e');
      ctx.globalAlpha=1;
    }
    ctx.setTransform(1,0,0,1,0,0);
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,timer=null,step=0;
  const sequence=[0,1,2,1,0,2];
  function tick(){timer=null;draw(sequence[Math.floor(step/2)%sequence.length],step++);if(lit&&visible&&!document.hidden&&!reduce.matches)timer=setTimeout(tick,heat===2?65:heat===1?85:115)}
  function sync(){
    if(lit&&visible&&!document.hidden&&!reduce.matches){if(timer===null)timer=setTimeout(tick,heat===2?65:heat===1?85:115)}
    else{if(timer!==null)clearTimeout(timer);timer=null;draw(0)}
  }
  function setHeat(){
    const next=lit?(near?2:over||project.classList.contains('is-revealed')?1:0):0;
    if(heat===next)return;
    heat=next;holder.classList.toggle('is-warm',heat>0);holder.classList.toggle('is-hot',heat===2);
    if(timer!==null){clearTimeout(timer);timer=null}draw(sequence[Math.floor(step/2)%sequence.length],step);sync()
  }
  document.addEventListener('oddhours:art-power',e=>{
    const next=!!e.detail?.on;
    if(next===lit)return;
    lit=next;
    holder.classList.toggle('is-extinguished',!lit);
    setHeat();draw(sequence[Math.floor(step/2)%sequence.length],step);sync();
  });
  project.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){over=true;setHeat()}});
  project.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const b=holder.getBoundingClientRect(),d=Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2);
    near=d<b.width*1.25;setHeat()
  },{passive:true});
  project.addEventListener('pointerleave',()=>{over=false;near=false;setHeat()});
  new MutationObserver(setHeat).observe(project,{attributes:true,attributeFilter:['class']});
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.1}).observe(canvas);
  else{visible=true;sync()}
  draw(0);document.addEventListener('visibilitychange',sync);reduce.addEventListener?.('change',sync)
})();

// A tiny colony of fireflies below the left project label. Slow paths,
// independent twinkles, and no interaction with the accepted click ripple.
(()=>{
 const c=document.getElementById('projectFireflies');if(!c)return;
 const ctx=c.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let w=0,h=0,visible=false,raf=0,prev=0;
 const insects=Array.from({length:12},(_,i)=>({x:.1+((i*0.6180339)%1)*.8,y:.12+((i*.371)%1)*.76,phase:i*2.39996,speed:.00016+(i%4)*.000065}));
 function draw(now=0){
  ctx.clearRect(0,0,w,h);
  for(const p of insects){
   const x=Math.round(w*p.x+Math.sin(now*p.speed+p.phase)*w*.085),y=Math.round(h*p.y+Math.cos(now*p.speed*.72+p.phase)*h*.12);
   const a=Math.pow((1+Math.sin(now*p.speed*3.3+p.phase))/2,3)*.85+.08;
   if(a<.15)continue;
   const light=document.documentElement.dataset.theme==='light';ctx.fillStyle=light?'#d17d48':'#91e790';ctx.globalAlpha=a*.2;ctx.fillRect(x-2,y-2,5,5);
   ctx.globalAlpha=a*.62;ctx.fillRect(x-1,y-1,3,3);
   ctx.fillStyle=light?'#ffe4ad':'#c4f7ab';ctx.globalAlpha=a;ctx.fillRect(x,y,p.phase%2>1?2:1,1);
  }ctx.globalAlpha=1;
 }
 function tick(now){raf=0;if(!visible||document.hidden||reduce.matches)return;if(now-prev>48){draw(now);prev=now}raf=requestAnimationFrame(tick)}
 function sync(){if(raf)cancelAnimationFrame(raf);raf=0;if(visible&&!document.hidden&&!reduce.matches)raf=requestAnimationFrame(tick);else draw(0)}
 new ResizeObserver(()=>{const r=c.getBoundingClientRect();w=Math.ceil(r.width);h=Math.ceil(r.height);c.width=Math.max(1,w);c.height=Math.max(1,h);draw(0)}).observe(c);
 if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync()}).observe(c);else{visible=true;sync()}
 document.addEventListener('visibilitychange',sync);reduce.addEventListener?.('change',sync);
})();
