// Original interactive element training board. Uses the existing v0.3.144 mechanics reference,
// never reads the game, sends game input, or predicts live damage.
const g213T=g150T;
const g213Lab={status:'shock',attack:'fire',archmage:false,amount:1000,ran:false};
const g213StatusColors={poison:'#a8b976',burn:'#e4a06f',shock:'#d5c679',chill:'#83bedc',freeze:'#8cc5ee',curse:'#bda0e1',none:'#9ca4aa'};
const g213AttackColors={fire:'#e6a071',water:'#82b9de',wind:'#89c7b7',earth:'#bbab86',shadow:'#b69ad6',holy:'#e5c87f',poison:'#a8b976'};
const g213Fx=['steam','ice','overload','poison','wildfire','mist','current','holy'];
const g213Name=(rows,key)=>{const r=rows.find(x=>x[0]===key);return r?g213T(r[1],r[2]):key};
function g213Reaction(status,attack){return g177Reactions.findIndex(r=>r.a===attack&&r.s.includes(status))}
function g213Kind(i){return i===3?'poison':i===5?'burn':[0,1,2,7].includes(i)?'hit':'none'}
function g213Label(i){
 const kind=g213Kind(i);
 return kind==='poison'?g213T('ดาเมจพิษต่อจังหวะ (ตัวอย่าง)','Poison tick damage (example)'):kind==='burn'?g213T('ดาเมจเผาที่เหลือ (ตัวอย่าง)','Remaining Burn damage (example)'):g213T('ดาเมจฮิตก่อนปฏิกิริยา (ตัวอย่าง)','Hit damage before reaction (example)');
}
function g213Calc(i,h){
 if(!Number.isFinite(h)||h<0)return [];
 const row=(th,en,v)=>({label:g213T(th,en),value:Math.round(v)});
 switch(i){
 case 0:return [row('ฮิตเป้าหลัก','Main hit',h*2),row('มอนรอบข้างต่อตัว','Each nearby enemy',h*2*.6)];
 case 1:return [row('ดาเมจชิ่งต่อตัว','Each chained hit',h*.6)];
 case 2:return [row('ระเบิดเพิ่มต่อตัว','Extra blast per target',h*.8),row('ฮิต + ระเบิดที่เป้าหลัก','Hit + blast on main target',h*1.8)];
 case 3:return [row('พิษระเบิดต่อเป้า','Poison explosion per target',h*8)];
 case 5:return [row('ดาเมจเผาที่เร่งให้เกิดทันที','Instant remaining Burn',h*1.5)];
 case 7:return [row('ฮิตเป้าหลัก','Main hit',h*2)];
 default:return [];
 }
}
function g213Option(rows,selected){return rows.map(([key,th,en])=>'<option value="'+key+'" '+(key===selected?'selected':'')+'>'+esc(g213T(th,en))+'</option>').join('')}
function g213Result(play=false){
 const i=g213Reaction(g213Lab.status,g213Lab.attack),r=g177Reactions[i],status=g213Name(g177Stat,g213Lab.status),attack=g213Name(g177Atk,g213Lab.attack);
 const blocked=r?.chain&&!g213Lab.archmage;
 const ready=g213Lab.ran&&!!r&&!blocked;
 const fx=ready?g213Fx[i]:g213Lab.ran&&!blocked?'hit':'idle';
 const tint=ready?(i===0?'#b7dce8':i===1||i===6?'#85c8e9':i===2||i===4?'#eda06b':i===3?'#a8b976':i===5?'#ccdce6':'#e5c87f'):g213Lab.ran&&!blocked?g213AttackColors[g213Lab.attack]||'#b9bec3':g213StatusColors[g213Lab.status];
 const fmt=v=>v.toLocaleString(state.lang==='en'?'en-US':'th-TH');
 const title=!g213Lab.ran?g213T('รอทดสอบ','Ready to test'):blocked?g213T('ยังไม่ครบเงื่อนไข','Requirement missing'):!r?g213T('ไม่เกิดปฏิกิริยา','No reaction'):g172p(r.n);
 return '<div class="g213-stage" data-fx="'+fx+'"'+(play&&fx!=='idle'?' data-g215-play':'')+' style="--g213-tint:'+tint+'"><div class="g215-sprite" aria-hidden="true"></div><span class="g213-stage-label">'+esc(g213Lab.ran?attack+' · '+status:status)+'</span></div>'+
 '<div class="g213-result-copy"><strong>'+esc(title)+'</strong>'+
 (!g213Lab.ran?'<p>'+g213T('เลือกสถานะบนเป้าและธาตุโจมตี แล้วกดทดลอง','Choose a target status and attack element, then run the test.')+'</p>':blocked?'<p>'+g213T('คู่นี้ต้องเป็น Archmage ที่มีปฏิกิริยาลูกโซ่ Lv.5 จึงเกิดผล','This pairing needs the Archmage Chain Reaction Lv.5 skill.')+'</p>':!r?'<p>'+g213T('คู่นี้ไม่มีปฏิกิริยาในข้อมูลอ้างอิง ไม่ได้หมายความว่าฮิตไม่สร้างดาเมจ','No reaction for this pair in the reference. The normal hit can still deal damage.')+'</p>':
 '<div class="g213-metric">'+esc(g172p(r.metric))+'</div>'+g213Calc(i,g213Lab.amount).map(x=>'<div class="g213-number"><span>'+esc(x.label)+'</span><b>'+fmt(x.value)+'</b></div>').join('')+
 '<p>'+esc(g172p(r.effect))+'</p><small class="g213-after">'+esc(g172p(g185After[i]))+'</small><p class="g213-setup">'+g213T('สร้างสถานะ: ','Apply status: ')+esc(g172p(g186Setup[i]))+'</p>')+'</div>';
}
function g213Reference(){
 const x=g177Reactions.map((r,i)=>'<div class="g213-ref-row"><div><small class="g213-combo">'+esc(r.s.map(s=>g213Name(g177Stat,s)).join(' / '))+' + '+esc(g213Name(g177Atk,r.a))+'</small><strong>'+esc(g172p(r.n))+'</strong></div><b>'+esc(g172p(r.metric))+'</b></div>').join('');
 const chances=Object.entries(g177Apply).map(([key,r])=>'<div class="g213-chance-row"><span>'+esc(g213Name(g177Atk,key))+' → '+esc(g172p(r.s))+'</span><b>'+r.p+'%</b><b>'+r.p/2+'%</b><small>'+r.st+' · '+r.t+'s</small></div>').join('');
 return '<details class="g213-ref"><summary>'+g213T('คู่ปฏิกิริยาทั้ง 8 แบบ','All 8 reaction pairs')+'</summary>'+x+'</details>'+
 '<details class="g213-ref"><summary>'+g213T('โอกาสติดสถานะและกติกา','Status chances & rules')+'</summary><div class="g213-chance-row g213-chance-head"><span>'+g213T('ธาตุ / สถานะ','Element / status')+'</span><b>'+g213T('สกิล','Skill')+'</b><b>'+g213T('ตีปกติ','Basic')+'</b><small>'+g213T('ชั้น · เวลา','Stacks · time')+'</small></div>'+chances+
 g150Bullet([
 ['ปฏิกิริยาเกิดก่อนการติดสถานะของฮิตใหม่ เป้าเดิมมีช่วงพัก 0.4 วิระหว่างปฏิกิริยา','Reactions resolve before the incoming hit applies its status; a target has a 0.4 s reaction interval.'],
 ['เย็นเฉียบ 3 ชั้นจะแข็งได้เมื่อมีใจน้ำแข็ง Lv.5 ศูนย์สัมบูรณ์ หรือแกนน้ำแข็ง','Three Chill stacks can freeze with Ice Heart Lv.5, Absolute Zero or Ice Core.'],
 ['การสร้างสถานะไม่เหมือนการโจมตีด้วยธาตุ รูนที่แค่ทำให้ติดเผาไม่ใช่ฮิตไฟ','Applying a status is not the same as dealing elemental damage; a Burn-only rune is not a fire hit.'],
 ['ปฏิกิริยาน้ำทั้งสองแบบต้องใช้ปฏิกิริยาลูกโซ่ Lv.5 ของ Archmage','Both water reactions require Archmage Chain Reaction Lv.5.'],
 ['ดิน มืด และพิษยังสร้างสถานะหรือผลของธาตุได้ แต่ไม่มีปฏิกิริยาฝั่งโจมตีในตารางนี้','Earth, Shadow and Poison can apply effects, but have no triggering reaction in this table.'],
 ['คำสาปธาตุและการ์ดอาจไม่ซ้อนกันตามข้อมูลที่มี ลำดับปฏิกิริยาเมื่อหลายสถานะยังไม่ยืนยัน','Available data suggests elemental and card curses do not stack. Priority for multiple statuses is not verified.']
 ])+'</details>';
}
function g213LabHTML(){
 const i=g213Reaction(g213Lab.status,g213Lab.attack),kind=g213Kind(i),r=g177Reactions[i];
 return '<div class="g213-lab"><div class="g213-heading"><div><h4>Element Lab</h4><small>'+g213T('สถานะก่อน · ธาตุโจมตีทีหลัง','Status first · element second')+'</small></div>'+g213SoundButton()+'</div>'+
 '<div class="g213-controls"><label><span>'+g213T('สถานะบนเป้า','Target status')+'</span><select data-g213="status">'+g213Option(g177Stat,g213Lab.status)+'</select></label><span class="g213-plus" aria-hidden="true">+</span><label><span>'+g213T('ธาตุโจมตี','Attack element')+'</span><select data-g213="attack">'+g213Option(g177Atk,g213Lab.attack)+'</select></label></div>'+
 '<div class="g213-gate" '+(r?.chain?'':'hidden')+'><label><input type="checkbox" data-g213="archmage" '+(g213Lab.archmage?'checked':'')+'><span>'+g213T('Archmage · ปฏิกิริยาลูกโซ่ Lv.5','Archmage · Chain Reaction Lv.5')+'</span></label></div>'+
 '<label class="g213-input" '+(kind==='none'?'hidden':'')+'><span data-g213-amount-label>'+esc(g213Label(i))+'</span><input data-g213="amount" type="number" inputmode="numeric" min="0" max="999999999" step="1" value="'+g213Lab.amount+'"></label>'+
 '<button type="button" class="g213-run" data-g213-run>'+g213T('ทดลองปฏิกิริยา','Test reaction')+'</button>'+
 '<div class="g213-result" data-g213-result aria-live="polite">'+g213Result()+'</div>'+
 g213Reference()+'<p class="g213-source">'+g213T('จำลองเพื่อเรียนรู้จากข้อมูลอ้างอิง v0.3.144 ไม่ใช่ผลดาเมจจริงจากเซิร์ฟเวอร์ และไม่ได้รับรองแพตช์ปัจจุบัน','Educational model using v0.3.144 reference data; not live server damage or current-patch verification.')+'</p></div>';
}
function g213UpdateLab(lab,play=false){
 const i=g213Reaction(g213Lab.status,g213Lab.attack),r=g177Reactions[i];
 lab.querySelector('.g213-gate').hidden=!r?.chain;
 lab.querySelector('.g213-input').hidden=g213Kind(i)==='none';
 lab.querySelector('[data-g213-amount-label]').textContent=g213Label(i);
 lab.querySelector('[data-g213-result]').innerHTML=g213Result(play);
}
const g213Advanced=g172Sections.find(s=>s.items.some(r=>r[0]==='combat-boss'));
g213Advanced.items.splice(g213Advanced.items.findIndex(r=>r[0]==='combat-boss')+1,0,['combat-ranked','แข่งล่าบอส · คะแนนและรางวัล','Ranked boss hunt · score & rewards']);
g172CombatGroup.items=g172Sections.flatMap(s=>s.items);
const g213PrevAnswer=g150Answer;
g150Answer=function(id){
 if(id==='combat-ranked')return campBossRankMarkup(state.lang);
 if(id==='combat-reactions')return g213LabHTML();
 if(id==='combat-boss')return g213PrevAnswer(id)+g177Jump('combat-ranked','ดูระบบแข่งล่าบอส','Ranked boss hunt');
 return g213PrevAnswer(id);
};
main.addEventListener('change',e=>{
 const el=e.target.closest?.('[data-g213]'),lab=el?.closest('.g213-lab');if(!lab||!main.contains(lab))return;
 const name=el.dataset.g213;
 if(name==='status'&&g177Stat.some(r=>r[0]===el.value))g213Lab.status=el.value;
 else if(name==='attack'&&g177Atk.some(r=>r[0]===el.value))g213Lab.attack=el.value;
 else if(name==='archmage')g213Lab.archmage=el.checked;
 else if(name==='amount'){g213Lab.amount=Math.max(0,Math.min(999999999,Math.round(Number(el.value)||0)));el.value=g213Lab.amount}
 else return;
 g213Lab.ran=false;g213UpdateLab(lab);
});
main.addEventListener('click',e=>{
 const sound=e.target.closest?.('[data-g213-sound]');if(sound&&main.contains(sound)){g213ToggleSound(sound);return;}
 const b=e.target.closest?.('[data-g213-run]'),lab=b?.closest('.g213-lab');if(!lab||!main.contains(lab))return;
 const amount=lab.querySelector('[data-g213="amount"]');
 g213Lab.amount=Math.max(0,Math.min(999999999,Math.round(Number(amount.value)||0)));amount.value=g213Lab.amount;
 g213Lab.ran=true;g213UpdateLab(lab,typeof document!=='undefined'&&document.body.classList.contains('camp-motion149')&&!document.hidden&&document.hasFocus());
 const i=g213Reaction(g213Lab.status,g213Lab.attack),reaction=g177Reactions[i];
 g213PlaySound(reaction?.chain&&!g213Lab.archmage?'blocked':i<0?'hit':g213Fx[i]);
});

// A single CSS sprite sequence per explicit test. Never replay a stale result
// after blur, a Motion toggle, page switch or an accessibility preference change.
function g215StopSprites(){main.querySelectorAll('[data-g215-play]').forEach(el=>el.removeAttribute('data-g215-play'))}
for(const type of ['animationend','animationcancel'])main.addEventListener(type,e=>{
 if(e.animationName==='g215-frames')e.target.closest?.('[data-g215-play]')?.removeAttribute('data-g215-play');
});
if(typeof window!=='undefined'&&typeof document!=='undefined'){
 window.addEventListener('blur',g215StopSprites);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)g215StopSprites()});
}
