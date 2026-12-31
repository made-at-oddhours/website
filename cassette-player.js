// Original pixel cassette art and non-musical transport sounds.
// The track is the existing, user-supplied CAMPANION Soundtrack add-on.
(()=>{
 const deck=document.querySelector('.cassette-player'),button=document.getElementById('cassetteToggle'),audio=document.getElementById('cassetteAudio');
 if(!deck||!button||!audio)return;
 const ctx=document.getElementById('cassetteArt').getContext('2d'),wave=document.getElementById('cassetteWave').getContext('2d');
 const status=document.getElementById('cassetteState'),seek=document.getElementById('cassetteSeek'),time=document.getElementById('cassetteTime'),duration=document.getElementById('cassetteDuration'),icon=button.querySelector('.cassette-play-icon');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');let ac,analyser,source,waveData,raf=0,last=0,angle=0,timer=0,generation=0;
 const tr=text=>window.oddTranslate?.(text)||text;
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 function disk(x,y,r,c){for(let dy=-r;dy<=r;dy++){const dx=Math.floor(Math.sqrt(r*r-dy*dy));rect(x-dx,y+dy,dx*2+1,1,c)}}
 function reel(x,y,a){
  disk(x,y,11,'#221f25');disk(x,y,9,'#bab4a1');disk(x,y,7,'#45464b');
  for(let i=0;i<3;i++){const r=a+i*Math.PI*2/3;for(let k=2;k<7;k++)rect(x+Math.cos(r)*k,y+Math.sin(r)*k,2,2,'#e1d9c5')}
  disk(x,y,2,'#28252b');rect(x,y,1,1,'#eeeecc');
 }
 function art(){
  if(!ctx)return;ctx.clearRect(0,0,100,67);
  const on=deck.dataset.state==='playing',starting=deck.dataset.state==='starting';
  // Outline and dimensional rear chassis, stepped corners, brushed-metal face.
  rect(12,16,82,43,'#23252b');rect(8,21,85,42,'#23252b');rect(5,23,85,40,'#303037');rect(10,12,75,8,'#27252c');rect(87,21,5,36,'#55524f');
  rect(9,21,77,37,'#aaa8a0');rect(9,19,77,4,'#e2ddd2');rect(9,23,77,2,'#706969');
  rect(9,27,74,30,'#c4bcb0');rect(10,55,75,3,'#797574');rect(9,57,76,3,'#413e40');rect(85,24,4,33,'#77716c');
  // Four sprung transport buttons, with a pressed orange play key.
  [0,1,2,3].forEach((i)=>{const x=18+i*14,y=i===1&&(on||starting)?12:7;rect(x,y,10,2,'#23252b');rect(x-1,y+2,12,8,'#23252b');rect(x,y+2,8,7,['#77866e','#d0784b','#aeb1b1','#aaa9a2'][i]);rect(x+1,y+2,3,1,'#f4dfc8');rect(x+8,y+4,2,5,'#5e5857')});
  // Sunset orange tape door and two animated reels.
  rect(13,28,57,26,'#38333a');rect(15,29,53,23,'#c16b4e');rect(16,30,50,2,'#edb18a');rect(16,50,50,2,'#9a4b3b');
  rect(20,34,42,15,'#332c34');rect(22,35,38,13,'#51403d');
  rect(32,40,18,7,'#372e30');rect(34,42,14,2,'#ad917f');
  reel(30,41,angle);reel(52,41,angle*.86);
  rect(17,32,3,1,'#f3d7b1');rect(17,33,2,1,'#f3d7b1');rect(61,50,4,1,'#f3d7b1');
  // Speaker and small illuminated transport meter.
  rect(74,29,8,24,'#38373d');rect(75,30,6,1,'#d4cbbf');
  for(let y=33;y<52;y+=3){rect(76,y,5,1,'#89837d');rect(76,y+1,5,1,'#24232b')}
  rect(11,61,18,2,'#25252b');rect(71,61,16,2,'#25252b');rect(83,16,7,3,'#aaa49c');
  rect(14,24,4,2,on||starting?'#efb66d':'#6f6761');rect(20,24,16,1,'#605c59');rect(12,19,69,1,'#f0e7d9');
 }
 function drawWave(){
  if(!wave)return;
  const w=wave.canvas.width,h=wave.canvas.height,light=document.documentElement.dataset.theme==='light',state=deck.dataset.state;
  wave.clearRect(0,0,w,h);wave.fillStyle=light?'#b9a6a0':'#64635f';wave.fillRect(0,Math.floor(h/2),w,1);
  if(state!=='playing'&&state!=='starting')return;
  let data;
  if(analyser&&state==='playing'){analyser.getByteTimeDomainData(waveData);data=waveData}
  wave.fillStyle=light?'#E84908':'#dfaa7c';
  for(let x=0;x<w;x+=2){
   let v=state==='starting'?Math.random()*2-1:data?(data[Math.floor(x/w*data.length)]-128)/128:0;
   const amp=Math.min(h-2,Math.max(1,Math.round(Math.abs(v)*(state==='starting'?14:58))));
   wave.fillRect(x,Math.floor(h/2-amp/2),1,amp);
  }
 }
 function tick(now){
  raf=0;if(deck.dataset.state!=='starting'&&deck.dataset.state!=='playing')return;
  if(now-last>75){angle+=deck.dataset.state==='starting'?.34:.22;art();drawWave();last=now}
  if(!document.hidden&&!reduce.matches)raf=requestAnimationFrame(tick);
 }
 function setState(next){
  deck.dataset.state=next;
  const active=next==='playing'||next==='starting';
  button.setAttribute('aria-pressed',String(active));
  button.setAttribute('aria-label',active?tr('Pause 2.24 AM'):tr('Play 2.24 AM'));
  button.title=active?tr('Pause 2.24 AM'):tr('Play 2.24 AM');
  icon.textContent=active?'Ⅱ':'▶';
  status.textContent=tr({idle:'Press play',starting:'Starting…',playing:'Playing',paused:'Paused',error:'Unable to play'}[next]);
  cancelAnimationFrame(raf);raf=0;art();drawWave();if(active&&!reduce.matches&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 // A non-musical tape switch transient, followed by a filtered tape hiss.
 function transport(start){
  try{
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   if(!ac){
    ac=new AC();analyser=ac.createAnalyser();analyser.fftSize=1024;waveData=new Uint8Array(analyser.fftSize);
    source=ac.createMediaElementSource(audio);source.connect(analyser);analyser.connect(ac.destination);
   }
   ac.resume().catch(()=>{});
   const t=ac.currentTime,seconds=start?.48:.075,n=Math.floor(ac.sampleRate*seconds);
   const buffer=ac.createBuffer(1,n,ac.sampleRate),d=buffer.getChannelData(0);
   for(let i=0;i<n;i++)d[i]=(Math.random()*2-1);
   const noise=ac.createBufferSource();noise.buffer=buffer;
   const band=ac.createBiquadFilter();band.type='bandpass';band.frequency.value=start?1800:950;band.Q.value=.65;
   const gain=ac.createGain();gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.18,t+.003);gain.gain.exponentialRampToValueAtTime(.018,t+.043);
   if(start){gain.gain.linearRampToValueAtTime(.057,t+.095);gain.gain.setValueAtTime(.043,t+.31);gain.gain.exponentialRampToValueAtTime(.001,t+.47)}
   else gain.gain.exponentialRampToValueAtTime(.001,t+.073);
   noise.connect(band);band.connect(gain);gain.connect(ac.destination);noise.start(t);noise.stop(t+seconds);
   // A compact mechanical clack with no musical pitch.
   const knock=ac.createBufferSource(),knockFilter=ac.createBiquadFilter(),knockGain=ac.createGain();
   const click=ac.createBuffer(1,Math.floor(ac.sampleRate*.06),ac.sampleRate),v=click.getChannelData(0);
   for(let i=0;i<v.length;i++)v[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.008));
   knock.buffer=click;knockFilter.type='lowpass';knockFilter.frequency.value=1000;
   knockGain.gain.value=.31;knock.connect(knockFilter);knockFilter.connect(knockGain);knockGain.connect(ac.destination);knock.start(t);
  }catch{ /* Browser audio remains usable if transport effects aren't available. */ }
 }
 audio.volume=.76;
 function toggle(){
  const current=deck.dataset.state;
  if(current==='starting'||current==='playing'){generation++;clearTimeout(timer);audio.pause();transport(false);setState('paused');return}
  if(audio.ended)audio.currentTime=0;
  const ticket=++generation;transport(true);setState('starting');
  timer=setTimeout(async()=>{
   if(ticket!==generation)return;
   try{await audio.play();if(ticket!==generation){audio.pause();return}setState('playing')}catch{if(ticket===generation)setState('error')}
  },400);
 }
 const fmt=n=>Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'–:–';
 function update(){time.textContent=fmt(audio.currentTime);duration.textContent=fmt(audio.duration);seek.disabled=!Number.isFinite(audio.duration);if(!seek.disabled){seek.max=audio.duration;seek.value=audio.currentTime}}
 button.addEventListener('click',toggle);
 seek.addEventListener('input',()=>{if(Number.isFinite(audio.duration))audio.currentTime=Number(seek.value);update()});
 audio.addEventListener('loadedmetadata',update);audio.addEventListener('durationchange',update);audio.addEventListener('timeupdate',update);
 audio.addEventListener('ended',()=>{setState('idle');update()});
 audio.addEventListener('error',()=>{generation++;clearTimeout(timer);setState('error')});
 document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);raf=0;if(!document.hidden&&['starting','playing'].includes(deck.dataset.state)&&!reduce.matches)raf=requestAnimationFrame(tick)});
 reduce.addEventListener?.('change',()=>{cancelAnimationFrame(raf);raf=0;art();drawWave();if(!reduce.matches&&['starting','playing'].includes(deck.dataset.state)&&!document.hidden)raf=requestAnimationFrame(tick)});
 setState('idle');update();
})();
