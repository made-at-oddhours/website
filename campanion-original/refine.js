/* CAMPANION Refine Lab: offline planning only; no game connection. */
const G199={type:'wood',grade:4,start:0,target:1,guard:'none',cats:new Set(),result:null,open:false,pending:null,simLevel:null,simBroken:false,simCount:0,simCoins:0,simExact:{},simExtra:{},fxFresh:false};
const G199_TYPES={
 metal:['อาวุธโลหะ','Metal weapon'],
 wood:['อาวุธไม้','Wooden weapon'],
 crystal:['อุปกรณ์ผลึก (ออร์บ / ตะเกียง)','Crystal gear (orb / lantern)'],
 cloth:['เกราะผ้า / หมวก (สูตรชุดผ้า)','Cloth gear / hat (cloth sample)'],
 armour:['เกราะหนัก','Heavy armour']
};
const G199_SKILLS={mine:['ขุดแร่','Mining'],fish:['ตกปลา','Fishing'],farm:['ปลูกผัก','Farming'],wood:['ตัดไม้','Woodcutting']};
const G199_GRADE=['Lv. 1–25','Lv. 26–50','Lv. 51–75','Lv. 76–99'];
const g199T=(a,b)=>state.lang==='en'?b:a;
const g199P=v=>v[state.lang==='en'?1:0];
const g199N=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2});
function g199Pct(v){
 if(v===0)return '0%';
 if(v<.000001)return g199T('ต่ำกว่า 0.000001%','Under 0.000001%');
 return Number(v.toPrecision(v<1?3:5)).toLocaleString('en-US',{maximumFractionDigits:8})+'%';
}
const g199Mat=id=>REFINE199.mats[id];
const g199Name=id=>g199P(g199Mat(id).n);
const g199Hold=g=>Object.keys(REFINE199.hard.hold).find(id=>REFINE199.hard.hold[id]===g);
const g199Cat=(kind,g)=>Object.keys(REFINE199.hard.cat).find(id=>REFINE199.hard.cat[id].kind===kind&&REFINE199.hard.cat[id].tier===g);
const g199SelectedCats=(s=G199)=>[...s.cats].map(kind=>g199Cat(kind,s.grade)).filter(Boolean);
function g199Step(type,grade,target,cats=[]){
 const base=REFINE199.rates[grade][target],coins=REFINE199.coins[grade][target-1];
 const bonus=cats.reduce((sum,id)=>sum+(REFINE199.hard.cat[id]?.k||0),0);
 const chance=Math.min(REFINE199.hard.max,base*(1+bonus));
 const exact=REFINE199.needs[type][grade-1][target-1].map(([id,n])=>({id,n}));
 for(const id of cats)exact.push({id,n:1});
 const extra=[],primary=exact[0];
 // Wiki describes other goods by one-third of the primary reference VALUE from +6.
 // Counts below use ceiling rounding; not claimed to be the exact server recipe.
 if(target>=REFINE199.hard.from){
  const worth=primary.n*g199Mat(primary.id).ref/REFINE199.hard.share;
  for(const k of ['metal','wood','cloth']){
   const id=REFINE199.needs[k][grade-1][0][0][0];
   if(id!==primary.id&&g199Mat(id).ref>0)extra.push({id,n:Math.ceil(worth/g199Mat(id).ref)});
  }
 }
 return {type,grade,target,base,coins,chance,exact,extra};
}
function g199RawFailed(){
 const h=REFINE199.hard,b=h.brk/100,one=(1-b)*h.one/100,two=(1-b)*h.two/100;
 return {break:b,one,two,stay:1-b-one-two};
}
function g199Outcome(raw,current,guard){
 if(raw==='break')return guard==='none'?{kind:'break',level:null,used:false}:{kind:'stay',level:current,used:true};
 const next=raw==='one'?Math.max(0,current-1):raw==='two'?Math.max(0,current-2):current;
 if(guard==='hold'&&next<current)return {kind:'stay',level:current,used:true};
 return {kind:next<current?'down':'stay',level:next,used:false};
}
function g199Risks(step,guard){
 const p=step.chance/100,raw=g199RawFailed(),out={success:p,break:0,down:0,stay:0};
 for(const [k,v] of Object.entries(raw)){const x=g199Outcome(k,step.target-1,guard);out[x.kind]+=(1-p)*v}
 return out;
}
function g199Roll(step,guard,rng=Math.random){
 if(rng()<step.chance/100)return {kind:'success',level:step.target,used:false};
 const x=rng(),r=g199RawFailed();
 const raw=x<r.break?'break':x<r.break+r.one?'one':x<r.break+r.one+r.two?'two':'stay';
 return {...g199Outcome(raw,step.target-1,guard),raw};
}
function g199Add(map,rows){for(const {id,n} of rows)map[id]=(map[id]||0)+n}
function g199Plan(s=G199){
 const exact={},extra={};let coins=0,p=1;
 for(let target=s.start+1;target<=s.target;target++){
  const step=g199Step(s.type,s.grade,target,g199SelectedCats(s));coins+=step.coins;p*=step.chance/100;
  g199Add(exact,step.exact);g199Add(extra,step.extra);
 }
 return {coins,p,exact,extra,tries:s.target-s.start};
}
function g199Simulate(s=G199,rng=Math.random,limit=2000){
 const exact={},extra={};let level=s.start,coins=0,tries=0,stones=0,kind='limit';
 const cats=g199SelectedCats(s),log=[];
 while(level<s.target&&tries<limit){
  const step=g199Step(s.type,s.grade,level+1,cats),before=level,r=g199Roll(step,s.guard,rng);
  coins+=step.coins;tries++;g199Add(exact,step.exact);g199Add(extra,step.extra);
  if(r.used)stones++;
  log.push({from:before,to:r.level,kind:r.kind});if(log.length>5)log.shift();
  if(r.kind==='break'){kind='break';level=null;break}
  level=r.level;if(level>=s.target){kind='success';break}
 }
 if(stones&&s.guard!=='none')exact[s.guard==='hold'?g199Hold(s.grade):REFINE199.hard.guard]=stones;
 return {kind,level,coins,tries,exact,extra,stones,log};
}
// Neutral category symbols when an exact verified game item sprite is absent.
function g205ItemIcon(kind,cls='r205-item-icon'){
 if(kind==='none')return '<span class="r205-no-stone" aria-hidden="true"></span>';
 if(!['guard','hold','oil','tea','coal'].includes(kind))return '';
 return '<span class="'+cls+' r205-symbol r205-symbol-'+kind+'" aria-hidden="true"></span>';
}
function g199Icon(id){
 const p=g199Mat(id).icon;
 if(p)return '<img class="r199-mat-img" src="'+esc(p)+'" alt="" width="24" height="24" loading="lazy" decoding="async">';
 const kind=id===REFINE199.hard.guard?'guard':Object.hasOwn(REFINE199.hard.hold,id)?'hold':REFINE199.hard.cat[id]?.kind;
 return g205ItemIcon(kind,'r199-mat-img r205-item-icon');
}
function g199Recipe(id){
 const m=g199Mat(id),r=m.recipe;
 if(!r&&!m.from[0]&&!m.from[1])return '';
 return '<details class="r199-recipe"><summary>'+g199T('วิธีหา / สูตรทำ','How to obtain / recipe')+'</summary>'+
  (m.from[0]||m.from[1]?'<p>'+esc(g199P(m.from))+'</p>':'')+
  (r?'<p>'+g199T('ผลิตที่เตาหลอม','Craft at smelter')+' · '+esc(g199P(G199_SKILLS[r.skill]||[r.skill,r.skill]))+' Lv. '+r.lv+'</p><ul>'+
   r.ingredients.map(([id,pair,n])=>'<li>'+esc(g199P(pair))+' ×'+g199N(n)+'</li>').join('')+'</ul><p>'+g199T('ค่าใช้จ่ายต่อสูตร','Craft fee')+' '+g199N(r.coins)+' G · '+g199T('ได้','Yields')+' ×'+r.n+'</p>':'')+'</details>';
}
function g199MatRow(id,n,approx=false,recipe=false){
 return '<div class="r199-material">'+g199Icon(id)+'<div class="r199-mat-copy"><span>'+esc(g199Name(id))+'</span>'+
 (recipe?g199Recipe(id):'')+'</div><b class="'+(approx?'r199-est':'')+'">'+(approx?'≈ ':'')+'×'+g199N(n)+'</b></div>';
}
function g199MapRows(map,approx=false){return Object.entries(map).map(([id,n])=>g199MatRow(id,n,approx)).join('')}
function g199ExtraNote(){return '<p class="r199-caution">'+g199T('ตั้งแต่ +6 วิกิระบุวัสดุเสริมตามมูลค่า 1/3 ของวัสดุหลัก จำนวน ≈ คำนวณโดยปัดขึ้น ยังไม่ได้ยืนยันสูตรปัดเศษในเกม','From +6, the wiki describes extra goods worth 1/3 of the main material. ≈ counts use ceiling rounding; the exact in-game rounding is unverified.')+'</p>'}
function g199StepButtons(s,cats){
 return '<div class="r199-steps" role="group" aria-label="'+g199T('ดูแต่ละขั้น','Preview each refine level')+'">'+Array.from({length:10},(_,i)=>{
 const n=i+1,p=g199Step(s.type,s.grade,n,cats).chance;
 return '<button type="button" data-r199-target="'+n+'" aria-pressed="'+(s.target===n)+'" class="'+(s.target===n?'active':'')+'"><span>+'+n+'</span><small>'+g199Pct(p)+'</small></button>';
 }).join('')+'</div>';
}
function g199Protection(s){
 const t=g199T,hold=g199Hold(s.grade),guard=REFINE199.hard.guard;
 // A single-line choice; full item names and rules remain accessible.
 const opts=[['none',t('ไม่ใช้','None'),t('ไม่ใช้หินป้องกัน','No protection')],['guard',t('กันแตก','Guard'),g199Name(guard)],['hold',t('คงขั้น','Hold'),g199Name(hold)]];
 const activeNote=s.guard==='none'?t('พลาดแล้วอาจแตกหรือตกขั้น','Failure can break or downgrade.'):s.guard==='guard'?t('ไม่แตก แต่ตกขั้นได้ · หินเสียเมื่อช่วยไว้','No break; can drop. Stone used only when it saves.'):t('G'+s.grade+' · ไม่แตก ไม่ตกขั้น · หินเสียเมื่อช่วยไว้','G'+s.grade+' · No break or drop. Used only when it saves.');
 return '<div class="r201-protection"><h4>'+t('หินป้องกัน','Protection')+'</h4><div class="r199-protect" role="group" aria-label="'+t('เลือกหินป้องกัน','Select protection')+'">'+opts.map(([id,name,full])=>'<button type="button" data-r199-guard="'+id+'" aria-pressed="'+(s.guard===id)+'" aria-label="'+esc(full)+'" title="'+esc(full)+'" class="'+(s.guard===id?'active':'')+'">'+(id==='none'?g205ItemIcon(id):g199Icon(id==='guard'?guard:hold))+'<span>'+esc(name)+'</span></button>').join('')+'</div>'+
 '<p class="r199-note r203-guard-note">'+esc(activeNote)+'</p>'+
 (s.guard!=='none'?g199Recipe(s.guard==='hold'?hold:guard):'')+
 '<details class="r199-subdetail r201-catalysts" data-r199-fold="catalysts"><summary>'+t('ตัวเร่งโอกาส','Success catalysts')+' <small>'+s.cats.size+' / 3</small></summary><div class="r199-catalysts">'+['oil','tea','coal'].map(kind=>{
  const id=g199Cat(kind,s.grade),c=REFINE199.hard.cat[id];
  return '<div class="r199-cat"><label><input type="checkbox" data-r199-cat="'+kind+'" '+(s.cats.has(kind)?'checked':'')+'>'+g199Icon(id)+'<span>'+esc(g199Name(id))+'</span><b>+'+g199N(c.k*100)+'%</b></label>'+
    (s.cats.has(kind)?g199Recipe(id):'')+'</div>';
 }).join('')+'</div><details class="r203-cat-help" data-r199-fold="cat-help"><summary>'+t('ใช้ชนิดละ 1/ครั้ง · วิธีคิด','1 each per try · How it works')+'</summary><p class="r199-note">'+t('ตัวเร่งเพิ่มเป็นสัดส่วนของโอกาสพื้นฐาน รวมกันได้ ไม่ใช่บวกเปอร์เซ็นต์ตรง ๆ · สูงสุด 95%','Catalyst bonuses add relative to the base chance, not percentage points. Cap 95%.')+'</p></details></details></div>';
}
function g201RiskMini(step,guard){
 const t=g199T,r=g199Risks(step,guard);
 return '<div class="r201-risks" aria-label="'+t('โอกาสต่อการตีครั้งถัดไป','Outcome chances for the next try')+'">'+
 [['break',t('แตก','Break')],['down',t('ตกขั้น','Downgrade')],['stay',t('คงขั้น','Unchanged')]].map(([k,n])=>'<div class="r201-risk-'+k+'"><small>'+n+'</small><b>'+g199Pct(r[k]*100)+'</b></div>').join('')+'</div>';
}
function g201TrialTotals(s){
 if(!s.simCount)return '';
 return '<details class="r199-subdetail r201-trial-total" data-r199-fold="trial-total"><summary>'+g199T('วัตถุดิบที่ใช้สะสม','Total materials used')+'</summary>'+
  g199MapRows(s.simExact||{})+(Object.keys(s.simExtra||{}).length?g199MapRows(s.simExtra,true)+g199ExtraNote():'')+'</details>';
}
function g199RisksHTML(step,guard){
 const risks=g199Risks(step,guard),r=g199RawFailed();
 const list=[['success',g199T('สำเร็จ','Success')],['break',g199T('ของแตก','Destroyed')],['down',g199T('ตกขั้นจริง','Downgraded')],['stay',g199T('คงขั้นเดิม','Unchanged')]];
 return '<h4>'+g199T('ผลลัพธ์ของขั้นที่เลือก','Selected level outcomes')+' +'+step.target+'</h4><div class="r199-risk-list">'+list.map(([k,label])=>'<div class="r199-risk r199-'+k+'"><span>'+label+'</span><div class="r199-bar"><i style="width:'+Math.max(0,Math.min(100,risks[k]*100))+'%"></i></div><b>'+g199Pct(risks[k]*100)+'</b></div>').join('')+'</div>'+
 '<details class="r199-subdetail" data-r199-fold="risk"><summary>'+g199T('ดูอัตราเมื่อพลาด (ไม่ใส่หิน)','Conditional failure rates (no stone)')+'</summary><div class="r199-raw">'+
 [['break',g199T('แตก','Break')],['one',g199T('ลด 1 ขั้น','−1 level')],['two',g199T('ลด 2 ขั้น','−2 levels')],['stay',g199T('คงขั้น','Unchanged')]].map(([k,label])=>'<div><b>'+g199Pct(r[k]*100)+'</b><small>'+label+'</small></div>').join('')+
 '</div><p class="r199-note">'+g199T('เกมแสดงสัดส่วนในบรรดาครั้งที่พลาด ไม่ใช่โอกาสแตกต่อการตีหนึ่งครั้ง · ลดได้ไม่ต่ำกว่า +0','The game shows conditional failure outcomes, not risk across all attempts. Levels cannot go below +0.')+'</p></details>'+
 (guard==='guard'?'<p class="r199-note">'+g199T('แบบจำลองให้หินกันแตกสกัดผล “แตก” และคงขั้นนั้นไว้ ส่วนผลตกขั้นยังเกิดได้','Model: Anti-Break changes a break to unchanged; downgrade rolls still apply.')+'</p>':'');
}
function g199AllSteps(s,cats){
 return '<details class="r199-subdetail r199-all" data-r199-fold="all"><summary>'+g199T('ตารางวัตถุดิบและเหรียญทั้ง 10 ขั้น','All 10 levels: materials and coins')+'</summary><div class="r199-table">'+Array.from({length:10},(_,i)=>{
 const step=g199Step(s.type,s.grade,i+1,cats);
 const primary=step.exact.filter(x=>!REFINE199.hard.cat[x.id]).map(x=>g199Name(x.id)+' ×'+g199N(x.n)).join(' · ');
 return '<button type="button" data-r199-target="'+(i+1)+'" class="r199-table-row'+(s.target===i+1?' active':'')+'"><span>+'+(i+1)+'</span><b>'+g199Pct(step.chance)+'</b><span>'+g199N(step.coins)+' G</span><small>'+esc(primary)+(step.extra.length?' · '+g199T('มีวัสดุเสริม ≈','+ estimated extras'):'')+'</small></button>';
 }).join('')+'</div></details>';
}
function g199PlanHTML(s){
 const plan=g199Plan(s);
 return '<details class="r199-subdetail r199-plan" data-r199-fold="plan" open><summary>'+g199T('แผนจาก','Plan from')+' +'+s.start+' → +'+s.target+'</summary><div class="r199-summary"><div><small>'+g199T('ค่าเหรียญเมื่อผ่านรวดเดียว','Coins, no failed tries')+'</small><b>'+g199N(plan.coins)+' G</b></div><div><small>'+g199T('โอกาสผ่านรวดเดียว','All first-try success')+'</small><b>'+g199Pct(plan.p*100)+'</b></div></div><p class="r199-note">'+g199T('รวมเฉพาะกรณีผ่านทุกขั้นครั้งแรก ไม่ใช่งบรับประกัน · ยังไม่รวมต้นทุนซื้อหรือทำวัสดุ','One successful try per level, not a guaranteed budget. Excludes buying or crafting materials.')+'</p>'+
 '<div class="r199-material-list">'+g199MapRows(plan.exact)+'</div>'+
 (Object.keys(plan.extra).length?'<h5>'+g199T('วัสดุเสริมโดยประมาณ','Estimated extra goods')+'</h5><div class="r199-material-list">'+g199MapRows(plan.extra,true)+'</div>'+g199ExtraNote():'')+'</details>';
}
/* One interactive item, separate from the target-planning table. */
let g200Audio=null,g200Timers=[];
function g200SoundOn(){try{return localStorage.getItem('camp-refine-sound')!=='off'}catch{return true}}
function g200SoundToggle(){try{const off=g200SoundOn();localStorage.setItem('camp-refine-sound',off?'off':'on');if(off)g206StopVoices()}catch{}}
function g200MotionOn(){
 if(typeof document==='undefined')return false;
 return (typeof motionEnabled==='undefined'||motionEnabled)&&!document.hidden&&document.hasFocus()&&
  (typeof reducedMotion==='undefined'||!reducedMotion.matches)&&
  (typeof matchMedia==='undefined'||!matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function g200ClearTimers(){for(const id of g200Timers)clearTimeout(id);g200Timers=[]}
function g200PrepareAudio(){
 if(!g200SoundOn()||typeof window==='undefined')return;
 try{
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C)return;
  if(!g200Audio||g200Audio.state==='closed')g200Audio=new C();
  if(g200Audio.state==='suspended')g200Audio.resume().catch(()=>{});
 }catch{}
}
function g200Strike(second=false){
 if(!g200SoundOn()||!g200Audio||g200Audio.state!=='running'||typeof document==='undefined'||document.hidden||
    !document.hasFocus()||!main.querySelector('[data-r199-lab]')?.open)return;
 try{
  const ctx=g200Audio,now=ctx.currentTime;
  // Short, quiet, original synthesized metallic ring; no downloaded effects.
  for(const [freq,amp,decay] of [[170,.019,.11],[510,.038,.24],[1117,.025,.19],[1790,.014,.12],[2620,.009,.08]]){
   const osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type='sine';osc.frequency.value=freq*(second?1.12:1);
   gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(amp,now+.004);
   gain.gain.exponentialRampToValueAtTime(.0001,now+decay);
   osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+decay+.02);
   osc.onended=()=>{osc.disconnect();gain.disconnect()};
  }
 }catch{}
}
// Original synthesized result effects. Success keeps the previous chime exactly.
let g206Voices=new Set();
function g206StopVoices(){
 for(const voice of [...g206Voices]){try{voice.stop()}catch{}}
}
function g206Tone(ctx,now,[freq,delay,amp,decay,end=freq,type='sine',attack=.012]){
 const osc=ctx.createOscillator(),gain=ctx.createGain(),at=now+delay;
 osc.type=type;osc.frequency.setValueAtTime(freq,at);
 if(end!==freq)osc.frequency.exponentialRampToValueAtTime(end,at+decay*.88);
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(amp,at+attack);gain.gain.exponentialRampToValueAtTime(.0001,at+decay);
 osc.connect(gain);gain.connect(ctx.destination);g206Voices.add(osc);
 osc.onended=()=>{g206Voices.delete(osc);osc.disconnect();gain.disconnect()};
 osc.start(at);osc.stop(at+decay+.02);
}
function g203ResultSfx(result){
 // A distinct audible cue for every actual result; never replay on a re-render.
 if(!g200SoundOn()||!g200MotionOn()||!g200Audio||g200Audio.state!=='running'||!main.querySelector('[data-r199-lab]')?.open)return;
 const kind=result.kind;
 if(!['success','stay','down','break'].includes(kind))return;
 try{
  const ctx=g200Audio,now=ctx.currentTime;
  g206StopVoices();
  let tones;
  if(kind==='success'){
   tones=[[660,0,.024,.19],[880,.065,.022,.23],[1320,.13,.016,.3]];
  }else if(kind==='break'){
   // Brittle metal snap, then a long, lower descending minor-color lament.
   // Brief inharmonic partials suggest debris without a loud noise burst.
   tones=[[1170,0,.034,.065,510,'triangle',.003],[2060,.008,.018,.055,820,'sine',.002],[730,.035,.027,.095,310,'triangle',.004],
    [294,.075,.044,.32,247,'triangle'],[247,.22,.035,.4,196,'sine'],[196,.39,.041,.56,131,'triangle'],[131,.53,.029,.65,88,'sine']];
  }else if(kind==='down'){
   // A more pronounced descending "piu" and soft low note when a level is lost.
   tones=[[560,0,.034,.36,190,'triangle',.008],[330,.02,.017,.32,115,'sine'],[185,.22,.023,.36,105,'sine']];
  }else{
   // Unchanged / missed: quick hollow falling slide, never a success chime.
   tones=[[650,0,.032,.29,205,'triangle',.006],[340,.035,.014,.25,140,'sine']];
   if(result.stone)tones.push([520,.25,.012,.17,470,'sine']);
  }
  for(const tone of tones)g206Tone(ctx,now,tone);
 }catch{}
}
function g200ResetSingle(s=G199){s.simLevel=null;s.simBroken=false;s.simCount=0;s.simCoins=0;s.simExact={};s.simExtra={};s.result=null;s.fxFresh=false}
function g200Current(s=G199){return s.simLevel===null?s.target-1:s.simLevel}
function g200Next(s=G199){
 const level=g200Current(s);
 return s.simBroken||level>=10?null:g199Step(s.type,s.grade,level+1,g199SelectedCats(s));
}
function g200SingleResult(s=G199,rng=Math.random){
 const next=g200Next(s);if(!next)return null;
 const result=g199Roll(next,s.guard,rng);
 const exact={},extra={};
 g199Add(exact,next.exact);g199Add(extra,next.extra);
 const stone=result.used?(s.guard==='hold'?g199Hold(s.grade):REFINE199.hard.guard):null;
 if(stone)exact[stone]=(exact[stone]||0)+1;
 return {...result,single:true,from:next.target-1,target:next.target,coins:next.coins,exact,extra,stone};
}
function g200ApplySingle(s,r){
 if(!r.single)return;
 s.simLevel=r.level===null?r.from:r.level;s.simBroken=r.kind==='break';s.simCount++;s.simCoins+=r.coins;
 s.simExact||={};s.simExtra||={};
 for(const [id,n] of Object.entries(r.exact||{}))s.simExact[id]=(s.simExact[id]||0)+n;
 for(const [id,n] of Object.entries(r.extra||{}))s.simExtra[id]=(s.simExtra[id]||0)+n;
}
function g200OutcomeLabel(kind){
 const t=g199T;
 return {success:t('ตีบวกสำเร็จ!','Refine success!'),break:t('อุปกรณ์แตก','Item destroyed'),down:t('ตกขั้น','Downgraded'),stay:t('คงขั้นเดิม','Unchanged'),limit:t('หยุดที่ขีดจำกัด','Attempt limit')}[kind]||'';
}
function g200Stage(){
 const t=g199T,s=G199,r=s.result,p=s.pending,next=g200Next(s),level=g200Current(s),busy=!!p;
 const mode=busy?'working':r?r.kind:'idle';
 const fx=!busy&&r&&s.fxFresh?' r203-reveal'+(r.stone?' r203-protected':''):'';
 const top=busy?(p.action==='once'?t('กำลังตีบวก…','Refining…'):t('กำลังจำลองเส้นทาง…','Simulating path…')):r?(r.stone?t('หินป้องกันทำงาน!','Protection activated!'):g200OutcomeLabel(r.kind)):t('เตรียมอุปกรณ์','Ready to refine');
 const number=busy?'+'+p.from+' → +'+p.target:r?(r.level===null?'×':'+'+r.level):'+'+level;
 const hint=busy?(p.action==='once'?t('ค้อนกำลังลงทั่ง','Hammer striking the anvil'):t('จำลองหลายขั้น','Multiple steps')):r?(r.stone?t('ใช้','Used')+' '+g199Name(r.stone)+' ×1':r.single?t('ผลการตีครั้งล่าสุด','Latest refine result'):t('ผลจำลองเส้นทาง','Path simulation result')):t('ขั้นปัจจุบันของการทดลอง','Current trial level');
 const sound=g200SoundOn();
 return '<section class="r200-forge" aria-label="'+t('ทดลองตีบวก','Refine trial')+'">'+
  '<div class="r200-forge-stage r200-'+mode+fx+'"><div class="r200-forge-art" aria-hidden="true"><div class="r200-art-inner"><img class="r201-anvil" src="refine-art/'+(mode==='break'?'anvil-broken.webp':'anvil.webp')+'" alt="" width="240" height="164" decoding="async"><div class="r201-hot-glow"></div><img class="r200-hammer r201-hammer" src="refine-art/hammer.webp" alt="" width="240" height="110" decoding="async"><div class="r203-impact-ring"></div><div class="r203-impact-flare"></div><div class="r200-sparks">'+('<i></i>'.repeat(14))+'</div><div class="r201-victory-star"></div><div class="r203-win-ring"></div>'+(mode==='break'?'<div class="r205-ash"><i></i><i></i><i></i></div>':(mode==='stay'||mode==='down')?'<div class="r206-fizzle"><i></i><i></i><i></i></div>':'')+'</div></div>'+
  '<div class="r200-forge-status" role="status" aria-live="polite"><small>'+top+'</small><strong>'+number+'</strong><span>'+hint+'</span></div></div>'+
  g199Protection(s)+
  '<div class="r200-next">'+(next?'<span>'+t('ตีต่อ','Next try')+' <b>+'+level+' → +'+(level+1)+'</b></span><span class="r205-next-chance">'+t('สำเร็จ','Success')+' <b>'+g199Pct(next.chance)+'</b> · '+g199N(next.coins)+' G</span>':s.simBroken?'<span>'+t('ของแตกแล้ว เริ่มใหม่เพื่อตีอีกครั้ง','Item destroyed. Reset to try again.')+'</span>':'<span>'+t('อุปกรณ์ถึง +10 แล้ว','Item reached +10.')+'</span>')+'</div>'+
  (next?g201RiskMini(next,s.guard):'')+
  '<div class="r199-actions r200-actions"><button type="button" data-r199-action="once" '+(busy||!next?'disabled':'')+'>'+ (busy?t('กำลังตีบวก…','Refining…'):next?t('ทดลองตีบวก','Try refine')+' +'+(level+1):t('ทดลองตีบวก','Try refine'))+'</button><button type="button" data-r199-action="route" '+(busy?'disabled':'')+'>'+t('จำลองถึงเป้า','Simulate to target')+'<small>+'+s.start+' → +'+s.target+'</small></button></div>'+
  '<div class="r200-options"><button type="button" data-r199-action="reset" '+(busy?'disabled':'')+'>'+t('เริ่มใหม่','Reset trial')+'</button><button type="button" data-r199-action="sound" aria-pressed="'+sound+'">'+t('เสียง','Sound')+' '+(sound?t('เปิด','On'):t('ปิด','Off'))+'</button>'+
  (s.simCount?'<small>'+t('ตีแล้ว','Attempts')+' '+g199N(s.simCount)+' · '+g199N(s.simCoins)+' G</small>':'')+'</div>'+g201TrialTotals(s)+'</section>';
}
function g200Finish(){
 if(!G199.pending)return;
 g200ClearTimers();
 const {result,action}=G199.pending;G199.pending=null;
 if(action==='once')g200ApplySingle(G199,result);
 G199.result=result;G199.fxFresh=g200MotionOn();
 g203ResultSfx(result);
 window.OddHoursHaptics?.refineResult(result.kind);
 g199Refresh(action==='route'?'[data-r199-action="route"]':!G199.simBroken&&g200Current()<10?'[data-r199-action="once"]':'[data-r199-action="reset"]');
}
function g200Begin(action){
 if(G199.pending)return;
 const result=action==='once'?g200SingleResult():g199Simulate();
 if(!result)return;
 G199.result=null;G199.fxFresh=false;
 // Store the roll exactly once, but do not display/publish it until the hit sequence ends.
 G199.pending={action,result,from:action==='once'?result.from:G199.start,target:action==='once'?result.target:G199.target};
 if(!g200MotionOn()){g200Finish();return}
 g200PrepareAudio();
 g199Refresh();
 // The original CSS hammer reaches the anvil at 29% and 68% of a 1.9s cycle.
 g200Timers.push(setTimeout(()=>g200Strike(false),551));
 g200Timers.push(setTimeout(()=>g200Strike(true),1292));
 g200Timers.push(setTimeout(g200Finish,1900));
}
function g199ResultHTML(){
 const r=G199.result;if(!r)return '';
 return '<div class="r199-result r199-result-'+r.kind+'">'+
 (r.tries?'<p>'+g199T('จำนวนครั้ง','Attempts')+' '+g199N(r.tries)+' · '+g199T('ค่าเหรียญ','Coins')+' '+g199N(r.coins)+' G</p><details class="r199-subdetail"><summary>'+g199T('วัสดุที่ใช้ในการสุ่มรอบนี้','Materials used in this simulation')+'</summary>'+g199MapRows(r.exact)+(Object.keys(r.extra).length?g199MapRows(r.extra,true)+g199ExtraNote():'')+'</details>':'<p>'+g199T('ใช้เหรียญ','Coins used')+' '+g199N(r.coins||0)+' G'+(r.used?' · '+g199T('ใช้หินป้องกัน 1 ชิ้น','1 protection stone used'):'')+'</p>')+
 (r.tries&&r.log?.length?'<small>'+g199T('ผลล่าสุด','Last rolls')+' '+r.log.map(x=>'+'+x.from+' → '+(x.to===null?'×':'+'+x.to)).join(' · ')+'</small>':'')+'</div>';
}
function g199LabHTML(){
 const s=G199,t=g199T,cats=g199SelectedCats(s),step=g199Step(s.type,s.grade,s.target,cats);
 return '<div class="r199-lab" '+(s.pending?'data-r200-busy':'')+'><p class="r199-intro">'+t('ลองดูขั้นถัดไปก่อนลงเงินจริงในเกม เลือกประเภท เกรด และระดับที่อยากไปถึง','Preview future levels without spending in-game coins. Choose a gear type, grade and target.')+'</p>'+
 '<div class="r199-fields"><label>'+t('ประเภทอุปกรณ์','Equipment type')+'<select data-r199-field="type">'+Object.entries(G199_TYPES).map(([id,pair])=>'<option value="'+id+'" '+(s.type===id?'selected':'')+'>'+esc(g199P(pair))+'</option>').join('')+'</select></label><div class="r199-field-grid"><label>'+t('เกรดอุปกรณ์','Gear grade')+'<select data-r199-field="grade">'+G199_GRADE.map((label,i)=>'<option value="'+(i+1)+'" '+(s.grade===i+1?'selected':'')+'>G'+(i+1)+' · '+label+'</option>').join('')+'</select></label><label>'+t('เริ่มจาก','Starting level')+'<select data-r199-field="start">'+Array.from({length:10},(_,i)=>'<option value="'+i+'" '+(s.start===i?'selected':'')+'>+'+i+'</option>').join('')+'</select></label></div></div>'+
 '<h4>'+t('เลือกขั้นที่อยากดู','Preview target level')+'</h4>'+g199StepButtons(s,cats)+
 '<div class="r199-hero"><div><small>'+t('โอกาสสำเร็จ','Success chance')+'</small><strong>'+g199Pct(step.chance)+'</strong><small>+'+(s.target-1)+' → +'+s.target+(cats.length?' · '+t('พื้นฐาน','Base')+' '+g199Pct(step.base):'')+'</small></div><div><small>'+t('เหรียญต่อครั้ง','Coins per try')+'</small><b>'+g199N(step.coins)+' G</b></div></div>'+
 '<h4>'+t('วัตถุดิบต่อครั้ง','Materials per try')+'</h4><div class="r199-material-list">'+step.exact.map(x=>g199MatRow(x.id,x.n,false,true)).join('')+'</div>'+
 (step.extra.length?'<h5>'+t('วัสดุเสริมโดยประมาณ','Estimated extra goods')+'</h5><div class="r199-material-list">'+step.extra.map(x=>g199MatRow(x.id,x.n,true,true)).join('')+'</div>'+g199ExtraNote():'')+
 '<h4>'+t('ลงมือตีบวก','Try refining')+'</h4>'+g200Stage()+'<p class="r199-note">'+t('ใช้ผลสุ่มจริงในการทดลอง ตีต่อจากขั้นที่ได้ หรือเริ่มใหม่ได้เสมอ · ไม่เชื่อมต่อเกม','Each trial uses a random outcome. Continue from the resulting level or reset. No game connection.')+'</p>'+g199ResultHTML()+
 g199RisksHTML(step,s.guard)+g199PlanHTML(s)+g199AllSteps(s,cats)+
 '<div class="r199-source"><small>'+t('ข้อมูล Wiki วันที่ 19 ธ.ค. 2026 · ฤดูกาล 2','Wiki snapshot · 19 Dec 2026 · Season 2')+'</small><p>'+t('ตารางหลักตรงกับข้อมูลที่มี อุปกรณ์พิเศษอาจใช้สูตรต่างกัน/มีวัสดุเฉพาะบอส ตรวจหน้าตีบวกจริงก่อนใช้ของ · สัญลักษณ์หินและตัวเร่งใช้แทนประเภทเมื่อไม่มีรูปจริง','Base tables follow the available data. Special equipment may have different recipes or boss materials. Check the real game before spending. Category symbols are used only when verified item art is unavailable.')+'</p><a href="https://play.nightcamp.app/wiki/systems.html" target="_blank" rel="noopener noreferrer">'+t('ดูระบบตีบวกใน Wiki','Official refining guide')+' ↗</a></div></div>';
}
function g199LabCard(){
 return '<details class="g151-group r199-card" data-r199-lab '+(G199.open?'open':'')+'><summary><span class="g151-group-label"><svg class="g151-journey-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 6 4-4 7 7-4 4-3-3-9 9-2-2 9-9z"/><path d="M21 16v5m-2.5-2.5h5"/></svg><span><strong>'+g199T('ร้านตีบวกป๋าหมูหริ่ง','Papa Moo’s Refinery')+'</strong><small>'+g199T('Refine Lab · ทดลองตีบวก +1 ถึง +10','Refine Lab · Preview +1 to +10')+'</small></span></span><i class="g150-chevron" aria-hidden="true"></i></summary><div class="r199-content">'+(G199.open?g199LabHTML():'')+'</div></details>';
}
function g199Refresh(focus){
 const card=main.querySelector('[data-r199-lab]');if(!card)return;
 const root=card.querySelector('.r199-content');if(!root)return;
 const folds=new Map([...root.querySelectorAll('[data-r199-fold]')].map(el=>[el.dataset.r199Fold,el.open]));root.innerHTML=g199LabHTML();G199.fxFresh=false;for(const el of root.querySelectorAll('[data-r199-fold]'))if(folds.has(el.dataset.r199Fold))el.open=folds.get(el.dataset.r199Fold);if(G199.pending)for(const el of root.querySelectorAll('[data-r199-field],[data-r199-cat],[data-r199-target],[data-r199-guard]'))el.disabled=true;if(focus)root.querySelector(focus)?.focus({preventScroll:true});
}
function g199OpenLab(){
 const card=main.querySelector('[data-r199-lab]');if(!card)return;
 G199.open=true;card.open=true;g199Refresh();card.querySelector('summary')?.scrollIntoView({block:'start'});
}
main.addEventListener('toggle',e=>{
 const card=e.target;if(!card.matches?.('[data-r199-lab]')||!main.contains(card))return;
 G199.open=card.open;if(!card.open){g206StopVoices();if(G199.pending)g200Finish();}if(card.open&&!card.querySelector('.r199-lab'))g199Refresh();
},true);
main.addEventListener('change',e=>{
 const el=e.target;if(!el.closest?.('[data-r199-lab]'))return;if(G199.pending){g199Refresh();return}
 const k=el.dataset.r199Field,kind=el.dataset.r199Cat;
 if(k==='type'&&Object.hasOwn(G199_TYPES,el.value))G199.type=el.value;
 else if(k==='grade'&&[1,2,3,4].includes(+el.value))G199.grade=+el.value;
 else if(k==='start'&&Number.isInteger(+el.value)&&+el.value>=0&&+el.value<=9){G199.start=+el.value;if(G199.target<=G199.start)G199.target=G199.start+1}
 else if(['oil','tea','coal'].includes(kind)){el.checked?G199.cats.add(kind):G199.cats.delete(kind)}
 else return;
 if(k)g200ResetSingle();g199Refresh(k?'[data-r199-field="'+k+'"]':'[data-r199-cat="'+kind+'"]');
});
main.addEventListener('click',e=>{
 const jump=e.target.closest?.('[data-r199-open]');if(jump){g199OpenLab();return}
 const b=e.target.closest?.('button[data-r199-target],button[data-r199-guard],button[data-r199-action]');if(!b||!b.closest('[data-r199-lab]'))return;
 const n=+b.dataset.r199Target,guard=b.dataset.r199Guard,action=b.dataset.r199Action;
 if(action==='sound'){g200SoundToggle();if(!G199.pending)g199Refresh('[data-r199-action="sound"]');else{b.setAttribute('aria-pressed',String(g200SoundOn()));b.textContent=g199T('เสียง','Sound')+' '+(g200SoundOn()?g199T('เปิด','On'):g199T('ปิด','Off'))}return;}
 if(G199.pending)return;
 if(Number.isInteger(n)&&n>=1&&n<=10){G199.target=n;G199.start=Math.min(G199.start,n-1);g200ResetSingle();g199Refresh((b.classList.contains('r199-table-row')?'.r199-table-row':'')+'[data-r199-target="'+n+'"]')}
 else if(['none','guard','hold'].includes(guard)){G199.guard=guard;g199Refresh('[data-r199-guard="'+guard+'"]')}
 else if(action==='once'||action==='route'){g200Begin(action)}
 else if(action==='reset'){g200ResetSingle();g199Refresh('[data-r199-action="once"]')}
});

if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('visibilitychange',()=>{if(document.hidden){g206StopVoices();if(G199.pending)g200Finish()}});
 if(typeof window!=='undefined')window.addEventListener('blur',()=>{g206StopVoices();if(G199.pending)g200Finish()});
 if(typeof reducedMotion!=='undefined')reducedMotion.addEventListener('change',()=>{if(G199.pending&&!g200MotionOn())g200Finish()});
 main.addEventListener('click',e=>{if(e.target.closest?.('[data-motion-toggle]')&&G199.pending&&!g200MotionOn())g200Finish()});
}
