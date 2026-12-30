// Original small-scale pixel illustration for the studio's optional support link.
(()=>{
  const cv=document.getElementById('nuggetArt');if(!cv)return;
  const ctx=cv.getContext('2d');if(!ctx)return;
  const root=document.documentElement,host=document.querySelector('.support-section');
  let active=false;
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  function draw(){
    ctx.clearRect(0,0,36,28);
    const dark=root.dataset.theme==='dark', muted=dark?'#a49e88':'#7b7669',cream=dark?'#d0c5a8':'#d4c8a9';
    const edge=dark?'#696351':'#98907c',hot=active?'#d89339':'#b38a54',gold=active?'#f0bf68':'#d2aa72';
    rect(4,24,28,1,edge);
    for(const [x,y,w] of [[6,5,9],[15,3,10],[22,6,8]]){
      rect(x+2,y,w-4,1,hot);rect(x+1,y+1,w-2,1,hot);rect(x,y+2,w,6,hot);
      rect(x+1,y+2,w-2,4,gold);rect(x+2,y+2,2,1,cream);rect(x+3,y+5,1,1,edge);rect(x+w-3,y+4,1,1,edge)
    }
    rect(3,12,30,2,cream);rect(5,14,26,4,muted);rect(7,18,22,4,muted);rect(9,22,18,2,edge);
    rect(7,14,22,2,cream);rect(10,18,16,1,cream);rect(16,17,4,4,edge);
    rect(17,18,2,2,cream);
    if(active){rect(31,4,1,5,'#d8a553');rect(29,6,5,1,'#d8a553')}
  }
  host?.addEventListener('pointerenter',()=>{active=true;draw()});host?.addEventListener('pointerleave',()=>{active=false;draw()});
  host?.addEventListener('focusin',()=>{active=true;draw()});host?.addEventListener('focusout',()=>{active=false;draw()});
  new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['data-theme']});draw();
})();
