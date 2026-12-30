// Exact element reference data from CAMPANION guide172.js.
const g172t=(th,en)=>g150T(th,en), g172p=a=>esc(g150Text(a));
const g177Atk=[['fire','ไฟ','Fire'],['water','น้ำ','Water'],['wind','ลม','Wind'],['earth','ดิน','Earth'],['shadow','มืด','Shadow'],['holy','ศักดิ์สิทธิ์','Holy'],['poison','พิษ','Poison']];
const g177Stat=[['poison','พิษ','Poison'],['burn','เผา','Burn'],['shock','ช็อต','Shock'],['chill','เย็นเฉียบ','Chill'],['freeze','แข็ง','Freeze'],['curse','คำสาป','Curse'],['none','ไม่ติดอะไร','None']];
const g177Reactions=[
 {a:'fire',s:['freeze'],n:['ไอน้ำระเบิด','Steam Burst'],metric:['×2 ดาเมจฮิต','×2 hit damage'],effect:['ทำให้น้ำแข็งแตก ฮิตนี้แรงสองเท่า และสร้างความเสียหาย 60% ของฮิตที่คูณแล้วแก่ตัวอื่นในรัศมี 130','Breaks freeze. Doubles the hit; nearby targets within radius 130 receive 60% of the doubled damage.']},
 {a:'wind',s:['freeze','chill'],n:['ไฟฟ้าช็อตน้ำแข็ง','Ice Shock'],metric:['ชิ่ง 3 ตัว · 60%','3 jumps · 60%'],effect:['ล้างเย็นเฉียบและทำให้เป้าหมายมึน 0.8 วิ ชิ่งไปอีกสูงสุด 3 ตัวในรัศมี 240 แต่ละตัวรับ 60% ของดาเมจและมึน 0.8 วิ','Removes chill and stuns the target for 0.8 s. Chains to up to three more enemies within radius 240, each taking 60% damage and a 0.8 s stun.']},
 {a:'fire',s:['shock'],n:['โอเวอร์โหลด','Overload'],metric:['ระเบิดหมู่ 80%','80% AoE damage'],effect:['ใช้สถานะช็อตให้หมดเพื่อสร้างระเบิดเพิ่มเติม 80% ของดาเมจ เป้าหมายเดิมและตัวใกล้เคียงในรัศมี 150 โดนดาเมจพร้อมถูกผลัก','Consumes Shock and causes an 80%-damage explosion on the target and nearby enemies within radius 150, knocking them back.']},
 {a:'fire',s:['poison'],n:['พิษลุกไหม้','Poison Combustion'],metric:['×8 ดาเมจพิษต่อจังหวะ','×8 poison tick damage'],effect:['ใช้พิษเดิมให้หมด เป้าหมายทั้งหมดในรัศมี 140 รวมตัวแรก รับดาเมจพิษต่อจังหวะคูณแปด แล้วได้รับพิษใหม่ 3 วิ','Consumes poison. All enemies within radius 140, including the target, take eight times the poison tick damage and gain poison again for 3 s.']},
 {a:'wind',s:['burn'],n:['ไฟลามทุ่ง','Wildfire Spread'],metric:['รัศมี 160','Radius 160'],effect:['ส่งสถานะเผาที่มีอยู่ไปยังมอนตัวอื่นในรัศมี 160 ด้วยชั้นและเวลาที่เหลือเดิม โดยสถานะเผาของเป้าหมายแรกไม่หาย','Copies remaining Burn stacks and duration to other enemies within radius 160 while preserving Burn on the original target.']},
 {a:'water',s:['burn'],n:['หมอกเดือด','Boiling Mist'],metric:['×1.5 ดาเมจเผาที่เหลือ','×1.5 remaining Burn damage'],effect:['นำดาเมจเผาที่เหลือมาคำนวณเป็นความเสียหายทันที 1.5 เท่า แล้วล้างเผา','Deals 1.5 times the remaining Burn damage immediately, then removes Burn.'],chain:true},
 {a:'water',s:['shock'],n:['กระแสนำไฟ','Conductive Current'],metric:['มึน 0.5 วิ · รัศมี 300','0.5 s stun · radius 300'],effect:['เป้าหมายเดิมและศัตรูที่ติดแข็งหรือเย็นเฉียบในรัศมี 300 จะติดช็อตและมึน 0.5 วิ','Applies Shock and a 0.5 s stun to the target and frozen or chilled enemies within radius 300.'],chain:true},
 {a:'holy',s:['curse'],n:['ชำระล้าง','Purification'],metric:['×2 ดาเมจ · ฟื้น HP 5%','×2 damage · heal 5% HP'],effect:['ฮิตนี้แรงสองเท่า สถานะคำสาปหายไป และผู้โจมตีได้รับ HP คืน 5%','Doubles the hit, removes Curse and restores 5% HP to the attacker.']}
];
const g177Apply={
 fire:{s:['เผา','Burn'],p:15,t:4,st:5},water:{s:['เย็นเฉียบ','Chill'],p:50,t:4,st:3},
 wind:{s:['ช็อต','Shock'],p:12,t:3,st:1},earth:{s:['ร้าว','Crack'],p:20,t:5,st:1},
 shadow:{s:['คำสาป','Curse'],p:20,t:6,st:1},holy:{s:['ชำระ','Cleanse'],p:25,t:5,st:1}
};
const g178StatusHelp={
 fire:['ดาเมจต่อเนื่อง','Damage over time'],
 water:['ทำให้เดินช้า · แข็งได้เมื่อมีสกิล/ของรองรับ','Slows movement; freeze requires a skill/item'],
 wind:['เปิดคอมโบโอเวอร์โหลด','Sets up Overload'],
 earth:['ลด DEF มอน 40%','Reduces monster DEF by 40%'],
 shadow:['มอนรับดาเมจเพิ่ม 15% และช้าลง','Target takes 15% more damage and slows'],
 holy:['มอนมืด/อมตะรับดาเมจเพิ่ม 20%','Shadow/Undead take 20% more damage'],
 poison:['ต้องใช้สกิล รูน หรือการ์ดติดพิษ','Requires a poison skill, rune or card']
};
const g185After=[
 ['แข็งหาย','Freeze removed'],
 ['ล้างเย็นเฉียบ · มอนที่โดนชิ่งมึนด้วย','Chill removed · chained targets are stunned'],
 ['ช็อตเดิมหาย · มอนถูกผลัก','Shock consumed · enemies knocked back'],
 ['ใช้พิษเดิม แล้วติดพิษใหม่ 3 วิ','Consumes old Poison, reapplies for 3 s'],
 ['ตัวเดิมยังติดเผา','Original target keeps Burn'],
 ['เผาเดิมหาย','Burn consumed'],
 ['เกิดผลกับตัวหลักและมอนรอบตัวที่เย็น/แข็งเท่านั้น','Only the main target and nearby chilled/frozen enemies are affected'],
 ['คำสาปเดิมหาย','Curse consumed']
];
// Practical setup routes, independent of class; only the water reactions have a class-specific requirement.
const g186Setup=[
 ['โจมตีน้ำให้เย็นเฉียบ 3 ชั้น พร้อมสกิลหรือของที่ทำให้แข็งได้','Water hits to build 3 Chill stacks, plus a freeze-enabling skill/item'],
 ['โจมตีน้ำให้ติดเย็นเฉียบ หรือทำให้แข็ง','Water hits to apply Chill, or inflict Freeze'],
 ['โจมตีธาตุลม หรือใช้รูนสายฟ้าแตกจนติดช็อต','Wind damage or Lightning rune until Shock applies'],
 ['ใช้สกิล รูน หรือการ์ดที่ทำให้ติดพิษ','A skill, rune or card that applies Poison'],
 ['โจมตีธาตุไฟ หรือใช้รูนที่ทำให้ติดเผา','Fire damage or a rune that applies Burn'],
 ['โจมตีธาตุไฟ หรือใช้รูนที่ทำให้ติดเผา','Fire damage or a rune that applies Burn'],
 ['โจมตีธาตุลม หรือใช้รูนสายฟ้าแตกจนติดช็อต','Wind damage or Lightning rune until Shock applies'],
 ['โจมตีธาตุมืด หรือใช้การ์ดที่ทำให้ติดคำสาป','Shadow damage or a card that applies Curse']
];
