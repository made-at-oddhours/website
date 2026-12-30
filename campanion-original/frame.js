// Render the original card functions in their original Guide page context.
let tool='element';
function showTool(next){
 if(!['element','forge','keyboard'].includes(next))return;
 if(tool==='forge'&&next!==tool){g206StopVoices();if(G199.pending)g200Finish()}
 if(tool==='keyboard'&&next!==tool){g150ClearHeld();g150StopKeyAudio()}
 tool=next;
 G199.open=true;g150HotkeysOpen=true;
 const content=tool==='forge'?g199LabCard():tool==='keyboard'?g150Hotkeys():g213LabHTML();
 main.innerHTML='<div class="guide150-page"><div class="g150-heading camp-page-heading"><div class="camp-page-copy"><h2 class="camp-page-title">Guide</h2><p class="camp-page-sub">'+g150T('คู่มือนักผจญภัย','Adventurer’s handbook')+'</p></div><div class="g150-mascot camp-page-art"><img class="motion-art" data-motion="guide" src="motion/guide.png" alt="" width="90" height="57"></div></div>'+content+'</div>';
 if(tool==='keyboard')g150PaintKeys();
 main.scrollTop=0;
 document.documentElement.lang=state.lang;
 document.getElementById('language').textContent=state.lang==='en'?'TH':'EN';
}
window.showCampanionTool=showTool;
document.getElementById('language').addEventListener('click',()=>{state.lang=state.lang==='en'?'th':'en';showTool(tool)});
showTool(new URLSearchParams(location.search).get('tool')||'element');
