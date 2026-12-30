// CAMPANION Guide: local interaction only, no game input or automation.
const g150T=(th,en)=>state.lang==='en'?en:th;
const g150Keys={
  W:['move','เดินขึ้น','Move up'],A:['move','เดินซ้าย','Move left'],S:['move','เดินลง','Move down'],D:['move','เดินขวา','Move right'],
  ML:['fight','โจมตี','Attack'],MR:['move','เดินไปยังจุดที่คลิก','Move to clicked point'],
  Shift:['move','แดช (พุ่ง)','Dash'],Space:['fight','โจมตี','Attack'], // Confirmed in-game by user.
  Q:['fight','ใช้สกิล','Use skill'],E:['fight','ใช้สกิล','Use skill'],R:['fight','ใช้สกิล','Use skill'],F:['fight','ใช้สกิล','Use skill'],
  G:['fight','สลับอาวุธ','Switch weapon'],'1':['fight','ยาแดง','Red potion'],'2':['fight','ยาฟ้า','Blue potion'],
  I:['menu','กระเป๋า','Inventory'],B:['menu','ร้านลุงโกโก้','Koko’s shop'],C:['menu','สถานะ','Character stats'],K:['menu','หน้าสกิล','Skills'],
  J:['menu','สมุดนักเดินทาง','Adventure journal'],M:['menu','แผนที่','Map'],P:['menu','ปาร์ตี้','Party'],O:['menu','กิลด์','Guild'],
  N:['menu','ตารางอันดับ','Leaderboard'],H:['menu','อาชีพเสริม','Life skills'],Y:['menu','งานฝีมือ','Crafting'],V:['menu','ตั้งร้าน','Open shop'],
  Z:['fight','ออโต้ฟาร์ม','Auto farm'],X:['move','นั่งพัก','Rest'],Enter:['menu','แชท','Chat'],Esc:['menu','เมนู','Menu']
};
const g150Prior={
  '7':['ปรากฏในคู่มือเดิม แต่ยังไม่ยืนยันฟังก์ชันจากหน้าควบคุมล่าสุด','Listed in older guide; function not yet verified in latest menu'],
  '8':['ปรากฏในคู่มือเดิม แต่ยังไม่ยืนยันฟังก์ชันจากหน้าควบคุมล่าสุด','Listed in older guide; function not yet verified in latest menu']
};
const g150Groups={move:['ควบคุม','Movement'],fight:['ต่อสู้','Combat'],menu:['เมนู','Menu']};
const g150Rows=[
  [['Esc',6],['1',4],['2',4],['3',4],['4',4],['5',4],['6',4],['7',4],['8',4],['9',4],['0',4],['-',4],['=',4],['Backspace',6,'⌫']],
  [['Tab',6],['Q',4],['W',4],['E',4],['R',4],['T',4],['Y',4],['U',4],['I',4],['O',4],['P',4],['[',4],[']',4],['\\',6]],
  [['Caps',7],['A',4],['S',4],['D',4],['F',4],['G',4],['H',4],['J',4],['K',4],['L',4],[';',4],["'",4],['Enter',9]],
  [['Shift',9],['Z',4],['X',4],['C',4],['V',4],['B',4],['N',4],['M',4],[',',4],['.',4],['/',4],['Shift',11]],
  [['Ctrl',5],['Win',5],['Alt',5],['Space',25],['Alt',5],['Win',5],['Menu',5],['Ctrl',5]]
];
// Browser trade-offs — vendor documentation + anecdotal web-game reports, not a Night Camp benchmark.
// Opera GX: https://www.opera.com/gx/features/gx-control
// Firefox: https://support.mozilla.org/en-US/kb/websites-look-wrong-or-appear-differently
// Brave: https://support.brave.app/hc/en-us/articles/360023646212-How-do-I-configure-global-and-site-specific-Shields-settings
// Chrome: https://support.google.com/chrome/answer/12929150 and https://support.google.com/chrome/answer/1385029
// Edge: https://support.microsoft.com/en-us/edge/learn-about-performance-features-in-microsoft-edge
// Community examples (not representative or controlled): https://www.reddit.com/r/Openfront/comments/1pos5t4/
// https://www.reddit.com/r/TotalBattle/comments/1ktpphc/ and https://www.reddit.com/r/FlyffUniverse/comments/1twvcdw/
// https://z.wikiwiki.jp/kancolle_wiki/topic/20/32836 and https://mubouan.hatenablog.com/entry/2018/08/18/101725
const g150Browsers=[
  {name:'Opera GX',icon:'opera',pick:true,url:'https://www.opera.com/gx',desc:['ปรับแต่งได้ตามเครื่อง','Fine-tune resource use'],pro:['กำหนดการใช้ RAM, CPU และอินเทอร์เน็ตได้เอง','Set your own RAM, CPU and bandwidth limits'],con:['จำกัดต่ำเกินไปอาจทำให้เกมกระตุก ไม่ได้เพิ่ม FPS อัตโนมัติ','Limits set too low can cause stutters; no automatic FPS boost']},
  {name:'Firefox',icon:'firefox',pick:true,url:'https://www.mozilla.org/firefox/new/',desc:['ทางเลือกนอก Chromium','An alternative to Chromium'],pro:['ใช้เอนจินต่างจาก Chrome น่าลองเมื่อเกมมีปัญหาบน Chromium','Uses a different engine; worth trying if a game struggles on Chromium'],con:['บางเกมอาจกระตุกหรือมีปัญหาเฉพาะบน Firefox','Some web games may stutter or have Firefox-specific compatibility issues']},
  {name:'Brave',icon:'brave',pick:true,url:'https://brave.com/download/',desc:['ลดโฆษณาและตัวติดตาม','Blocks ads and trackers'],pro:['บล็อกโฆษณาและตัวติดตามในตัว ไม่ต้องลงส่วนเสริม','Built-in ad and tracker blocking without an extra extension'],con:['ระบบบล็อกอาจทำให้บางเว็บล็อกอินหรือใช้ฟังก์ชันบางอย่างไม่ได้','Blocking may interfere with sign-in or some website features']},
  {name:'Google Chrome',icon:'chrome',url:'https://www.google.com/chrome/',desc:['รองรับเว็บเกมหลากหลาย','Widely supported for web games'],pro:['หลายเกมรองรับ ใช้ง่าย และมีโหมดประหยัด RAM','Many games support it; easy to use, with Memory Saver'],con:['เปิดหลายแท็บหรือส่วนเสริมพร้อมกันอาจใช้ RAM มากขึ้น','Many open tabs or extensions may increase RAM use']},
  {name:'Microsoft Edge',icon:'edge',url:'https://www.microsoft.com/edge/download',desc:['จัดการแท็บและพลังงาน','Tab and power management'],pro:['พักแท็บที่ไม่ได้ใช้ ช่วยลดการใช้ RAM และพลังงาน','Sleeping tabs can reduce memory and power use'],con:['โหมดประหยัดพลังงานอาจทำให้เกมเว็บกระตุก','Energy saver may make browser games less smooth']}
];
const g150Settings=[
  [['คุณภาพภาพ','Graphics quality'],['สูง','High'],['สูง','High'],['สูง','High']],
  [['ความคมของภาพ','Render resolution'],['100%','100%'],['100%','100%'],['100%','100%']],
  [['จำกัดเฟรม','Frame limit'],['ไม่จำกัด','Uncapped'],['60 FPS','60 FPS'],['60 FPS','60 FPS']],
  [['ผู้เล่นอื่นบนจอ','Other players'],['ต่ำ','Low'],['ต่ำ','Low'],['ต่ำ','Low']],
  [['โหมดวาดจอ','Rendering mode'],['อัตโนมัติ','Auto'],['อัตโนมัติ','Auto'],['อัตโนมัติ','Auto']],
  [['เอฟเฟกต์หมวก','Hat effects'],['ของเรา','Own'],['ของเรา','Own'],['ปิด','Off']],
  [['ตัวเลขดาเมจ','Damage numbers'],['ของเรา','Own'],['ของเรา','Own'],['ปิด','Off']],
  [['แสงสกิล','Skill light'],['เปิด','On'],['ปิด','Off'],['ปิด','Off']],
  [['สไตล์เลขดาเมจ','Damage number style'],['รวมยอด','Combined'],['รวมยอด','Combined'],['รวมยอด','Combined']],
  [['แสงของดรอป','Drop glow'],['เฉพาะของดี','Good loot only'],['เฉพาะของดี','Good loot only'],['เฉพาะของดี','Good loot only']],
  [['เส้นช่วยในตี้','Party indicators'],['ปกติ','Normal'],['ปกติ','Normal'],['ปิด','Off']],
  [['เอฟเฟกต์ผู้เล่นอื่น','Other player effects'],['ปิด','Off'],['ปิด','Off'],['ปิด','Off']],
  [['ระยะเวลาค้างร่างมอนบนจอ','Monster body linger time'],['สั้นสุด','Shortest'],['สั้นสุด','Shortest'],['สั้นสุด','Shortest']],
  [['หลอดเลือดมอน','Monster HP bars'],['เฉพาะเป้า','Target only'],['เฉพาะเป้า','Target only'],['เฉพาะเป้า','Target only']],
  [['สัตว์เลี้ยงผู้เล่นอื่น','Other pets'],['ปิด','Off'],['ปิด','Off'],['ปิด','Off']],
  [['เอฟเฟกต์ทั้งหมด','All effects'],['แสดง','Show'],['ปิด','Off'],['ปิด','Off']],
  [['เอฟเฟกต์บรรยากาศ','Ambient effects'],['ปิด','Off'],['ปิด','Off'],['ปิด','Off']]
];
let g150Mode='',g150Selected='',g150SelectedId='',g150Preset=0,g150Afk=0,g150HotkeysOpen=true;
const g150Open=new Set();
// Input is scoped to the focused board inside CAMPANION; positions work in TH/EN.
const g150PhysicalRows=[
 ['Escape','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal','Backspace'],
 ['Tab','KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP','BracketLeft','BracketRight','Backslash'],
 ['CapsLock','KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','Semicolon','Quote','Enter'],
 ['ShiftLeft','KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM','Comma','Period','Slash','ShiftRight'],
 ['ControlLeft','MetaLeft','AltLeft','Space','AltRight','MetaRight','ContextMenu','ControlRight']
];
const g150PhysicalMap=new Map(g150PhysicalRows.flatMap((row,i)=>row.map((code,j)=>[code,{id:`r${i}c${j}`,key:g150Rows[i][j][0]}])));
const g150Held=new Set();
function g150Board(){return main.querySelector('.g150-hotkeys[open] .g150-board')}
function g150FocusBoard(){g150Board()?.focus?.({preventScroll:true})}
function g150ClearHeld(){
 if(!g150Held.size)return;
 g150Held.clear();
 main.querySelector('.g150-board')?.querySelectorAll('.is-held').forEach(b=>b.classList.remove('is-held'));
}
function g150PhysicalDown(e){
 const board=g150Board();
 if(!board||e.target!==board||e.isComposing||e.defaultPrevented||document.hidden)return;
 // Never consume Tab navigation or browser/OS shortcut chords.
 if(e.code==='Tab'||e.ctrlKey||e.metaKey||e.altKey)return;
 const key=g150PhysicalMap.get(e.code);if(!key)return;
 e.preventDefault();
 if(e.repeat||g150Held.has(key.id))return;
 g150Held.add(key.id);g150Selected=key.key;g150SelectedId=key.id;
 g150PaintKeys();g150PlayKeySound(key.key);
}
function g150PhysicalUp(e){
 const key=g150PhysicalMap.get(e.code);if(!key||!g150Held.delete(key.id))return;
 main.querySelector('.g150-board')?.querySelector(`[data-g150-id="${key.id}"]`)?.classList.remove('is-held');
}

