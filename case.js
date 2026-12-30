(()=>{
  const root=document.documentElement,button=document.getElementById('themeToggle'),label=document.getElementById('themeText');
  function update(){const dark=root.dataset.theme==='dark';label.textContent=window.oddTranslate(dark?'Light mode':'Dark mode');button.setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' mode');document.querySelector('meta[name=theme-color]').content=dark?'#242424':'#deddd9'}
  button.addEventListener('click',()=>{const action=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('odd-hours-theme',root.dataset.theme)}catch{}update()};if(window.oddHoursTransition)window.oddHoursTransition(action,'THEME');else action()});
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function clock(){const now=new Date();document.querySelectorAll('[data-clock]').forEach(el=>{el.textContent=fmt.format(now);el.dateTime=now.toISOString()})}
  update();clock();setInterval(clock,1000)
})();
