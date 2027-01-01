(() => {
  const gallery = document.querySelector('.classroom-showcase');
  if (!gallery) return;
  const choices = [...gallery.querySelectorAll('[data-classroom]')];
  const image = document.getElementById('classroom-image');
  const opener = document.getElementById('classroom-open');
  const title = document.getElementById('classroom-title');
  const description = document.getElementById('classroom-description');
  const dialog = document.getElementById('classroom-dialog');
  const dialogImage = document.getElementById('classroom-dialog-image');
  const dialogTitle = document.getElementById('classroom-dialog-title');
  const close = document.getElementById('classroom-close');
  choices.forEach(choice => choice.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const d = choice.dataset;
    choices.forEach(item => item.removeAttribute('aria-current'));
    choice.setAttribute('aria-current', 'true');
    const small = choice.getAttribute('href').replace('.webp', '-720.webp');
    image.width = Number(d.width);
    image.height = Number(d.height);
    image.alt = d.alt;
    image.srcset = small + ' 720w, ' + choice.href + ' ' + d.width + 'w';
    image.src = small;
    opener.href = choice.href;
    title.textContent = d.title;
    description.textContent = d.description;
    const course=document.getElementById('classroom-course');
    const paths={conversacion:'conversacional',escucha:'neuro',lectura:'acento',trabajo:'trabajo',vocabulario:'gramatica',sesion:'neuro'};
    if(course){const target=paths[d.classroom]||'conversacional';course.href=target==='trabajo'?'/ingles-para-trabajo/':'/lineas-de-tiempo/'+target+'/';course.dataset.topic=target;}
    if (typeof window.ercTrack === 'function') window.ercTrack('classroom_activity_view', {activity: d.classroom});
  }));
  if (dialog && typeof dialog.showModal === 'function') {
    opener.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialogImage.src = opener.href;
      dialogImage.alt = image.alt;
      dialogTitle.textContent = title.textContent;
      dialog.showModal();
      if (typeof window.ercTrack === "function") window.ercTrack("classroom_image_expand", {activity: choices.find(item => item.getAttribute("aria-current") === "true")?.dataset.classroom || "conversacion"});
      close.focus();
    });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => opener.focus());
  }
})();