// Short keyboard recording samples for the private ASMR audio trial. Only the virtual key tester can play them.
const g150KeyAudio=new Map();
let g150KeyAudioIndex=0;
function g150KeySoundOn(){
 try{return localStorage.getItem('camp-guide-key-sound')!=='off'}catch{return true}
}
function g150KeySoundGlyph(on){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+(on?'<path d="M15 9a4 4 0 0 1 0 6m3-8a7 7 0 0 1 0 10"/>':'<path d="m15 9 6 6m0-6-6 6"/>')+'</svg>';
}
function g150KeySoundLabel(on){
 return on?g150T('เสียงคีย์บอร์ด เปิด','Key sound on'):g150T('เสียงคีย์บอร์ด ปิด','Key sound off');
}
function g150PaintSound(button){
 if(!button)return;
 const on=g150KeySoundOn();
 button.setAttribute('aria-pressed',String(on));
 button.setAttribute('aria-label',g150KeySoundLabel(on));
 button.setAttribute('title',g150KeySoundLabel(on));
 button.innerHTML=g150KeySoundGlyph(on);
}
function g150StopKeyAudio(){
 for(const voices of g150KeyAudio.values())for(const voice of voices){try{voice.pause();voice.currentTime=0}catch{}}
}
function g150ToggleKeySound(button){
 try{localStorage.setItem('camp-guide-key-sound',g150KeySoundOn()?'off':'on')}catch{}
 if(!g150KeySoundOn())g150StopKeyAudio();
 g150PaintSound(button);
}
function g150PlayKeySound(key){
 if(!g150KeySoundOn()||typeof Audio==='undefined'||(typeof document!=='undefined'&&document.hidden))return;
 // No sound for mouse controls; a softer, lower-toned sample for the space bar.
 if(key==='ML'||key==='MR')return;
 const tone=key==='Space'?'space':String(g150KeyAudioIndex++%3+1);
 try{
  let voices=g150KeyAudio.get(tone);
  if(!voices){voices=[];g150KeyAudio.set(tone,voices)}
  let voice=voices.find(a=>a.paused||a.ended);
  if(!voice&&voices.length<2){
   voice=new Audio('sounds/key-thock-'+tone+'.wav');
   voice.preload='auto';voice.volume=.65;voices.push(voice);
  }
  if(!voice)voice=voices[0];
  voice.currentTime=0;
  const playing=voice.play();if(playing?.catch)playing.catch(()=>{});
 }catch{}
}

