(() => {
  const finder = document.querySelector('#plan-finder');
  if (!finder) return;
  const plans = {"full_training":{"id":"full-training","name":"Full Training ERC","price":"$60","unit":"/ mes","duration":"60 min · 3 días por semana","reason":"Organiza tu práctica con sesiones guiadas y seguimiento diario."},"conversation_club":{"id":"club-plan","name":"Conversation Club","price":"Consultar","unit":"horarios y precio","duration":"Conversación · Online","reason":"Practica la escucha, organiza tus ideas y participa en conversaciones guiadas."},"one_on_one":{"id":"one-on-one","name":"One-on-One","price":"$20","unit":"/ hora","duration":"Sesión individual · 60 min","reason":"Una sesión privada para trabajar un tema, una duda o tu pronunciación."},"study_plus":{"id":"study-plus","name":"Study Plus","price":"$120","unit":"/ mes","duration":"Sesión individual · 90 min","reason":"Sesiones privadas, práctica diaria guiada y acceso a la plataforma de estudio."}};
  const links = [...finder.querySelectorAll('[data-finder]')];
  const get = id => document.getElementById(id);
  links.forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const key = link.dataset.finder;
    const plan = plans[key];
    if (!plan) return;
    event.preventDefault();
    links.forEach(item => {
      const active = item === link;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current','true');
      else item.removeAttribute('aria-current');
    });
    for (const field of ['name','price','unit','duration','reason']) get('finder-'+field).textContent = plan[field];
    const cta = get('finder-contact');
    const original = get(plan.id)?.querySelector('a[href^="https://wa.me/"]');
    if (original) cta.href = original.href;
    cta.dataset.program = key;
    get('finder-more').href = '#'+plan.id;
    window.ercTrack?.('plan_finder_select', {program:key,placement:'plan_finder'});
  }));
})();