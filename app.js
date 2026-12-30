'use strict';
const root=document.documentElement;
const themeButton=document.getElementById('themeToggle');
const themeText=document.getElementById('themeText');
const themeMeta=document.querySelector('meta[name=theme-color]');
function updateTheme(){const dark=root.dataset.theme==='dark';themeText.textContent=window.oddTranslate(dark?'Light mode':'Dark mode');themeButton.setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' mode');themeMeta.content=dark?'#242424':'#deddd9';for(const [id,description] of [['nightArt','Pixel studio desk with a glowing computer, coffee and '+(dark?'the moon outside the window':'a warm sunset sky outside the window')],['entryDesk','Pixel studio computer with '+(dark?'a night sky':'a warm sunset sky')+' outside']])document.getElementById(id)?.setAttribute('aria-label',description);drawArt()}
themeButton.addEventListener('click',()=>{
  const applyTheme=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('odd-hours-theme',root.dataset.theme)}catch(e){}updateTheme()};
  if(typeof window.oddHoursTransition==='function')window.oddHoursTransition(applyTheme,'THEME');else applyTheme()
});
const clockFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function updateClock(){const now=new Date();document.querySelectorAll('[data-clock]').forEach(el=>{el.textContent=clockFormat.format(now);el.dateTime=now.toISOString()})}
updateClock();setInterval(updateClock,1000);

