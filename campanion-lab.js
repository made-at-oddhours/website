(()=>{const tabs=[...document.querySelectorAll('[data-tool]')],frame=document.getElementById('originalApp'),panel=document.getElementById('nativePanel');if(!frame)return;let active='element';
function sync(){if(frame.contentWindow?.showCampanionTool)frame.contentWindow.showCampanionTool(active)}
function select(tab){active=tab.dataset.tool;tabs.forEach(b=>{const on=b===tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});panel.setAttribute('aria-labelledby',tab.id);sync()}
frame.addEventListener('load',sync);tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>select(tab));tab.addEventListener('keydown',e=>{let n=e.key==='ArrowUp'||e.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:e.key==='ArrowDown'||e.key==='ArrowRight'?(i+1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:-1;if(n>=0){e.preventDefault();select(tabs[n]);tabs[n].focus()}})});
})();
