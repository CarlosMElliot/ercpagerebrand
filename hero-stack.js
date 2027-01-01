(() => {
  'use strict';
  const gallery = document.querySelector('.hero-stack-photo');
  if (!gallery) return;
  const slides = Array.from(gallery.querySelectorAll('.hero-slide'));
  const dots = Array.from(gallery.querySelectorAll('.hero-stack-dot'));
  const controls = gallery.querySelector('.hero-stack-controls');
  const pauseButton = gallery.querySelector('.hero-stack-pause');
  if (slides.length < 2 || dots.length !== slides.length || !controls || !pauseButton) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const phone = window.matchMedia('(max-width:760px)');
  let current = 0, timer = null, paused = motion.matches, hovering = false, focused = false, visible = true;
  const stop = () => { if (timer !== null) { window.clearTimeout(timer); timer = null; } };
  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === current);
      slide.classList.toggle('is-next', i === (current + 1) % slides.length);
      slide.setAttribute('aria-hidden', String(i !== current));
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-current', i === current);
      dot.setAttribute('aria-pressed', String(i === current));
    });
  }
  function updatePause() {
    pauseButton.textContent = paused ? 'Reproducir' : 'Pausar';
    pauseButton.setAttribute('aria-label', paused ? 'Reanudar rotación de fotos' : 'Pausar rotación de fotos');
  }
  function schedule() {
    stop();
    if (phone.matches || paused || hovering || focused || !visible || document.hidden) return;
    timer = window.setTimeout(() => { show(current + 1); schedule(); }, 3000);
  }
  dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); schedule(); }));
  pauseButton.addEventListener('click', () => { paused = !paused; updatePause(); schedule(); });
  gallery.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovering = true; schedule(); } });
  gallery.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  gallery.addEventListener('focusin', () => { focused = true; schedule(); });
  gallery.addEventListener('focusout', e => { if (!gallery.contains(e.relatedTarget)) { focused = false; schedule(); } });
  document.addEventListener('visibilitychange', schedule);
  const motionChange = e => { if (e.matches) paused = true; updatePause(); schedule(); };
  if (motion.addEventListener) motion.addEventListener('change', motionChange);
  else if (motion.addListener) motion.addListener(motionChange);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; schedule(); }, { threshold: 0.1 }).observe(gallery);
  }
  let touchStart = null;
  gallery.addEventListener('touchstart', e => { if(phone.matches && e.touches.length === 1) touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY}; }, {passive:true});
  gallery.addEventListener('touchend', e => {
    if(!touchStart || !phone.matches || !e.changedTouches.length){touchStart=null;return;}
    const dx=e.changedTouches[0].clientX-touchStart.x, dy=e.changedTouches[0].clientY-touchStart.y;
    touchStart=null;
    if(Math.abs(dx)>35 && Math.abs(dx)>Math.abs(dy)*1.3){show(current+(dx<0?1:-1));schedule();}
  }, {passive:true});
  gallery.addEventListener('touchcancel',()=>{touchStart=null;},{passive:true});
  phone.addEventListener?.('change', schedule);
  controls.hidden = false;
  show(0);
  updatePause();
  schedule();
})();