// Original, hand-composed pixel artwork. Draw on a real 128 x 112 grid.
const canvas=document.getElementById('nightArt'),cx=canvas.getContext('2d');
let frame=0,artColor=false,hoverPart="",activePart="",activeUntil=0,artTimer=0;
const reduceArt=matchMedia("(prefers-reduced-motion: reduce)");
const paletteButton=document.getElementById('heroPalette');
function setArtColor(active){
  artColor=!!active;
  paletteButton?.setAttribute('aria-pressed',String(artColor));
  paletteButton?.setAttribute('aria-label',artColor?'Turn off studio lights and campfire':'Turn on studio lights and campfire');
  const status=document.getElementById('artStatus');if(status)status.textContent=artColor?'STUDIO ON':'STUDIO OFF';
  const hint=paletteButton?.querySelector('.art-toggle-hint');if(hint)hint.textContent=artColor?'TURN OFF':'TURN ON';
  drawArt();
  document.dispatchEvent(new CustomEvent('oddhours:art-power',{detail:{on:artColor}}));
}
function getArtPart(e){
  const bounds=canvas.getBoundingClientRect(),x=(e.clientX-bounds.left)/bounds.width*128,y=(e.clientY-bounds.top)/bounds.height*112;
  if(x<0||x>128||y<0||y>112)return '';
  if(x>=62&&x<=79&&y>=67&&y<=89)return 'coffee';
  if(x>=82&&x<=105&&y>=50&&y<=89)return 'plant';
  if(x>=18&&x<=58&&y>=36&&y<=85)return 'screen';
  if(x>=5&&x<=29&&y>=45&&y<=84)return 'lamp';
  if(x>=51&&x<=118&&y>=8&&y<=72)return 'window';
  return '';
}
function currentPart(){return hoverPart||(performance.now()<activeUntil?activePart:'')}
function updateArtSignal(){
  const part=currentPart(),inner=paletteButton?.querySelector('.graphic-inner');
  if(inner){if(part)inner.dataset.signal=part;else delete inner.dataset.signal}
  drawArt();
}
function setArtHover(part){if(part!==hoverPart){hoverPart=part;updateArtSignal()}}
paletteButton?.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')setArtHover(getArtPart(e))},{passive:true});
paletteButton?.addEventListener('pointerleave',()=>setArtHover(''));
paletteButton?.addEventListener('click',e=>{
  const part=e.detail&&!e.target.closest('.frame-star,.art-toggle-hint')?getArtPart(e):'';
  if(part){activePart=part;activeUntil=performance.now()+1800;setArtColor(true);updateArtSignal();clearTimeout(artTimer);artTimer=setTimeout(updateArtSignal,1850)}
  else setArtColor(!artColor);
});
window.oddHoursArtworkColor=setArtColor;
// The entrance may temporarily power its own CRT without waking the actual home.
window.oddHoursPaintEntrance=(target,on)=>drawArt(target,on,'');
function drawArt(target=cx,powered=artColor,part=currentPart()){
  const dark=root.dataset.theme==='dark';
  const p=dark?['#242424','#343433','#454541','#66665d','#929284','#c9c5b5','#f2efe6','#d8c694']:['#deddd9','#c4c4bd','#85877e','#53564f','#40463f','#e3e2dc','#242624','#9a6541'];
  const [bg,shade,edge,mid,mute,light,ink,glow]=p;
  // The palette is restrained by default. Each object has its own local response.
  const hasColor=key=>powered,awake=key=>powered&&part===key;
  const sky=dark?(hasColor('window')?'#213b4d':bg):(hasColor('window')?'#b9a5b5':'#c0c1ba');
  const city=dark?(hasColor('window')?'#3c5260':shade):(hasColor('window')?'#756f79':'#85877e');
  const cityEdge=dark?(hasColor('window')?'#6a8690':edge):(hasColor('window')?'#605c65':'#70736b');
  const star=dark?(hasColor('window')?'#f1d29a':'#a7a89b'):(hasColor('window')?'#dd7141':'#90918a');
  const plant=hasColor('plant')?(dark?'#7da782':'#527f61'):mute;
  const screen=dark?(hasColor('screen')?'#234234':shade):(hasColor('screen')?'#182c40':'#53564f');
  const code=dark?(hasColor('screen')?'#a7dda7':light):(hasColor('screen')?'#c3def0':'#d0d0c8');
  const warm=powered?(dark?'#dfb46e':'#ad7440'):(dark?mid:mute);
  const lamp=awake('lamp')?(dark?'#ffd58a':'#d79143'):warm;
  const coffee=hasColor('coffee')?(dark?'#b98255':'#946848'):ink;

  const rect=(x,y,w,h,c)=>{target.fillStyle=c;target.fillRect(x,y,w,h)};
  const line=(x,y,x2,y2,c)=>{let dx=Math.abs(x2-x),sx=x<x2?1:-1,dy=-Math.abs(y2-y),sy=y<y2?1:-1,err=dx+dy;for(;;){rect(x,y,1,1,c);if(x===x2&&y===y2)break;let e=2*err;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}}};
  target.clearRect(0,0,128,112);
  // The same window looks out onto two different hours of the day.
  rect(51,8,67,63,edge);rect(54,11,61,57,shade);rect(56,13,57,53,sky);
  const sunX=98,sunY=37;
  if(dark){
    for(let y=15;y<64;y+=2)for(let x=57;x<112;x+=2){if((x*13+y*7)%31===0)rect(x,y,1,1,mid)}
    const moonX=94,moonY=29;
    for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){if(x*x+y*y<117&&(x-6)*(x-6)+(y+3)*(y+3)>82)rect(moonX+x,moonY+y,1,1,star)}
    [[66,20],[79,34],[105,17],[62,42],[87,15],[109,46],[73,13]].forEach(([x,y],i)=>{rect(x,y,1,1,(frame+i)%5===0?ink:mid);if(i%3===0||(awake('window')&&(frame+i)%7===0)){rect(x-1,y+1,3,1,star);rect(x,y,1,3,star)}});
  }else if(powered){
    // Sunset: muted pink and peach, contrasted by dark city and a red-orange sun.
    rect(56,13,57,12,'#b9a6b8');
    rect(56,25,57,12,'#cda9b1');
    rect(56,37,57,12,'#dfb2ac');
    rect(56,49,57,17,'#edc3a5');
    for(let y=24;y<50;y+=12)for(let x=57;x<113;x+=2){
      if((x+y)%4===0)rect(x,y,1,1,y<28?'#cda9b1':y<40?'#dfb2ac':'#edc3a5');
    }
    for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++)if(x*x+y*y<=84)rect(sunX+x,sunY+y,1,1,y>5?'#bd5033':star);
    // Sparse flat clouds emphasize the pixel grid without fighting the sun.
    const cloud=(x,y,w)=>{rect(x+2,y,w-4,1,'#e9c7bc');rect(x,y+1,w,2,'#ead2c6');rect(x+4,y+3,w-8,1,'#d1a5ad')};
    cloud(58+(awake('window')?frame%3:0),29,19);cloud(88,52,22);
    if(awake('window')){rect(96,26,4,1,'#e6976c');rect(89,34,1,3,'#e6976c')}
  }else{
    // Daylight standby: a quiet monochrome window, not a coloured sunset.
    rect(56,25,57,15,'#c9c9c1');rect(56,40,57,14,'#d1d1c9');rect(56,54,57,12,'#d6d6cf');
    for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++)if(x*x+y*y<=84)rect(sunX+x,sunY+y,1,1,star);
    rect(60,30,16,1,'#d5d5cc');rect(58,31,20,2,'#dbdbd3');
    rect(89,52,20,2,'#dbdbd3');
  }
  // Distant city silhouette in the window.
  [[57,56,8,10],[67,52,8,14],[77,59,6,7],[84,51,8,15],[96,57,7,9],[104,49,8,17]].forEach(([x,y,w,h],i)=>{rect(x,y,w,h,city);rect(x,y,w,1,cityEdge);if(i%2===0)rect(x+2,y+3,2,2,powered?(dark?warm:'#e7e5ce'):cityEdge)});
  rect(81,13,2,53,edge);rect(54,65,61,3,edge);rect(48,70,73,3,mid);rect(51,73,67,1,shade);
  // Angled studio table.
  rect(7,84,113,5,edge);rect(4,89,120,3,ink);rect(8,92,112,3,shade);rect(12,95,4,13,mid);rect(111,95,4,13,mid);
  // CRT computer, drawn on the pixel grid.
  rect(20,39,36,34,edge);rect(18,43,40,26,mid);rect(22,37,32,2,dark?light:mid);rect(20,39,36,2,dark?light:'#343933');rect(18,43,2,26,dark?light:mid);
  rect(23,43,30,23,ink);rect(25,45,26,19,dark?bg:'#6b6e65');rect(27,47,22,15,screen);
  rect(29,49,17,1,code);rect(29,52,awake('screen')?7+frame%10:9,1,awake('screen')?code:(powered?(dark?mute:'#809bb0'):mute));rect(29,55,awake('screen')?9+(frame*3)%8:14,1,code);rect(29,58,8,1,powered?(dark?mid:'#718aa3'):mid);if(frame%2===0)rect(awake('screen')?36+frame%8:38,59,2,2,awake('screen')?(dark?'#c1ffa9':'#d0edff'):(powered?(dark?warm:'#7ab6ef'):mute));
  rect(23,67,30,5,mid);rect(48,69,2,2,powered?glow:mute);rect(32,73,12,6,mid);rect(27,79,24,3,edge);rect(24,82,30,2,mute);
  // Keyboard, pencil, coffee and plant.
  rect(20,83,35,2,light);rect(17,85,40,2,mid);for(let x=22;x<54;x+=4)rect(x,83,1,1,edge);
  rect(64,77,9,8,light);rect(63,76,11,2,coffee);rect(74,78,3,5,light);rect(75,79,1,3,bg);rect(64,85,9,1,mid);
  for(let i=0;i<3;i++){let drift=awake('coffee')?((frame+i*2)%7):frame%2;let x=66+i*2+(awake('coffee')?Math.floor(drift/3):0),y=72-i*2-drift;rect(x,y,1,2,i===2?edge:mute);if(awake('coffee')&&i===0)rect(x+1,y-1,1,1,light)}
  rect(87,75,11,11,mid);rect(85,75,15,2,mute);rect(89,86,7,1,edge);line(92,76,92,57,mid);line(92,69,85,62,plant);line(92,65,99,56,plant);line(92,60,89,53,plant);
  [[83,61,5,3],[98,55,5,3],[87,51,4,3],[94,62,4,3],[86,66,4,3]].forEach(([x,y,w,h])=>rect(x+(awake('plant')&&frame%5<2?(x<92?-1:1):0),y,w,h,plant));
  // Lamp, subtle light on the desk.
  rect(6,81,11,3,mid);line(11,81,11,56,dark?light:mid);line(11,56,22,47,dark?light:mid);rect(18,46,11,3,mid);rect(19,49,10,2,lamp);rect(21,51,6,1,lamp);if(awake('lamp')){rect(19,52,1,2,lamp);rect(24,53,1,2,lamp);rect(29,52,1,2,lamp);rect(16,82,7,1,warm)}
  // Small graphic details and floor.
  rect(58,86,13,1,mid);rect(102,86,8,1,mid);for(let x=4;x<125;x+=6)if(x%3===1)rect(x,109,3,1,edge);
}
updateTheme();setArtColor(false);
let artLast=0;setInterval(()=>{if(document.hidden||reduceArt.matches)return;const now=performance.now();if(now-artLast>=(currentPart()?110:1150)){artLast=now;frame++;drawArt()}},110);

