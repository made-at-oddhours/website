// Original short, low-volume game-like foley generated locally on demand.
let g213Audio=null,g213Master=null,g213SoundRun=0,g213Noise=null;
let g213SoundEnabled=true;
try{g213SoundEnabled=localStorage.getItem('camp-element-sound')!=='off'}catch{}
function g213SoundLabel(){return g213SoundEnabled?g213T('เสียงเอฟเฟกต์: เปิด','Effect sound: on'):g213T('เสียงเอฟเฟกต์: ปิด','Effect sound: off')}
function g213SoundIcon(){return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/>'+(g213SoundEnabled?'<path d="M16 9c2 1.7 2 4.3 0 6m3-9c4 3.3 4 8.7 0 12"/>':'<path d="m16 9 6 6m0-6-6 6"/>')+'</svg>'}
function g213SoundButton(){return '<button type="button" class="g213-sound" data-g213-sound aria-pressed="'+g213SoundEnabled+'" title="'+esc(g213SoundLabel())+'" aria-label="'+esc(g213SoundLabel())+'">'+g213SoundIcon()+'</button>'}
function g213ToggleSound(b){
 g213SoundEnabled=!g213SoundEnabled;try{localStorage.setItem('camp-element-sound',g213SoundEnabled?'on':'off')}catch{}
 b.innerHTML=g213SoundIcon();b.setAttribute('aria-pressed',String(g213SoundEnabled));b.setAttribute('aria-label',g213SoundLabel());b.title=g213SoundLabel();
 if(!g213SoundEnabled)g213StopSound();
}
function g213StopSound(){
 g213SoundRun++;
 if(g213Master&&g213Audio){const t=g213Audio.currentTime;try{g213Master.gain.cancelScheduledValues(t);g213Master.gain.setTargetAtTime(0,t,.012)}catch{}}
}
if(typeof window!=='undefined'&&typeof document!=='undefined'){window.addEventListener('blur',g213StopSound);document.addEventListener('visibilitychange',()=>{if(document.hidden)g213StopSound()});}
async function g213PlaySound(fx){
 if(!g213SoundEnabled||typeof window==='undefined'||typeof document==='undefined'||document.hidden||!document.hasFocus())return;
 try{
  g213StopSound();const run=g213SoundRun;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!g213Audio)g213Audio=new AC();const ctx=g213Audio;
  if(ctx.state==='suspended')await ctx.resume();
  if(run!==g213SoundRun||!g213SoundEnabled||document.hidden||!document.hasFocus())return;
  const t=ctx.currentTime,master=ctx.createGain();master.gain.value=.20;master.connect(ctx.destination);g213Master=master;
  // Enveloped filtered noise and small tonal accents, not a continuous loop.
  if(!g213Noise){g213Noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.62),ctx.sampleRate);const a=g213Noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}
  const tone=(start,duration,from,to,amp,type='sine')=>{let o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(from,t+start);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+start+duration);g.gain.setValueAtTime(.0001,t+start);g.gain.linearRampToValueAtTime(amp,t+start+.012);g.gain.exponentialRampToValueAtTime(.0001,t+start+duration);o.connect(g);g.connect(master);o.start(t+start);o.stop(t+start+duration+.015);o.onended=()=>{o.disconnect();g.disconnect()};};
  const noise=(start,duration,freq,end,amp,type='bandpass')=>{let n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=g213Noise;f.type=type;f.frequency.setValueAtTime(freq,t+start);f.frequency.exponentialRampToValueAtTime(end,t+start+duration);f.Q.value=.85;g.gain.setValueAtTime(.0001,t+start);g.gain.linearRampToValueAtTime(amp,t+start+.009);g.gain.exponentialRampToValueAtTime(.0001,t+start+duration);n.connect(f);f.connect(g);g.connect(master);n.start(t+start,0,duration);n.onended=()=>{n.disconnect();f.disconnect();g.disconnect()};};
  switch(fx){
   case 'overload':tone(0,.24,190,56,.37,'triangle');noise(0,.28,2100,410,.55);tone(.035,.15,710,126,.16,'triangle');break;
   case 'ice':noise(0,.23,3800,1350,.30);tone(0,.22,1250,880,.19);tone(.08,.24,1680,1200,.15);break;
   case 'current':for(let j=0;j<3;j++){noise(j*.07,.10,2700,960,.26);tone(j*.07,.075,810-j*90,350,.13,'triangle')}break;
   case 'steam':noise(0,.44,2800,740,.38);tone(0,.18,245,115,.15,'triangle');break;
   case 'mist':noise(0,.42,1400,400,.38);tone(.065,.26,570,210,.14);break;
   case 'poison':noise(0,.22,610,240,.4);tone(.015,.19,290,84,.22,'triangle');tone(.12,.15,410,175,.13);break;
   case 'wildfire':noise(0,.40,950,290,.48);noise(.10,.25,2400,440,.22);tone(0,.2,185,77,.16,'triangle');break;
   case 'holy':tone(0,.4,523,494,.24);tone(.028,.43,784,740,.16);tone(.10,.35,1046,988,.12);break;
   case 'blocked':tone(0,.11,196,150,.13);break;
   default:noise(0,.085,640,380,.33);tone(0,.085,175,95,.20,'triangle');
  }
  // All sources finish within half a second; disconnect the old output.
  setTimeout(()=>{try{master.disconnect()}catch{}if(g213Master===master)g213Master=null},720);
 }catch{/* The lab works even if audio is unavailable. */}
}
