(() => {
  const links=[...document.querySelectorAll('a[data-reel-open]')];
  links.forEach(a=>{const duration=a.querySelector('.erc-reel-time')?.textContent.trim();if(duration)a.setAttribute('aria-label', 'Reproducir '+(a.dataset.title||'microlección ERC')+' · '+duration)});
  if(!links.length||!('HTMLDialogElement' in window))return;
  let dialog,video,heading,description,course,booking,error,opener,current,placement,maxProgress=0,started=false;
  const track=(event,extra={})=>window.ercTrack?.(event,{video_id:current||'',placement:placement||location.pathname,...extra});
  function build(){
    dialog=document.createElement('dialog');dialog.className='erc-reel-dialog';dialog.setAttribute('aria-labelledby','erc-reel-dialog-title');
    dialog.innerHTML='<div class="erc-reel-dialog-inner"><button type="button" class="erc-reel-dialog-close" aria-label="Cerrar video">×</button><div class="erc-reel-player"><video controls playsinline preload="none" aria-label="Video de ERC Academy"></video></div><div class="erc-reel-dialog-copy"><p>Microlecciones ERC</p><h2 id="erc-reel-dialog-title"></h2><p class="erc-reel-description"></p><a class="btn erc-reel-dialog-course"></a><a class="btn outline erc-reel-dialog-book" href="https://calendar.app.google/dT9HURDSafqhZkSd6" target="_blank" rel="noopener noreferrer">Reserva tu clase gratis ↗</a><p class="erc-reel-error" hidden>No se pudo cargar el video. Intenta abrir el archivo directamente.</p></div></div>';
    document.body.append(dialog);video=dialog.querySelector('video');heading=dialog.querySelector('h2');description=dialog.querySelector('.erc-reel-description');course=dialog.querySelector('.erc-reel-dialog-course');booking=dialog.querySelector('.erc-reel-dialog-book');error=dialog.querySelector('.erc-reel-error');
    dialog.querySelector('button').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    dialog.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load();opener?.focus();document.body.style.removeProperty('overflow')});
    video.addEventListener('play',()=>{if(!started){started=true;track('erc_video_play')}});
    video.addEventListener('timeupdate',()=>{if(!Number.isFinite(video.duration)||video.duration<=0)return;const p=Math.floor(video.currentTime/video.duration*4)*25;if(p>=25&&p<100&&p>maxProgress){maxProgress=p;track('erc_video_progress',{percent:p})}});
    video.addEventListener('ended',()=>track('erc_video_complete'));
    video.addEventListener('error',()=>{if(video.getAttribute('src'))error.hidden=false});
    course.addEventListener('click',()=>track('erc_video_course_click'));booking.addEventListener('click',()=>track('erc_video_booking_click'));
  }
  links.forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
    e.preventDefault();if(!dialog)build();
    opener=a;current=a.dataset.reelId;placement=a.dataset.placement||location.pathname;maxProgress=0;started=false;error.hidden=true;
    heading.textContent=a.dataset.title;description.textContent=a.closest('.erc-reel-card')?.querySelector('.erc-reel-copy p:not(.erc-reel-category)')?.textContent||'';
    course.textContent=a.dataset.cta+' ↗';course.href=a.dataset.course;course.dataset.placement=placement;booking.dataset.placement=placement;
    video.poster='/assets/reels/'+current+'.webp';video.src=a.href;dialog.showModal();document.body.style.overflow='hidden';track('erc_video_open');
    video.play().catch(()=>{/* Native controls remain available if autoplay is blocked. */});
  }));
})();