const shots=[
 ['dashboard','Tonight dashboard','A daily overview, weekly schedule and progress checklist.'],
 ['bosshunt','Boss Hunt','A reference for finding bosses and planning hunts.'],
 ['mypack','My Pack','Keep track of the equipment and drops you are looking for.'],
 ['loothunt','Loot Hunt','Explore loot categories and find useful items.'],
 ['guide','Guide','A reference for controls and gameplay information.'],
 ['elementlab','Element Lab','Explore elemental relationships while planning your build.'],
 ['forge','Forge','A tool for exploring crafting and equipment information.']
];
const gallery=document.getElementById('gallery'),thumbs=document.getElementById('thumbs'),gImg=document.getElementById('galleryImage');
let current=0,opener=null;
const buttons=shots.map(([file,name],i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',name);b.innerHTML='<img src="assets/'+file+'.webp" alt="" loading="lazy">';b.addEventListener('click',()=>showShot(i));thumbs.appendChild(b);return b});
function showShot(i){current=(i+shots.length)%shots.length;const [file,title,desc]=shots[current];gImg.src='assets/'+file+'.webp';gImg.dispatchEvent(new Event('oddhours:shot'));gImg.alt='CAMPANION '+title;document.getElementById('galleryCaption').textContent=window.oddTranslate(title);document.getElementById('galleryDescription').textContent=window.oddTranslate(desc);document.getElementById('galleryCount').textContent=String(current+1).padStart(2,'0')+' / '+String(shots.length).padStart(2,'0');buttons.forEach((b,j)=>{b.classList.toggle('selected',j===current);b.setAttribute('aria-pressed',String(j===current))})}
document.querySelectorAll('[data-open-gallery]').forEach(b=>b.addEventListener('click',()=>{opener=b;showShot(0);gallery.showModal();gallery.dispatchEvent(new Event('oddhours:open'));document.body.style.overflow='hidden';document.getElementById('closeGallery').focus()}));
document.getElementById('closeGallery').addEventListener('click',()=>gallery.close());
document.getElementById('prevShot').addEventListener('click',()=>showShot(current-1));
document.getElementById('nextShot').addEventListener('click',()=>showShot(current+1));
gallery.addEventListener('close',()=>{document.body.style.overflow='';opener?.focus()});
gallery.addEventListener('click',e=>{if(e.target===gallery)gallery.close()});
gallery.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')showShot(current-1);if(e.key==='ArrowRight')showShot(current+1)});
showShot(0);
