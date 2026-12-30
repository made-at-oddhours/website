(()=> {
 'use strict';
 const terminal=document.getElementById('studioTerminal');if(!terminal)return;
 const code=document.getElementById('terminalCode'),editor=document.getElementById('terminalEditor'),output=document.getElementById('terminalOutput'),result=document.getElementById('terminalResult'),floor=document.getElementById('terminalFloor'),run=document.getElementById('terminalRun'),label=document.getElementById('runLabel');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),th=document.documentElement.lang==='th';
 const lead=th?'สิ่งดี ๆ อาจเกิดขึ้น ':'Good things can happen ',ending=th?'ระหว่างงม':'while figuring things out';
 const thought=lead+ending,words=th?'อย่า จำกัด ตัวเอง ไว้ ใน กรอบ จง ใช้ เวลา เพื่อ ทำ ใน สิ่ง ที่ อยาก ทำ'.split(' '):'Don’t limit yourself Use your time to do what you want to do'.split(' ');
 const prefix='const thought = "',draft=th?'ต้องรู้คำตอบก่อน':'Know the answer first';
 const source=prefix+thought+'";\nconst limits = "'+words.join(' ')+'".split(" ");\nconsole.log(thought);\nlimits.forEach(word => drop(word));';
 const segment=s=>typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(th?'th':'en',{granularity:'grapheme'}).segment(s)].map(x=>x.segment):Array.from(s);
 let generation=0,started=false,phase='idle',animations=[];
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 let audio=null,lastImpact=0,bootSerial=0,userRun=false,impactHaptic=false;
 const stage=document.getElementById('terminalStage'),glitch=document.getElementById('terminalGlitch');
 function unlock(){if(reduce.matches)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;audio ||= new Audio();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}}
 document.addEventListener('pointerdown',unlock,{capture:true,passive:true});document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')unlock()},{capture:true});
 // A short, original CRT relay / startup sound. No music, no audio download.
 function runSound(){
  if(reduce.matches||document.hidden)return;
  unlock();if(!audio)return;
  const play=()=>{if(audio.state!=='running'||document.hidden)return;
   try{
    const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain(),filter=audio.createBiquadFilter();
    osc.type='triangle';osc.frequency.setValueAtTime(116,t);osc.frequency.exponentialRampToValueAtTime(84,t+.19);
    filter.type='lowpass';filter.frequency.setValueAtTime(420,t);filter.frequency.exponentialRampToValueAtTime(205,t+.22);filter.Q.value=.35;
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.032,t+.023);gain.gain.exponentialRampToValueAtTime(.0001,t+.23);
    osc.connect(filter);filter.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.24);
    const buffer=audio.createBuffer(1,Math.round(audio.sampleRate*.12),audio.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,2);
    const relay=audio.createBufferSource(),low=audio.createBiquadFilter(),volume=audio.createGain();
    relay.buffer=buffer;low.type='lowpass';low.frequency.value=510;volume.gain.value=.026;
    relay.connect(low);low.connect(volume);volume.connect(audio.destination);relay.start(t);
   }catch{}
  };
  if(audio.state==='running')play();else audio.resume().then(play).catch(()=>{});
 }
 // Momentary, self-contained data corruption on the small screen. No flashing
 // full-screen field; it dissolves back into the output in under 300 ms.
 function tapHaptic(ms){
  if(!reduce.matches&&!document.hidden&&matchMedia('(pointer:coarse)').matches&&typeof navigator.vibrate==='function'){
   try{navigator.vibrate(ms)}catch{}
  }
 }
 function bootGlitch(gen){
  if(reduce.matches||!glitch||!stage)return Promise.resolve();
  const ctx=glitch.getContext('2d');if(!ctx)return Promise.resolve();
  if(userRun){
   userRun=false;
   impactHaptic=true;tapHaptic(45);
  }
  const serial=++bootSerial,w=Math.max(1,Math.round(stage.clientWidth)),h=Math.max(1,Math.round(stage.clientHeight));
  glitch.width=w;glitch.height=h;glitch.hidden=false;stage.classList.add('is-booting');
  const start=performance.now(),glyphs='01░▒▓+/:[]<>#=._';
  return new Promise(resolve=>{
   const draw=now=>{
    if(gen!==generation||serial!==bootSerial){resolve();return}
    const p=Math.min(1,(now-start)/290),fade=Math.sin(Math.PI*p),step=Math.floor(p*8);
    ctx.clearRect(0,0,w,h);ctx.font='9px ui-monospace,Consolas,monospace';ctx.textBaseline='top';
    const light=document.documentElement.dataset.theme==='light';
    const rand=(x,y)=>{let a=Math.imul(x+29,374761393)^Math.imul(y+47,668265263)^Math.imul(step+3,2246822519);a=Math.imul(a^(a>>>13),1274126177);return((a^(a>>>16))>>>0)/4294967296};
    for(let y=5;y<h-4;y+=10){
     const band=rand(1,y);if(band>.72)continue;
     for(let x=7;x<w-6;x+=6){
      const n=rand(x,y);if(n>.45+fade*.25)continue;
      ctx.fillStyle=light?(n<.085?'#65775c':n<.16?'#9b441c':'#383d33'):(n<.085?'#9bb2a5':n<.16?'#98a9d3':'#d2d7d0');
      ctx.globalAlpha=fade*(n<.085?.52:.16+band*.28);
      if(n<.045)ctx.fillRect(x,y+2,Math.min(12,w-x-5),6);
      else ctx.fillText(glyphs[Math.floor(rand(y,x)*glyphs.length)],x+(band>.58?5:0),y);
     }
    }
    ctx.globalAlpha=1;
    if(p<1)requestAnimationFrame(draw);else{glitch.hidden=true;stage.classList.remove('is-booting');resolve()}
   };
   requestAnimationFrame(draw);
  });
 }
 function impactSound(index){if(reduce.matches||!audio||audio.state!=='running'||document.hidden||performance.now()-lastImpact<90)return;lastImpact=performance.now();
  try{const t=audio.currentTime,osc=audio.createOscillator(),amp=audio.createGain(),filter=audio.createBiquadFilter();
   osc.type='sine';osc.frequency.setValueAtTime(176+(index%3)*12,t);osc.frequency.exponentialRampToValueAtTime(74,t+.13);
   filter.type='lowpass';filter.frequency.value=390;filter.Q.value=.38;
   amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(index%4===0?.043:.023,t+.017);amp.gain.exponentialRampToValueAtTime(.0001,t+.14);
   osc.connect(filter);filter.connect(amp);amp.connect(audio.destination);osc.start(t);osc.stop(t+.16);
  }catch{}
 }
 function render(s){
   // The editor renders the literal JavaScript source, retaining stable line widths.
   code.replaceChildren();
   const re=/("(?:[^"\\]|\\.)*"?|\b(?:const|console|log|forEach|split|drop)\b)/g;
   let end=0;for(const match of s.matchAll(re)){code.append(document.createTextNode(s.slice(end,match.index)));const span=document.createElement('span');span.className=match[0][0]==='"'?'syntax-string':'syntax-keyword';span.textContent=match[0];code.append(span);end=match.index+match[0].length}code.append(document.createTextNode(s.slice(end)));
 }
 function reset(){
   animations.forEach(a=>a.cancel());animations=[];impactHaptic=false;bootSerial++;if(glitch)glitch.hidden=true;stage?.classList.remove('is-booting');terminal.classList.remove('terminal-running');floor.replaceChildren();result.replaceChildren();editor.hidden=false;output.hidden=true;phase='typing';label.textContent=window.oddTranslate('Run');run.setAttribute('aria-label',th?'รันโค้ด':'Run code');render('');
 }
 function drop(word,index){
   const el=document.createElement('span');el.className='fall-word';el.textContent=word;floor.append(el);
   const w=el.offsetWidth,h=el.offsetHeight,fw=floor.clientWidth,fh=floor.clientHeight;
   // Loose words collect in a stepped heap. Each line is measured to keep
   // Thai graphemes intact and ensure all sixteen words stay inside the stage.
   const pileWidth=Math.min(fw-10,Math.max(275,fw*.78)),placed=[...floor.children].slice(0,-1);
   let x=10,y=fh-h-9,row=0;
   if(placed.length){const prev=placed.at(-1);row=Number(prev.dataset.row)||0;x=Number(prev.dataset.x)+prev.offsetWidth+4;y=Number(prev.dataset.y);
    if(x+w+9>pileWidth){row++;x=[10,25,14,31,8][row%5];y=fh-(row+1)*(h+3)-9}
   }
   if(y<4)y=4;
   el.dataset.x=x;el.dataset.y=y;el.dataset.row=row;el.style.left=x+'px';el.style.top=(y-(index%3===1?4:0))+'px';
   const tilt=[-7,5,-3,7,-5,4,2,-6,3,5,-7,3][index%12],startX=Math.max(-x,Math.min(fw-x-w,(index%2?44:-35)));
   if(!reduce.matches){
    const motion=el.animate([{transform:'translate('+startX+'px,'+(-y-h-22)+'px) rotate('+(tilt*3)+'deg)',opacity:0},{transform:'translate(0,1px) rotate('+tilt+'deg)',opacity:1,offset:.78},{transform:'translate(0,-7px) rotate('+(-tilt*.4)+'deg)',offset:.90},{transform:'translate(0,0) rotate('+tilt+'deg)',opacity:1}],{duration:615+(index%4)*34,easing:'cubic-bezier(.35,.06,.68,1)',fill:'forwards'});
    animations.push(motion);const impact=615+(index%4)*34;setTimeout(()=>{if(el.isConnected){el.classList.add('frame-broken');if(index===0&&impactHaptic){impactHaptic=false;tapHaptic(65)}impactSound(index)}},impact*.79);
   }else{el.style.transform='rotate('+tilt+'deg)';el.classList.add('frame-broken')}

 }
 async function execute(gen){
   if(gen!==generation)return;
   phase='running';await bootGlitch(gen);if(gen!==generation)return;terminal.classList.add('terminal-running');editor.hidden=true;output.hidden=false;
   const console={log(value){result.replaceChildren(document.createTextNode(value.slice(0,-ending.length)));const under=document.createElement('span');under.className='terminal-underline';under.textContent=value.slice(-ending.length);result.append(under)}};
   const limits=words.join(' ').split(' '),queue=[];console.log(thought);limits.forEach(word=>queue.push(word));
   label.textContent=window.oddTranslate('Replay');run.setAttribute('aria-label',th?'เล่นอีกครั้ง':'Replay animation');
   // The displayed program is executed by these same operations: logging
   // the thought, then passing each token of limits to drop().
   if(!reduce.matches)await sleep(650);
   for(let i=0;i<queue.length&&gen===generation;i++){drop(queue[i],i);if(!reduce.matches)await sleep(143)}
   if(gen===generation)phase='done';
 }
 async function typeSequence(){
   const gen=++generation;terminal.classList.remove('terminal-enter');reset();
   if(reduce.matches){render(source);execute(gen);return}
   let current='';const type=async(str,delay=21)=>{for(const char of segment(str)){if(gen!==generation)return false;current+=char;render(current);await sleep(delay+(char==='\n'?75:0))}return true};
   if(!await type(prefix,24)||!await type(draft,28))return;
   await sleep(340);
   for(const _ of segment(draft)){if(gen!==generation)return;const chars=segment(current);chars.pop();current=chars.join('');render(current);await sleep(26)}
   if(!await type(source.slice(prefix.length),15))return;
   await sleep(270);if(gen!==generation)return;terminal.classList.add('terminal-enter');await sleep(170);terminal.classList.remove('terminal-enter');execute(gen);
 }
 run.addEventListener('click',()=>{userRun=true;runSound();if(phase==='typing'){const gen=++generation;render(source);execute(gen)}else typeSequence()});
 const start=()=>{if(!started){started=true;typeSequence()}};
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){observer.disconnect();start()}},{threshold:.38});observer.observe(terminal)}else start();
 reduce.addEventListener?.('change',()=>{if(started)typeSequence()});
})();