const g150Text=pair=>g150T(...pair);
const g150Icon=(name)=>({download:'<svg aria-hidden="true" class="g150-download-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>',paw:'<img class="g150-paw" src="browser-icons/camper-pick.png" alt="" aria-hidden="true" width="19" height="19" decoding="async">'}[name]||'');
function g150Key(key,units,label,id){
 const r=g150Keys[key],group=r?.[0]||'none',desc=r?g150T(r[1],r[2]):g150T('ยังไม่ยืนยัน','Not verified');
 return `<button type="button" class="g150-key ${group==='none'?'unmapped':''} ${(label||key).length>3?'wide':''}" data-g150-key="${esc(key)}" data-g150-id="${id}" data-g150-group="${group}" style="grid-column:span ${units}" aria-label="${esc((label||key)+' · '+desc)}" aria-pressed="false">${esc(label||key)}</button>`;
}
function g150Mouse(key,side,label){
 const r=g150Keys[key];
 return `<button type="button" class="g150-mouse-key" data-g150-key="${key}" data-g150-id="${key}" data-g150-group="${r[0]}" aria-label="${esc(g150T(r[1],r[2]))}" aria-pressed="false"><svg class="g150-mouse ${side}" aria-hidden="true" width="14" height="18" viewBox="0 0 14 18" fill="none"><path class="g150-mouse-fill" d="${side==='left'?'M7 1.25C4.1 1.25 1.75 3.6 1.75 6.5V8.25H7Z':'M7 1.25C9.9 1.25 12.25 3.6 12.25 6.5V8.25H7Z'}" fill="currentColor"/><rect x="1.75" y="1.25" width="10.5" height="15.5" rx="5.25" stroke="currentColor" stroke-width="1.35"/><path d="M2 8.25H12M7 1.5V8.25" stroke="currentColor" stroke-width="1.15" stroke-linecap="round"/></svg><span>${esc(g150Text(label))}</span></button>`;
}
function g150Hotkeys(){
 return `<details class="g150-card g150-hotkeys g150-hotkey-panel" data-g150-hotkeys ${g150HotkeysOpen?'open':''}><summary class="g150-hotkey-summary"><span class="g151-group-label">${g151Icon('keyboard')}<span><strong>${g150T('ปุ่มลัดและการควบคุม','Hotkeys &amp; controls')}</strong><small>${g150T('คีย์บอร์ดและเมาส์','Keyboard &amp; mouse')}</small></span></span><i class="g150-chevron" aria-hidden="true"></i></summary><div class="g150-hotkey-content"><div class="g150-modes" aria-label="${g150T('หมวดปุ่มลัด','Hotkey categories')}">${Object.entries(g150Groups).map(([id,label])=>`<button type="button" data-g150-mode="${id}" data-g150-group="${id}" aria-pressed="${g150Mode===id}"><i></i>${esc(g150Text(label))}</button>`).join('')}</div>
 <div class="g150-board" data-mode="${g150Mode}" tabindex="0" role="group" aria-label="${g150T('แป้นทดลองคีย์บอร์ดจริง กด Tab เพื่อออก','Physical keyboard tester; Tab to leave')}">${g150Rows.map((row,i)=>`<div class="g150-keyrow">${row.map(([k,u,l],j)=>g150Key(k,u,l,`r${i}c${j}`)).join('')}</div>`).join('')}</div>
 <div class="g150-test-line"><p class="g150-test-hint">${g150T('คลิกแป้น แล้วกดคีย์จริง','Click to test real keys')}</p><button type="button" class="g150-key-sound" data-g150-key-sound aria-pressed="${g150KeySoundOn()}" aria-label="${esc(g150KeySoundLabel(g150KeySoundOn()))}" title="${esc(g150KeySoundLabel(g150KeySoundOn()))}">${g150KeySoundGlyph(g150KeySoundOn())}</button></div>
 <div class="g150-mousebar" data-mode="${g150Mode}">${g150Mouse('ML','left',['คลิกซ้าย','Left click'])}${g150Mouse('MR','right',['คลิกขวา','Right click'])}</div>
 <div class="g150-keydetail" aria-live="polite"><span class="g150-keybadge" hidden></span><div><strong class="g150-keytitle"></strong><small class="g150-keysub"></small></div></div>
 </div></details>`;
}
function g150PaintKeys(){
 const root=main.querySelector('.g150-hotkeys');if(!root)return;
 root.querySelectorAll('.g150-board,.g150-mousebar').forEach(el=>el.dataset.mode=g150Mode);
 root.querySelectorAll('[data-g150-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.g150Mode===g150Mode)));
 root.querySelectorAll('[data-g150-key]').forEach(b=>{
  b.classList.toggle('is-related',!!g150Mode&&b.dataset.g150Group===g150Mode);
  const active=b.dataset.g150Id===g150SelectedId;
  b.classList.toggle('is-selected',active);b.classList.toggle('is-held',g150Held.has(b.dataset.g150Id));b.setAttribute('aria-pressed',String(active));
 });
 const badge=root.querySelector('.g150-keybadge'),title=root.querySelector('.g150-keytitle'),sub=root.querySelector('.g150-keysub'),r=g150Keys[g150Selected],prior=g150Prior[g150Selected];
 badge.hidden=!g150Selected;badge.textContent=g150Selected==='ML'?g150T('ซ้าย','LMB'):g150Selected==='MR'?g150T('ขวา','RMB'):g150Selected;
 badge.dataset.g150Group=r?.[0]||'none';
 if(g150Selected){title.textContent=r?g150T(r[1],r[2]):prior?g150Text(prior):g150T('ยังไม่มีข้อมูลปุ่มนี้ในเมนูล่าสุด','Not listed in the latest controls menu');sub.textContent=r?g150Text(g150Groups[r[0]]):g150T('ยังไม่ยืนยันการใช้งาน','Unverified binding');}
 else{title.textContent=g150Mode?g150Text(g150Groups[g150Mode]):g150T('เลือกหมวดหรือปุ่มที่ต้องการดู','Choose a category or key');sub.textContent=g150T('ดูตำแหน่งและการใช้งานปุ่มลัด','View key locations and controls');}
}
function g150BrowsersHTML(){
 return `<div class="g150-browserlist">${g150Browsers.map(r=>`<article class="g150-browser"><div class="g150-browserhead"><img class="g150-browsericon" src="browser-icons/${r.icon}.png" alt="" width="25" height="25" loading="lazy" decoding="async"><div class="g150-browsername"><div><strong>${esc(r.name)}</strong></div><small>${esc(g150Text(r.desc))}</small></div><div class="g150-browseractions">${r.pick?`<span class="g150-pick" title="${g150T('แนะนำจากผู้เล่นที่รวบรวมมา ไม่ใช่ผลทดสอบ','Community recommendation, not a benchmark')}">${g150Icon('paw')}Camper Pick</span>`:''}<a class="g150-download" href="${r.url}" target="_blank" rel="noopener noreferrer" aria-label="${g150T('ดาวน์โหลด','Download')} ${esc(r.name)}" title="${g150T('ดาวน์โหลดจากเว็บทางการ','Official download')}">${g150Icon('download')}</a></div></div><div class="g150-pro"><span>+</span>${esc(g150Text(r.pro))}</div><div class="g150-con"><span>−</span>${esc(g150Text(r.con))}</div></article>`).join('')}</div>
 <p class="g150-note">${g150T('ภาพรวมจากรีวิวหลายเกม: กลุ่ม Chromium มักเข้ากันได้ดี ส่วน Firefox ให้ผลต่างกันตามเกมและเครื่อง · Camper Pick มาจากคำแนะนำผู้เล่น ไม่ใช่อันดับ FPS ของ Night Camp','Across game reviews, Chromium browsers often work well, while Firefox results vary by game and device. Camper Pick reflects player recommendations, not a Night Camp FPS ranking.')}</p>`;
}
function g150AfkBody(){
 const options=[['ไม่พักจอ','Screen on'],['พักจอ','Screen dim']];
 const gear='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3h4l.6 2.6 1.7 1 2.5-.8 2 3.4-1.9 1.9v2l1.9 1.9-2 3.4-2.5-.8-1.7 1L14 21h-4l-.6-2.6-1.7-1-2.5.8-2-3.4 1.9-1.9v-2L3.2 9.2l2-3.4 2.5.8 1.7-1z"/><circle cx="12" cy="12" r="3"/></svg>';
 const mobile='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 18h4M10 5.5h4"/></svg>';
 const moon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 15A9 9 0 0 1 9 3.5 9 9 0 1 0 20.5 15Z"/><path d="M17 3v4m-2-2h4"/></svg>';
 const screen='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v3m-4 0h8M9 8l6 3-6 3Z"/></svg>';
 const step=(number,icon,title,description)=>`<li class="g150-afk-step"><span class="g150-afk-stepicon">${icon}</span><div><strong>${number}. ${g150Text(title)}</strong><small>${g150Text(description)}</small></div></li>`;
 const status=`<figure class="g150-afk-preview"><figcaption>${g150T('ภาพตัวอย่างจากเกม','In-game example')}</figcaption><div class="g150-afk-shot"><img class="g150-afk-screen-base" src="guide-art/afk-screen.webp" alt="${g150T('หน้าจอโหมดประหยัดพลังงาน แสดง HP, SP, EXP, ยา สถานะ AUTO และเวลาอยู่ในโหมด','In-game power-saving screen showing HP, SP, EXP, potions, AUTO status and elapsed time')}" width="347" height="292" loading="lazy" decoding="async">${['hp','sp','exp'].map(stat=>`<img class="g150-afk-stat-color g150-afk-stat-${stat}" src="guide-art/afk-screen.webp" alt="" aria-hidden="true" width="347" height="292" decoding="async" loading="lazy">`).join('')}<span class="g150-afk-shot-name" aria-hidden="true">CAMPANION · Lv 56</span></div><div class="g150-afk-autocheck"><span>AUTO</span><b><i></i>${g150T('ตรวจว่ากำลังฟาร์ม','Check that it is farming')}</b></div><small>${g150T('แตะค้าง 1 วินาทีเพื่อกลับเข้าเกม','Hold for 1 second to return to the game')}</small></figure>`;
 return `<div class="g150-afk"><div class="g150-presets g150-afk-tabs" aria-label="${g150T('วิธีฟาร์ม AFK','AFK display mode')}">${options.map((r,i)=>`<button type="button" data-g150-afk="${i}" aria-pressed="${g150Afk===i}">${i===0?screen:moon}${esc(g150Text(r))}</button>`).join('')}</div>
 ${g150Afk===0?`<div class="g150-afk-help"><div class="g150-afk-intro"><strong>${g150T('เปิดเกมทิ้งไว้ตามปกติ','Leave the game open')}</strong><small>${g150T('เหมาะกับคนที่อยากเห็นตัวละครฟาร์มอยู่บนจอ','For players who want to keep watching the game.')}</small></div><ol class="g150-afk-steps">${step(1,screen,['เริ่มออโต้ฟาร์ม','Start auto-farming'],['ตรวจว่าสถานะ AUTO กำลังทำงาน','Check that AUTO is running.'])}${step(2,gear,['ตั้งค่าตามรายการด้านล่าง','Use the settings below'],['ปล่อยหน้าต่างเกมเปิดไว้ ไม่ต้องเข้าโหมดจอมืด','Leave the game open without entering dim mode.'])}</ol></div>`:`<div class="g150-afk-help"><div class="g150-afk-intro"><strong>${g150T('พักจอในเกม','In-game power saving')}</strong><small>${g150T('ลดการแสดงผล เหลือหน้าสถานะตัวละคร','Hide the game scene and keep character status visible.')}</small></div><ol class="g150-afk-steps">${step(1,mobile,['เปิดปุ่มแบบมือถือ','Enable mobile controls'],['ตั้งค่า → หน้าจอและแชท → ปุ่มแบบมือถือ: เปิด','Settings → Screen & Chat → Mobile controls: On'])}${step(2,gear,['กดรูปฟันเฟือง','Tap the gear'],['อยู่ข้างปุ่มออโต้ฟาร์มสีเหลือง','Next to the yellow auto-farm button.'])}${step(3,moon,['เข้าโหมดจอมืด','Enter dark screen mode'],['กด “เข้าโหมดจอมืด” หรือเปิดให้พักจออัตโนมัติเมื่อไม่แตะจอ 3 นาที','Choose dark screen mode, or enable automatic entry after 3 minutes of inactivity.'])}</ol>${status}</div>`}
 <p class="g150-afk-note">${g150T('ทั้งสองแบบใช้ค่ากราฟิกชุดเดียวกัน · ไม่ใช่ Sleep ของเครื่อง','Both modes use the same graphics settings. This is not computer sleep.')}</p></div>`;
}
function g150PresetBody(){
 return `<div class="g150-preset-wrap"><div class="g150-presets" aria-label="Performance Presets">${[['ลื่นอยู่','Smooth'],['ลื่นหัวแตก','Turbo'],['AFK','AFK']].map((r,i)=>`<button type="button" data-g150-preset="${i}" aria-pressed="${g150Preset===i}">${g150Text(r)}</button>`).join('')}</div><div class="g150-preset-title"><strong>${['High-end PC','Low-end PC','Overnight Farming'][g150Preset]}</strong><small>${g150Text([['คอมแรง ภาพคม เปิดเอฟเฟกต์หลัก','High-end hardware: sharp visuals, key effects on'],['คอมสเปกต่ำ ภาพยังคม ลดเอฟเฟกต์ให้ลื่นขึ้น','Low-end hardware: retain sharp visuals, reduce effects'],['ลดสิ่งรบกวนสำหรับออโต้ฟาร์ม','Disable visual clutter for auto-farming']][g150Preset])}</small></div>
 ${g150Preset===2?g150AfkBody():''}<div class="g150-settinglist">${g150Settings.map(r=>`<div><span>${esc(g150Text(r[0]))}</span><b>${esc(g150Text(r[g150Preset+1]))}</b></div>`).join('')}</div>
 <p class="g150-note">${g150T('ค่าจากการตั้งค่าของผู้เล่น หากยังหน่วง ลองลดความคมเป็น 75% หรือ 50% และจำกัด 30 FPS ทีละอย่าง หากสัญญาณต่อสู้สำคัญหาย ให้เปิดเอฟเฟกต์กลับ','Player-provided settings. If performance is still poor, try 75% or 50% render resolution and a 30 FPS cap one at a time. Restore effects if important combat cues disappear.')}</p><p class="g150-note">${g150T('เป็นคำแนะนำ ไม่ใช่ผล Benchmark และ CAMPANION ไม่ได้ปรับตั้งค่าเกมให้อัตโนมัติ','Suggested settings, not benchmarks; CAMPANION does not change game settings automatically.')}</p></div>`;
}
function g150Bullet(items){return '<ul class="g150-list">'+items.map(r=>`<li>${esc(g150Text(r))}</li>`).join('')+'</ul>'}
const g150Questions=[
 ['browser','เล่นผ่านเบราว์เซอร์ไหนดี?','Which browser should I use?'],
 ['browser-settings','ตั้งค่าเบราว์เซอร์ยังไงให้เกมลื่น?','How can I improve browser performance?'],
 ['performance','เกมกระตุก FPS ตก ต้องตั้งค่าอะไร?','Which settings help with stutter and low FPS?'],
 ['fps-ping','ปิงสูงกับ FPS ต่ำ ต่างกันยังไง?','What is the difference between high ping and low FPS?'],
 ['overnight','ฟาร์มข้ามคืนต้องเตรียมอะไรบ้าง?','How should I prepare for overnight farming?']
];
// Journey scaffold. Future FAQs are intentionally marked unfinished until facts are checked.
const g151Journey=[
 {id:'before',title:'Before you play',sub:['เบราว์เซอร์และประสิทธิภาพ','Browser & performance'],icon:'monitor',items:g150Questions.slice(0,4)},
 {id:'first',title:'First steps',sub:['เลือกอาชีพที่เหมาะกับคุณ','Find your class'],icon:'gamepad',items:[
  ['first-actions','เริ่มเล่นแล้วต้องทำอะไรบ้าง?','What should I do first?'],
  ['first-class','เลือกอาชีพไหนดี?','Which class should I choose?'],
  ['first-death','ตายแล้วเสียอะไรบ้าง?','What happens when I die?']
 ]},
 {id:'combat',title:'Combat & farming',sub:['ธาตุ ดาเมจ และปาร์ตี้','Elements, damage & party'],icon:'swords',items:[
  ['combat-auto','ตั้งค่าฟาร์มอัตโนมัติยังไง?','How do I configure auto farming?'],
  ['combat-damage','ทำไมดาเมจไม่แรง?','Why is my damage low?'],
  g150Questions[4]
 ]},
 {id:'growth',title:'Character growth',sub:['สเตตัส อุปกรณ์ และบิลด์','Stats, gear & builds'],icon:'growth',items:[
  ['growth-stats','อัปสเตตัสยังไง?','How should I allocate stats?'],
  ['growth-runes','รูนกับเรโซแนนซ์คืออะไร?','What are runes and resonance?'],
  ['growth-job','เปลี่ยนอาชีพตอนไหน?','When can I change jobs?'],
  ['growth-refine','ทดลองตีบวก','Refine Simulator']
 ]},
 {id:'economy',title:'Economy',sub:['ฟาร์ม ขายของ และตลาด','Farming, selling & market'],icon:'coins',items:[
  ['economy-income','หาเงินจากอะไรได้บ้าง?','How can I earn gold?'],
  ['economy-sell','ขายอะไรได้ อะไรควรเก็บ?','What should I sell or keep?'],
  ['economy-invest','ควรลงทุนกับอุปกรณ์อะไรก่อน?','Which gear should I prioritize?']
 ]}
];
const g151GroupsOpen=new Set();
const g151IconPaths={
 keyboard:'<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 9.5h.6m3.2 0h.6m3.2 0h.6m3.2 0h.6M6 13h.6m3.2 0h.6m3.2 0h.6m3.2 0h.6M8 15.5h8"/>',
 monitor:'<rect x="3" y="4.5" width="18" height="13" rx="2.2"/><path d="M12 17.5v3m-4 0h8"/>',
 gamepad:'<path d="M7.5 7h9a4 4 0 0 1 3.8 3.1l1.4 5.3a2.5 2.5 0 0 1-4.2 2.4L15 15.5H9l-2.5 2.3a2.5 2.5 0 0 1-4.2-2.4l1.4-5.3A4 4 0 0 1 7.5 7Z"/><path d="M7.5 10v4m-2-2h4"/><circle cx="16.5" cy="10.5" r=".9" fill="currentColor" stroke="none"/><circle cx="18.5" cy="13" r=".9" fill="currentColor" stroke="none"/>',
 swords:'<path d="M8.8 12.1 18.1 3H21v2.9L11.7 15.1M6.3 12l5.7 5.7M9.2 14.9l-5.1 5.2m-1.4-2.4 3 3"/>',
 growth:'<path d="M3.5 17.5 9 12l4 4 7.5-9.5m-6 0h6v6"/>',
 coins:'<ellipse cx="12" cy="6.5" rx="7.5" ry="3.3"/><path d="M4.5 6.5v5c0 1.8 3.4 3.3 7.5 3.3s7.5-1.5 7.5-3.3v-5m-15 5v5c0 1.8 3.4 3.3 7.5 3.3s7.5-1.5 7.5-3.3v-5"/>'
};
function g151Icon(k){return '<svg class="g151-journey-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+g151IconPaths[k]+'</svg>';}
function g151GroupTitle(g){return g150T(({before:"ก่อนเริ่มเล่น",first:"เริ่มต้นผจญภัย",combat:"ต่อสู้และฟาร์ม",growth:"พัฒนาตัวละคร",economy:"หาเงินและทรัพยากร"})[g.id]||g.title,g.title)}
function g151Group(g){return `<details class="g151-group" data-g151-group="${g.id}" ${g151GroupsOpen.has(g.id)?'open':''}><summary><span class="g151-group-label">${g151Icon(g.icon)}<span><strong>${esc(g151GroupTitle(g))}</strong><small>${esc(g150Text(g.sub))}</small></span></span><i class="g150-chevron" aria-hidden="true"></i></summary><div class="g151-group-content">${g.items.map(g150Question).join('')}</div></details>`;}
// Short action-first browser settings cards, with English menu paths kept visible.
const g160BrowserSettings=[
 {icon:'opera',name:'Opera GX',action:['เริ่มจากปิดตัวจำกัด RAM / CPU / Network แล้วค่อยปรับถ้าจำเป็น','Start with RAM / CPU / network limits off, then adjust if needed.'],route:['GX Control','RAM / CPU / Network Limiter'],help:'https://www.opera.com/gx/features/gx-control'},
 {icon:'firefox',name:'Firefox',action:['ถ้าเกมแสดงผลผิดปกติ ให้ตรวจการป้องกันเฉพาะเว็บไซต์ที่เชื่อถือได้','If the game malfunctions, review protection for that trusted site only.'],route:['Shield icon','Enhanced Tracking Protection'],help:'https://support.mozilla.org/en-US/kb/enhanced-tracking-protection-firefox-desktop'},
 {icon:'brave',name:'Brave',action:['ถ้าเข้าเกมหรือล็อกอินไม่ได้ ให้ตรวจ Shields เฉพาะเว็บไซต์เกม','If the game or login fails, check Shields for that site only.'],route:['Lion icon','Shields'],help:'https://support.brave.app/hc/en-us/articles/360023646212-How-do-I-configure-global-and-site-specific-Shields-settings'},
 {icon:'chrome',name:'Google Chrome',action:['เพิ่ม play.nightcamp.app ในรายการที่ไม่พักแท็บ','Add play.nightcamp.app to the sites kept active.'],route:['Settings','Performance','Always keep these sites active'],help:'https://support.google.com/chrome/answer/12929150'},
 {icon:'edge',name:'Microsoft Edge',action:['เพิ่ม play.nightcamp.app เพื่อยกเว้นการพักแท็บและโหมดประหยัดพลังงาน','Add play.nightcamp.app to exclude it from sleeping tabs and energy saver.'],route:['Settings','System and performance','Performance','Always keep these sites active'],help:'https://support.microsoft.com/en-us/edge/learn-about-performance-features-in-microsoft-edge'}
];
const g160GeneralSettings=[
 [['Graphics acceleration','Graphics acceleration'],['ลองเปิดถ้าเครื่องรองรับ แล้วเปิดเบราว์เซอร์ใหม่ หากภาพผิดปกติให้ลองปิดและเทียบผล','Try enabling it where supported, restart the browser, and compare with it off if graphics become unstable.']],
 [['ปิดสิ่งที่ไม่ใช้','Close unused resources'],['ปิดแท็บและส่วนเสริมที่ไม่จำเป็นก่อนเข้าเกม','Close unused tabs and unnecessary extensions before playing.']],
 [['เทียบในฉากเดิม','Compare in the same scene'],['ใช้ตั้งค่าภาพเดิม ทดสอบ FPS ก่อนและหลังปรับ','Use the same graphics settings and compare FPS before and after each change.']]
];
function g160BrowserSettingsHTML(){
 return `<div class="g160-setting-list">${g160BrowserSettings.map(r=>`<article class="g160-setting-card"><div class="g160-setting-head"><img src="browser-icons/${r.icon}.png" alt="" width="20" height="20" loading="lazy" decoding="async"><strong>${esc(r.name)}</strong><a href="${r.help}" target="_blank" rel="noopener noreferrer" aria-label="${g150T('คู่มือทางการ','Official help')} ${esc(r.name)}">${g150T('คู่มือ','Help')} ↗</a></div><div class="g160-setting-action">${esc(g150Text(r.action))}</div><div class="g160-setting-route">${r.route.map((part,i)=>`<span>${esc(part)}</span>${i<r.route.length-1?'<i aria-hidden="true">›</i>':''}`).join('')}</div></article>`).join('')}</div><div class="g160-general"><h4>${g150T('ใช้ได้กับทุกเบราว์เซอร์','For every browser')}</h4>${g160GeneralSettings.map(([label,desc])=>`<div class="g160-general-row"><strong>${esc(g150Text(label))}</strong><p>${esc(g150Text(desc))}</p></div>`).join('')}</div>`;
}
function g150Answer(id){
 if(id==='browser')return g150BrowsersHTML();
 if(id==='performance')return g150PresetBody();
 if(id==='browser-settings')return g160BrowserSettingsHTML();
 if(id==='fps-ping')return `<div class="g150-lag"><strong>FPS</strong><p>${g150T('ภาพกระตุกหรือเฟรมตก: ลองลดความคม จำนวนผู้เล่นและเอฟเฟกต์ ตั้งเฟรม 60 หรือ 30 ให้เหมาะกับเครื่อง','Choppy visuals: lower render resolution, visible players and effects; test a 60 or 30 FPS cap.')}</p><strong>Ping</strong><p>${g150T('กดแล้วตอบสนองช้าหรือมอนวาร์ป: ตรวจการเชื่อมต่อและหยุดดาวน์โหลด ทดสอบสาย LAN หรือ Wi-Fi ที่เสถียร','Delayed actions or rubber-banding: check the connection, pause downloads, and try Ethernet or stable Wi-Fi.')}</p></div><p class="g150-note">${g150T('การลดกราฟิกอาจช่วย FPS แต่ไม่ทำให้ Ping ลดลงโดยตรง','Lower graphics settings may improve FPS but do not directly decrease network latency.')}</p>`;
 if(id==='overnight')return g150Bullet([
  ['ตั้ง Frame limit 30 หรือ 60 หลังลองฟาร์มก่อน 5–10 นาที ดูว่าการต่อสู้ยังปกติ','Try a 30 or 60 FPS cap and test farming for 5–10 minutes first.'],
  ['เพิ่มเกมในข้อยกเว้นการพักแท็บและตรวจโหมดประหยัดพลังงาน','Exclude the game from sleeping tabs and check energy-saving settings.'],
  ['หากต้องการให้เครื่องทำงานต่อ ให้ตรวจการตั้งค่า sleep ขณะเสียบไฟ และวางเครื่องในที่ระบายอากาศได้','If keeping the computer running, check plugged-in sleep settings and keep it well ventilated.'],
  ['ตรวจยาและระบบฟาร์มที่เกมมีให้ ไม่ใช้ส่วนเสริมที่กดแทนผู้เล่น','Check potions and the built-in farming system; do not use tools that perform inputs for players.'],
  ['ทดสอบสั้น ๆ ก่อนปล่อยยาว ไม่มีวิธีรับประกันว่าเซิร์ฟเวอร์หรือเน็ตจะไม่หลุด','Test briefly before an overnight session; no setting guarantees server or network uptime.']
 ]);
 return `<p class="g151-pending" role="status">${g150T('กำลังจัดทำคำตอบสำหรับหัวข้อนี้','This guide is being prepared.')}</p>`;
}
function g150Question([id,th,en]){
 const open=g150Open.has(id);
 return `<details class="g150-question" data-g150-question="${id}" ${open?'open':''}><summary><span>${esc(g150T(th,en))}</span><i class="g150-chevron" aria-hidden="true"></i></summary><div class="g150-answer" ${open?'data-loaded="1"':''}>${open?g150Answer(id):''}</div></details>`;
}
guideView=function(){
 const fresh=!main.querySelector('.guide150-page');
 g150ClearHeld();
 if(fresh){g151GroupsOpen.clear();g150Open.clear();g150HotkeysOpen=true;g150Mode=g150Selected=g150SelectedId='';}
 main.innerHTML=`<div class="guide150-page"><div class="g150-heading camp-page-heading"><div class="camp-page-copy"><h2 class="camp-page-title">Guide</h2><p class="camp-page-sub">${g150T('คู่มือนักผจญภัย','Adventurer’s handbook')}</p></div><div class="g150-mascot camp-page-art"><img class="motion-art" data-motion="guide" src="motion/guide.png" alt="" width="90" height="57"></div></div>${g150Hotkeys()}<div class="g150-section-title g151-title"><h3>${g150T('ระบบและวิธีเล่น','Game systems')}</h3></div><div class="g151-journey">${g151Journey.map(g151Group).join('')}</div>${typeof g199LabCard==='function'?g199LabCard():''}</div>`;
 g150PaintKeys();if(fresh){main.scrollTop=0;g150FocusBoard();}
};
// A deliberate Guide tab selection always reveals Hotkeys, even if Guide was already active.
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{
 if(e.target?.closest?.('[data-tab="Guide"]'))g150HotkeysOpen=true;
},true);
main.addEventListener('click',e=>{
 const root=e.target.closest('.guide150-page');if(!root)return;
 const m=e.target.closest('[data-g150-mode]');if(m){g150Mode=g150Mode===m.dataset.g150Mode?'':m.dataset.g150Mode;g150Selected=g150SelectedId='';g150PaintKeys();if(e.detail>0)g150FocusBoard();return;}
 const sound=e.target.closest('[data-g150-key-sound]');if(sound){g150ToggleKeySound(sound);if(e.detail>0)g150FocusBoard();return;}
 const k=e.target.closest('[data-g150-key]');if(k){g150Selected=k.dataset.g150Key;g150SelectedId=k.dataset.g150Id;g150PaintKeys();if(k.classList.contains('g150-key')){g150PlayKeySound(g150Selected);if(e.detail>0)g150FocusBoard();}return;}
 if(e.target.closest('.g150-board')){g150FocusBoard();return;}
 const p=e.target.closest('[data-g150-preset]');if(p){const i=Number(p.dataset.g150Preset);if(i<0||i>2)return;g150Preset=i;const wrap=p.closest('.g150-answer');if(wrap){wrap.innerHTML=g150PresetBody();wrap.querySelector('[data-g150-preset="'+i+'"]')?.focus({preventScroll:true});}return;}
 const a=e.target.closest('[data-g150-afk]');if(a&&g150Preset===2){const i=Number(a.dataset.g150Afk);if(i!==0&&i!==1)return;g150Afk=i;const wrap=a.closest('.g150-answer');if(wrap){wrap.innerHTML=g150PresetBody();wrap.querySelector('[data-g150-afk="'+i+'"]')?.focus({preventScroll:true});}}
});
main.addEventListener('keydown',g150PhysicalDown);
main.addEventListener('keyup',g150PhysicalUp);
main.addEventListener('focusout',e=>{if(e.target?.classList?.contains('g150-board'))g150ClearHeld()});
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',()=>{if(document.hidden){g150ClearHeld();g150StopKeyAudio()}});
if(typeof window!=='undefined')window.addEventListener('blur',()=>{g150ClearHeld();g150StopKeyAudio()});
main.addEventListener('toggle',e=>{
 const d=e.target;if(!main.contains(d))return;
 if(d.matches('details[data-g150-hotkeys]')){g150HotkeysOpen=d.open;if(!d.open){g150ClearHeld();g150StopKeyAudio();}return;}
 if(d.matches('details[data-g151-group]')){if(d.open)g151GroupsOpen.add(d.dataset.g151Group);else g151GroupsOpen.delete(d.dataset.g151Group);return;}
 if(!d.matches('details[data-g150-question]'))return;
 const id=d.dataset.g150Question,body=d.querySelector(':scope > .g150-answer');
 if(!d.open){g150Open.delete(id);return;}
 g150Open.add(id);if(body.dataset.loaded)return;
 body.innerHTML=g150Answer(id);
 body.dataset.loaded='1';
},true);
