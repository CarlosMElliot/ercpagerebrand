(() => {
  const demo=document.querySelector('.md-demo');
  if (!demo) return;
  const tabs=[...demo.querySelectorAll('[data-step]')], panels=[...demo.querySelectorAll('.md-step')];
  const prev=demo.querySelector('.md-prev'), next=demo.querySelector('.md-next'), progress=demo.querySelector('.md-progress'), audio=demo.querySelector('audio');
  let step=0;
  const show=(n,focus=false)=>{
    if(n<0||n>=panels.length)return;
    step=n;
    if(n!==0)audio.pause();
    panels.forEach((panel,i)=>panel.hidden=i!==n);
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===n)));
    prev.disabled=n===0;
    next.textContent=n===panels.length-1?'Volver a practicar ↻':'Continuar →';
    progress.textContent=(n+1)+' de '+panels.length;
    if(focus)tabs[n].focus({preventScroll:true});
  };
  tabs.forEach((tab,i)=>tab.addEventListener('click',()=>show(i)));
  prev.addEventListener('click',()=>show(step-1,true));
  next.addEventListener('click',()=>show(step===panels.length-1?0:step+1,true));
  demo.querySelector('.md-demo-tabs').hidden=false;
  demo.querySelector('.md-demo-nav').hidden=false;
  show(0);
})();
