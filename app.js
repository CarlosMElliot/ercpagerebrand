/* Default Vercel alias fallback: production redirects are configured in vercel.json. */
if (['ercpagerebrand.vercel.app','www.ercacademynic.com'].includes(location.hostname)) {
  const robots=document.querySelector('meta[name="robots"]');
  if(robots) robots.content='noindex,follow';
  location.replace('https://ercacademynic.com'+location.pathname+location.search+location.hash);
}
/* ERC logo refresh animation. No additional dependencies or network requests. */
(() => {
  const navigation=window.performance?.getEntriesByType?.('navigation')?.[0];
  const isRefresh=navigation ? navigation.type==='reload' : window.performance?.navigation?.type===1;
  if(!isRefresh || window.matchMedia?.('(max-width:760px)').matches || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !document.body) return;
  if(document.getElementById('erc-refresh-loader')) return;
  const style=document.createElement('style');
  style.textContent=`
    #erc-refresh-loader{position:fixed;inset:0;z-index:2147483646;background:#fff;display:grid;place-items:center;pointer-events:none;animation:ercRefreshFade .88s ease both}
    #erc-refresh-loader .erc-refresh-mark{position:relative;display:grid;place-items:center;width:clamp(118px,24vw,148px);aspect-ratio:1}
    #erc-refresh-loader .erc-refresh-mark::before{content:"";position:absolute;inset:0;border:2px solid #e8edf1;border-top-color:#cda43d;border-right-color:#073b78;border-radius:50%;animation:ercRefreshOrbit .72s cubic-bezier(.2,.65,.35,1) both}
    #erc-refresh-loader img{display:block;width:78%;height:auto;object-fit:contain;animation:ercRefreshLogo .55s cubic-bezier(.2,.65,.35,1) both}
    @keyframes ercRefreshOrbit{from{transform:rotate(-65deg)}to{transform:rotate(295deg)}}
    @keyframes ercRefreshLogo{from{opacity:.2;transform:scale(.88)}to{opacity:1;transform:scale(1)}}
    @keyframes ercRefreshFade{0%,70%{opacity:1;visibility:visible}100%{opacity:0;visibility:hidden}}
    @media(prefers-reduced-motion:reduce){#erc-refresh-loader{display:none!important}}
  `;
  const overlay=document.createElement('div');
  overlay.id='erc-refresh-loader';
  overlay.setAttribute('aria-hidden','true');
  const mark=document.createElement('div');
  mark.className='erc-refresh-mark';
  const logo=document.createElement('img');
  logo.src='/assets/icon.png';
  logo.alt='';
  logo.width=192;
  logo.height=192;
  logo.decoding='async';
  mark.append(logo);
  overlay.append(mark);
  document.head.append(style);
  document.body.append(overlay);
  const finish=()=>{overlay.remove();style.remove()};
  overlay.addEventListener('animationend',e=>{if(e.target===overlay && e.animationName==='ercRefreshFade')finish()});
  window.setTimeout(finish,1100);
})();

(() => {
  const cfg=window.ERC_CONFIG||{};
  const rows=window.ERC_EVENTS=[];
  const analyticsId=cfg.analyticsId||'';
  const eligible=/^G-[A-Z0-9]+$/.test(analyticsId)&&(cfg.analyticsHosts||[]).includes(location.hostname);
  const environment=location.hostname==='ercpagerebrand.vercel.app'?'preview':'production';
  const storageKey='erc_analytics_choice_v1';
  let choice=null, loaded=false;
  try{choice=localStorage.getItem(storageKey)}catch{}
  const track=(name,params={})=>{
    const event={name,...params};rows.push(event);if(rows.length>250)rows.shift();
    if(eligible&&choice==='accept'&&window.gtag)window.gtag('event',name,{...params,erc_environment:environment});
  };
  window.ercTrack=track;
  function activate(){
    if(!eligible||choice!=='accept')return;
    window['ga-disable-'+analyticsId]=false;
    if(loaded)return;
    loaded=true;window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',analyticsId,{send_page_view:true,allow_google_signals:false,allow_ad_personalization_signals:false,erc_environment:environment});
    const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(analyticsId);document.head.append(script);
  }
  let preferencesOpener=null;
  function preferences(event){
    if(!eligible)return;
    preferencesOpener=event?.currentTarget||null;
    let panel=document.getElementById('erc-measurement');
    if(!panel){
      panel=document.createElement('aside');panel.id='erc-measurement';panel.className='erc-measurement';panel.setAttribute('aria-label','Preferencias de medición');
      panel.innerHTML='<strong>Medición opcional</strong><p>Permite estadísticas de uso para mejorar ERC. Puedes seguir sin compartirlas.</p><div class="erc-measurement-actions"><button type="button" class="btn small" data-choice="accept">Aceptar</button><button type="button" class="btn outline small" data-choice="decline">Rechazar</button><a href="/privacidad/">Privacidad</a></div>';
      document.body.append(panel);
      panel.addEventListener('click',e=>{
        const button=e.target.closest('[data-choice]');if(!button)return;
        choice=button.dataset.choice;try{localStorage.setItem(storageKey,choice)}catch{}
        if(choice==='accept'){window['ga-disable-'+analyticsId]=false;if(loaded)window.gtag('consent','update',{analytics_storage:'granted'});activate();}
        else{if(loaded)window.gtag('consent','update',{analytics_storage:'denied'});window['ga-disable-'+analyticsId]=true;}
        panel.hidden=true;
        // Restore focus only to the actual opener, without scrolling to the footer.
        if(preferencesOpener?.isConnected)preferencesOpener.focus({preventScroll:true});
        else if(e.detail===0){
          const main=document.querySelector('main');
          if(main){if(!main.hasAttribute('tabindex'))main.setAttribute('tabindex','-1');main.focus({preventScroll:true});}
        }else button.blur();
        preferencesOpener=null;
      });
    }
    panel.hidden=false;
  }
  if(eligible){
    if(choice==='accept')activate();else window['ga-disable-'+analyticsId]=true;
    const footer=document.querySelector('.footer .footer-row')||document.querySelector('footer');
    if(footer){const control=document.createElement('button');control.type='button';control.id='erc-measurement-settings';control.className='erc-measurement-settings';control.textContent='Preferencias de medición';control.addEventListener('click',preferences);(footer.matches('.footer-row')?footer.lastElementChild||footer:footer).append(control);}
    if(choice!=='accept'&&choice!=='decline')preferences();
  }
  // Attribute opt-in campaign links to a fixed public source label, without contact data.
  const knownSources={tiktok:'TikTok',instagram:'Instagram',facebook:'Facebook',youtube:'YouTube',google:'Google'};
  let campaignSource='';
  try{
    const incoming=new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
    if(incoming&&Object.hasOwn(knownSources,incoming))sessionStorage.setItem('erc_campaign_source',incoming);
    const remembered=sessionStorage.getItem('erc_campaign_source');
    campaignSource=Object.hasOwn(knownSources,incoming)?knownSources[incoming]:Object.hasOwn(knownSources,remembered)?knownSources[remembered]:'';
  }catch{}
  // Attribution uses only fixed program identifiers and public, non-personal context.
  const programLabels={
    'Orientación inicial':'general','Inglés conversacional':'conversacion',
    'Inglés enfocado en la gramática':'gramatica','Aprendizaje basado en la neurociencia':'neuroaprendizaje',
    'Reducción del acento':'pronunciacion','Primeros pasos en la escritura':'escritura',
    'Conversation Club':'conversation_club','Full Training ERC':'full_training',
    'One-on-One':'one_on_one','Study Plus':'study_plus','Inglés para el trabajo':'work_english'
  };
  const programIds=new Set(['general','course_interest','conversacion','gramatica','neuroaprendizaje','pronunciacion','escritura','conversation_club','full_training','one_on_one','study_plus','call_center','work_english','interviews','listening_challenge','listening_accelerator_interest','fixing_my_voice','private_lessons']);
  const normalizeProgram=value=>programIds.has(value)?value:Object.hasOwn(programLabels,value)?programLabels[value]:'';
  const routePrograms={
    '/conversation-club/':'conversation_club','/ingles-para-call-center/':'call_center',
    '/guias/ingles-atencion-cliente/':'call_center','/ingles-conversacional/':'conversacion',
    '/ingles-para-trabajo/':'work_english','/ingles-para-entrevistas/':'interviews',
    '/clases-particulares-ingles/':'private_lessons','/listening-challenge/':'listening_challenge',
    '/libros/':'fixing_my_voice','/lineas-de-tiempo/conversacional/':'conversacion',
    '/lineas-de-tiempo/gramatica/':'gramatica','/lineas-de-tiempo/neuro/':'neuroaprendizaje',
    '/lineas-de-tiempo/acento/':'pronunciacion','/lineas-de-tiempo/escritura/':'escritura'
  };
  const contextualProgram=a=>{
    const explicit=normalizeProgram(a.dataset.program);
    if(explicit&&explicit!=='general'&&explicit!=='course_interest')return explicit;
    const catalog=normalizeProgram(a.closest('.catalog-entry')?.id);
    if(catalog)return catalog;
    if(a.dataset.placement==='plan_finder'){
      const plan=normalizeProgram(document.querySelector('#finder-contact')?.dataset.program);
      if(plan)return plan;
    }
    return routePrograms[location.pathname.replace(/\/?$/,'/')]||explicit||'general';
  };
  const contextualPlacement=a=>a.dataset.placement||a.closest('section[id]')?.id||
    (a.closest('.mobile-bar')?'mobile_bar':a.closest('header,nav')?'navigation':a.closest('footer')?'footer':a.closest('main')?'page_body':'other');
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');if(!a)return;
    if(campaignSource&&a.href.startsWith('https://wa.me/')){
      const url=new URL(a.href),message=url.searchParams.get('text')||'Hola ERC Academy.';
      if(!message.includes('Referencia de campaña:'))url.searchParams.set('text',message+' Referencia de campaña: '+campaignSource+'.');
      a.href=url.href;
    }
    const place=contextualPlacement(a),program=contextualProgram(a);
    if(a.dataset.navGroup){track('navigation_click',{menu_group:a.dataset.navGroup,destination:a.getAttribute('href'),device_menu:a.closest('.erc-mobile-menu')?'mobile':'desktop'});}
    if(a.href.startsWith('https://wa.me/'))track('whatsapp_click',{placement:place,program});
    if(a.href.startsWith('https://calendar.app.google/'))track('booking_click',{placement:place,program});
    if(a.origin===location.origin&&a.pathname.replace(/\/?$/,'/')==='/reservar/')track('booking_guide_click',{placement:place,program});
    if(a.dataset.program)track('select_item',{item:program,program});
    if(['assessment_cta','goal_page_click','social_channel_click','email_inquiry_click','classroom_course_click'].includes(a.dataset.event))track(a.dataset.event,{placement:place,topic:a.dataset.topic||'general',program});
    const menu=a.closest('.mobile-nav');if(menu)menu.open=false;
  });
  // Native disclosure menus: one open group per navigation, click-away and Escape.
  const dropdowns=[...document.querySelectorAll('.erc-nav-dropdown')];
  dropdowns.forEach(menu=>menu.addEventListener('toggle',()=>{
    if(!menu.open)return;
    if(menu.dataset.navMenu)track('navigation_menu_open',{menu_group:menu.dataset.navMenu,device_menu:menu.closest('.erc-mobile-menu')?'mobile':'desktop'});
    dropdowns.forEach(other=>{if(other!==menu&&other.closest('nav')===menu.closest('nav'))other.open=false;});
  }));
  document.addEventListener('click',e=>{
    dropdowns.forEach(menu=>{if(menu.open&&(!menu.contains(e.target)||e.target.closest('a[href]')))menu.open=false;});
    const mobile=document.querySelector('.erc-mobile-nav[open]');
    if(mobile&&!mobile.contains(e.target))mobile.open=false;
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    const active=document.activeElement;
    const group=active?.closest('.erc-nav-dropdown[open]');
    if(group){group.open=false;group.querySelector('summary').focus({preventScroll:true});return;}
    const mobile=document.querySelector('.mobile-nav[open]');
    if(mobile){mobile.open=false;mobile.querySelector('summary').focus({preventScroll:true});}
    dropdowns.forEach(menu=>{if(menu.open){menu.open=false;menu.querySelector('summary').focus({preventScroll:true});}});
  });
  const intent=document.querySelector('#lead-goal');
  if(intent){
    const wa=document.querySelector('#lead-whatsapp'),email=document.querySelector('#lead-email');
    const update=()=>{
      const goal=intent.value;
      const msg='Hola ERC Academy, me interesa '+goal+'. ¿Me pueden orientar sobre horarios y opciones de estudio?';
      wa.href='https://wa.me/'+cfg.phone+'?text='+encodeURIComponent(msg);
      wa.dataset.program=normalizeProgram(goal)||'general';
      const recipient=cfg.email||'erc.academianic@gmail.com', subject='Consulta ERC Academy: '+goal;
      const emailMessage=msg+(campaignSource?' Referencia de campaña: '+campaignSource+'.':'');
      email.dataset.program=normalizeProgram(goal)||'general';
      email.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(emailMessage);
      const gmail=document.querySelector('#lead-gmail'),outlook=document.querySelector('#lead-outlook');
      if(gmail){gmail.dataset.program=email.dataset.program;gmail.href='https://mail.google.com/mail/?'+new URLSearchParams({view:'cm',fs:'1',to:recipient,su:subject,body:emailMessage});}
      if(outlook){outlook.dataset.program=email.dataset.program;outlook.href='https://outlook.live.com/mail/0/deeplink/compose?'+new URLSearchParams({to:recipient,subject,body:emailMessage});}
    };
    intent.addEventListener('change',()=>{update();track('lead_intent_select',{program:normalizeProgram(intent.value)||'general',placement:'contact_intent'})});update();
    const copy=document.querySelector('#lead-copy-email'),address=document.querySelector('#lead-email-address'),status=document.querySelector('#lead-copy-status');
    if(copy&&address&&status){copy.addEventListener('click',async()=>{
      address.focus({preventScroll:true});address.select();
      try{if(!navigator.clipboard?.writeText)throw new Error('clipboard unavailable');await navigator.clipboard.writeText(address.value);status.textContent='Correo copiado.';copy.focus({preventScroll:true});}
      catch{status.textContent='Correo seleccionado. Cópialo con Ctrl+C o mantén pulsado en tu teléfono.';}
    });}
    const options=document.querySelector('#lead-email-options');
    if(options)options.addEventListener('toggle',()=>{if(options.open)track('email_options_open',{placement:'contact_intent',program:intent.value})});
  }
  const programCards=document.querySelectorAll('[data-program-view]');
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){track('view_item',{item:entry.target.dataset.programView});observer.unobserve(entry.target)}})},{threshold:0.5});programCards.forEach(el=>observer.observe(el));}
})();


/* Sitewide Conversation Club announcement. The planned date has no confirmed class time. */
(() => {
  const target = Date.parse('2027-01-04T00:00:00-06:00');
  const nav = document.querySelector('header.nav');
  const expire = () => document.querySelectorAll('[data-club-expiry]').forEach(el => {el.textContent = el.dataset.clubExpiry;});
  if(Date.now() >= target){expire();return;}
  if(!nav || document.querySelector('.erc-club-announcement'))return;
  const bar = document.createElement('aside');
  bar.className = 'erc-club-announcement';
  bar.setAttribute('aria-label','Próximo Conversation Club');
  bar.innerHTML = '<div class="erc-club-announcement-inner"><div class="erc-club-announcement-copy"><strong>Conversation Club</strong><span>4 de enero · Inicio previsto</span></div><div class="erc-club-announcement-timer" role="timer" aria-live="off" aria-label="Tiempo hasta el 4 de enero, hora de Nicaragua"><span><b data-unit="days">00</b> <small>d</small></span><span><b data-unit="hours">00</b> <small>h</small></span><span><b data-unit="minutes">00</b> <small>m</small></span><span><b data-unit="seconds">00</b> <small>s</small></span></div><a href="/conversation-club/#proximo-inicio" data-program="conversation_club" data-placement="announcement_bar">Consulta tu inscripción <span aria-hidden="true">↗</span></a></div>';
  const units = Object.fromEntries([...bar.querySelectorAll('[data-unit]')].map(el => [el.dataset.unit,el]));
  let interval;
  const tick = () => {
    const remaining = Math.max(0,Math.ceil((target-Date.now())/1000));
    if(!remaining){bar.remove();expire();clearInterval(interval);document.removeEventListener('visibilitychange',onVisibility);return false;}
    const values={days:Math.floor(remaining/86400),hours:Math.floor(remaining/3600)%24,minutes:Math.floor(remaining/60)%60,seconds:remaining%60};
    for(const [unit,value] of Object.entries(values))units[unit].textContent=String(value).padStart(2,'0');
    return true;
  };
  const onVisibility=()=>{if(!document.hidden)tick();};
  if(tick()){nav.before(bar);interval=setInterval(tick,1000);document.addEventListener('visibilitychange',onVisibility);}
})();

/* ERC motion: one-shot entrances and light interaction feedback. No scroll locking. */
(() => {
  const main=document.querySelector('main');
  if(!main || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(preference.matches) return;
  const active=new Set(), seen=new WeakSet(), feedback=new WeakMap();
  const animate=(el,options={})=>{
    if(preference.matches || window.matchMedia('(max-width:760px)').matches || document.hidden || !el.getClientRects().length) return;
    const {delay=0, distance=16, duration=500, type='up'}=options;
    const keyframes=type==='visual'
      ? [{opacity:.78,translate:'0 16px',scale:'.985'},{opacity:1,translate:'0 0',scale:'1'}]
      : [{opacity:.72,translate:'0 '+distance+'px'},{opacity:1,translate:'0 0'}];
    const a=el.animate(keyframes,{duration,delay,easing:'cubic-bezier(.18,.75,.24,1)',fill:'backwards'});
    active.add(a);a.finished.catch(()=>{}).finally(()=>active.delete(a));
    return a;
  };
  const observeMap=new Map();
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const opts=observeMap.get(entry.target)||{};
      observeMap.delete(entry.target);
      entry.target.dataset.ercMotion='played';
      animate(entry.target,opts);
    }
  },{threshold:.08,rootMargin:'0px 0px -4% 0px'});
  const queue=(el,opts={})=>{
    if(!el || seen.has(el) || el.closest('[hidden],dialog,.hero-stack-frames,.erc-purpose-panel,.erc-purpose-list')) return;
    seen.add(el);el.dataset.ercMotion='ready';observeMap.set(el,opts);observer.observe(el);
  };
  const hero=main.querySelector('section');
  if(hero){
    const heroCopy=hero.querySelector('.story-hero-copy,.md-hero-copy,.cc-hero-copy,.book-hero-copy,.lc-hero-grid > div:first-child,.goal-intro-grid > div:first-child') || hero.querySelector('.wrap') || hero;
    const heroPieces=Array.from(heroCopy.children).filter(el=>el.matches('h1,.eyebrow,p,.actions,.hero-review,.book-facts,.erc-reels-jump') && !el.classList.contains('review-date'));
    const visual=hero.querySelector('.story-hero-visual,.md-hero-media,.cc-hero-visual,.book-showcase,.lc-hero-info');
    const refresh=performance.getEntriesByType?.('navigation')?.[0]?.type==='reload';
    const offset=refresh?500:0;
    const startHero=(el,i,type='up')=>{
      if(!el)return;
      if(el.getBoundingClientRect().top<window.innerHeight && el.getBoundingClientRect().bottom>0){
        seen.add(el);el.dataset.ercMotion='played';
        animate(el,{type,delay:offset+Math.min(i*85,340),duration:type==='visual'?720:600,distance:18});
      }else queue(el,{type,delay:0,duration:600});
    };
    heroPieces.forEach((el,i)=>startHero(el,i));
    startHero(visual,2,'visual');
  }
  const groups=[
    '.story-band .wrap > span','.erc-global-list > li','.course-card-grid > *','.course-preview-list > *',
    '.goal-path-grid > *','.erc-reels-grid > .erc-reel-card','.cards.quotes > .card',
    '#pricing .cards > .card','.md-method-band-grid > div','.md-principle-grid > article',
    '.md-real-grid > article','.md-trust-grid > div','.cc-enroll-grid > *','.cc-pain-list > *',
    '.cc-classroom-grid > *','.cc-steps > *','.lc-library-grid > .lc-library-card',
    '.lc-steps > li','.book-chapters > *','.goal-benefits > *','.goal-steps > *',
    '.vertical-timeline > li','.catalog-entry > .lesson-art','.catalog-entry > .catalog-copy',
    '.course-journey-map > *','.related-list > *'
  ];
  groups.forEach(selector=>{
    const counts=new WeakMap();
    main.querySelectorAll(selector).forEach(el=>{
      const parent=el.parentElement,index=counts.get(parent)||0;counts.set(parent,index+1);
      queue(el,{delay:Math.min(index%4*75,225),duration:510,distance:17});
    });
  });
  const legacy='.story-home .section-head,.story-problem .story-split,.story-method .method-flow,.story-demo .demo-grid,.story-home .book-feature';
  main.querySelectorAll('section').forEach(section=>{
    if(section===hero)return;
    const title=section.querySelector('.md-section-intro,.cc-section-heading,.lc-library-head,.erc-reels-heading,.book-reader-heading,.section-head,h2');
    if(title && !title.closest(legacy) && !title.closest('[data-erc-motion]'))queue(title,{duration:590,distance:15});
  });
  main.querySelectorAll('.method-intro,.assessment-promo-grid > :first-child,.finder-result,.classroom-section .classroom-gallery,.plan-finder,.md-demo,.cc-topic-panel,.cc-question-panel,.lc-video-panel,.book-reader-shell,.md-cta-grid,.cc-final-grid,.lc-cta,.book-next-grid').forEach(el=>{
    if(!el.closest(legacy) && !el.closest('[data-erc-motion]'))queue(el,{duration:550,distance:13});
  });
  const pulse=el=>{
    if(!el || !el.getClientRects().length || preference.matches)return;
    feedback.get(el)?.cancel();
    const a=el.animate([{opacity:.82,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:280,easing:'ease-out'});
    feedback.set(el,a);active.add(a);a.finished.catch(()=>{}).finally(()=>active.delete(a));
  };
  main.addEventListener('change',e=>{
    if(e.target.matches('#course-finder input[name="course-goal"]'))requestAnimationFrame(()=>pulse(main.querySelector('#course-finder .finder-result')));
  });
  main.addEventListener('click',e=>{
    const control=e.target.closest('.finder-option,.md-demo-tabs button,.md-demo-nav button,.classroom-tabs a');
    if(!control)return;
    requestAnimationFrame(()=>{
      if(control.matches('.finder-option'))pulse(main.querySelector('#plan-finder .finder-result'));
      else if(control.closest('.md-demo'))pulse(main.querySelector('.md-step:not([hidden])'));
      else pulse(main.querySelector('#classroom-open'));
    });
  });
  preference.addEventListener?.('change',e=>{if(e.matches){observer.disconnect();active.forEach(a=>a.cancel());active.clear()}});
})();

/* Mobile homepage reading order and progressive disclosures. No desktop DOM changes. */
(() => {
  const main=document.querySelector('main.story-home');
  if(!main || !window.matchMedia) return;
  const media=window.matchMedia('(max-width:760px)');
  const originalOrder=Array.from(main.children);
  const folds=[];
  let mounted=false;
  function fold(nodes,label,section=null){
    nodes=Array.from(nodes).filter(Boolean);
    if(!nodes.length || nodes.some(n=>n.parentNode!==nodes[0].parentNode))return;
    const details=document.createElement('details');
    details.className='erc-mobile-fold';
    const summary=document.createElement('summary');
    summary.textContent=label;
    const body=document.createElement('div');
    body.className='erc-mobile-fold-body';
    details.append(summary,body);
    nodes[0].before(details);
    nodes.forEach(n=>body.append(n));
    if(section)section.classList.add('erc-mobile-section-fold');
    folds.push({details,nodes,section});
  }
  function reveal(hash){
    if(!mounted||!hash||hash==='#')return;
    let id;
    try{id=decodeURIComponent(hash.slice(1))}catch{return;}
    const target=document.getElementById(id);
    if(!target||!main.contains(target))return;
    for(let el=target;el&&el!==main;el=el.parentElement){
      if(el.matches('details.erc-mobile-fold'))el.open=true;
      if(el.classList.contains('erc-mobile-section-fold')){
        const nested=el.querySelector(':scope > details.erc-mobile-fold');
        if(nested)nested.open=true;
      }
    }
  }
  function mount(){
    if(mounted)return;
    mounted=true;
    const ids=['inicio','tipos-cursos','pricing','evaluacion','experimenta','testimonials','comunidad-internacional','punto-de-partida','objetivos','about','en-clase','videos-erc','explora-erc','preguntas','contact'];
    const band=main.querySelector(':scope > .story-band');
    const byId=id=>document.getElementById(id);
    // Existing nodes are moved, not copied. Keep source links, listeners and IDs.
    ids.forEach(id=>{const el=byId(id);if(el&&el.parentNode===main){main.append(el);if(id==='inicio'&&band)main.append(band)}});
    [['punto-de-partida','Por qué cuesta responder en inglés'],['objetivos','Inglés para el trabajo y la vida diaria'],['about','Conoce el método ERC'],['en-clase','Ver sesiones reales de ERC']].forEach(([id,label])=>{
      const el=byId(id);
      if(el)fold(Array.from(el.children),label,el);
    });
    fold([byId('course-finder')],'Ayúdame a elegir mi curso');
    fold([byId('plan-finder')],'Ayúdame a elegir mi modalidad');
    main.querySelectorAll('#pricing .cards > .card').forEach(card=>{
      fold(Array.from(card.children).filter(n=>n.matches('p,ul')),'Qué incluye el plan');
    });
    reveal(location.hash);
  }
  function restore(){
    if(!mounted)return;
    // Unwrap first, then restore exact original section order.
    folds.splice(0).reverse().forEach(({details,nodes,section})=>{
      details.before(...nodes);details.remove();
      if(section)section.classList.remove('erc-mobile-section-fold');
    });
    originalOrder.forEach(node=>main.append(node));
    mounted=false;
  }
  const sync=()=>media.matches?mount():restore();
  sync();
  media.addEventListener?.('change',sync);
  window.addEventListener('hashchange',()=>reveal(location.hash));
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a||!mounted)return;
    let url;try{url=new URL(a.href,location.href)}catch{return;}
    if(url.origin===location.origin&&url.pathname===location.pathname&&url.hash)reveal(url.hash);
  });
})();


/* Mobile conversion journey, reversible on desktop resize. */
(() => {
  if(!window.matchMedia)return;
  const media=window.matchMedia('(max-width:760px)');
  const main=document.querySelector('main.story-home');
  const undo=[];
  let active=false,selectPlan=null,planCards=[];
  function move(node,parent,before=null){
    if(!node||!parent||!node.parentNode)return;
    const marker=document.createComment('mobile layout position');
    node.before(marker);parent.insertBefore(node,before);
    undo.push(()=>{if(node.isConnected&&marker.isConnected)marker.before(node);marker.remove()});
  }
  function text(node,value){
    if(!node)return;
    const old=Array.from(node.childNodes);
    node.textContent=value;undo.push(()=>node.replaceChildren(...old));
  }
  function mark(node,cls){
    if(!node)return;node.classList.add(cls);undo.push(()=>node.classList.remove(cls));
  }
  function disclosure(node,label){
    if(!node||!node.parentNode)return;
    const d=document.createElement('details');d.className='erc-mobile-fold erc-mobile-secondary';
    const s=document.createElement('summary');s.textContent=label;
    const inner=document.createElement('div');inner.className='erc-mobile-fold-body';
    d.append(s,inner);node.before(d);inner.append(node);
    undo.push(()=>{if(d.isConnected){d.before(node);d.remove()}});
    return d;
  }
  function mountFooter(){
    document.querySelectorAll('footer .footer-links').forEach(links=>{
      const sibling=links.nextElementSibling;
      const resource=sibling?.nextElementSibling;
      const hasResource=resource?.querySelector('a[href*="/articulos/"], a[href*="/proyectos/"], a[href*="/libros/"]');
      if(hasResource)disclosure(resource,'Recursos ERC');
      disclosure(links,'Cursos y recursos de estudio');
    });
  }
  function mountPlans(){
    const list=main.querySelector('#pricing .cards');
    if(!list)return;
    planCards=Array.from(list.querySelectorAll(':scope > .card'));
    if(planCards.length!==4){planCards=[];return;}
    const chooser=document.createElement('div');chooser.className='erc-mobile-plan-chooser';
    chooser.setAttribute('role','group');chooser.setAttribute('aria-label','Elige tu modalidad de estudio');
    const buttons=planCards.map((card,i)=>{
      const b=document.createElement('button');b.type='button';
      const name=document.createElement('strong');name.textContent=card.querySelector('h3')?.textContent.trim()||'Modalidad';
      const price=document.createElement('span');price.textContent=card.querySelector('.price')?.textContent.trim()||'Consultar';
      b.append(name,price);b.setAttribute('aria-controls',card.id);b.addEventListener('click',()=>selectPlan(i));chooser.append(b);return b;
    });
    list.before(chooser);list.classList.add('erc-mobile-plans-active');
    const previous=planCards.map(c=>c.hidden);
    selectPlan=i=>{
      planCards.forEach((card,n)=>{card.hidden=i!==n;buttons[n].setAttribute('aria-pressed',String(i===n))});
    };
    selectPlan(0);
    undo.push(()=>{planCards.forEach((c,i)=>c.hidden=previous[i]);list.classList.remove('erc-mobile-plans-active');chooser.remove();selectPlan=null;planCards=[]});
  }
  function openPlan(hash,scroll=false){
    if(!active||!selectPlan||!hash)return;
    let id;try{id=decodeURIComponent(hash.slice(1))}catch{return}
    const target=document.getElementById(id);
    const i=planCards.findIndex(c=>c===target||c.contains(target));
    if(i<0)return;
    const wasHidden=planCards[i].hidden;selectPlan(i);
    if(scroll&&wasHidden)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
  }
  function mount(){
    if(active)return;active=true;
    mark(document.body,'erc-phone-journey');
    mountFooter();
    if(!main)return;
    const copy=main.querySelector('.story-hero-copy');
    const visual=main.querySelector('.story-hero-visual');
    const actions=copy?.querySelector('.actions');
    if(copy&&visual&&actions){
      move(visual,copy,actions.nextSibling);
      const announcement=document.querySelector('.erc-club-announcement');
      if(announcement){mark(announcement,'erc-mobile-hero-countdown');move(announcement,copy,visual.nextSibling)}
    }
    text(copy?.querySelector('.hero-lead'),'¿Entiendes inglés, pero te cuesta responder? Practica con una guía real para conversar con confianza.');
    text(main.querySelector('#pricing .section-head h2'),'Elige cómo quieres estudiar.');
    text(main.querySelector('#pricing .section-head p:not(.eyebrow)'),'El curso define qué entrenas; la modalidad, cómo estudias y cuánto pagas.');
    mountPlans();
    text(main.querySelector('#evaluacion h2'),'Descubre tu punto de partida.');
    text(main.querySelector('#evaluacion .assessment-promo-grid > div > p:not(.eyebrow,.micro)'),'Responde unas preguntas y ejercicios cortos para recibir una recomendación de práctica.');
    text(main.querySelector('#experimenta h2'),'Listening Challenge');
    text(main.querySelector('#experimenta .demo-grid > div:last-child > p:not(.eyebrow,.micro)'),'Pon a prueba tu comprensión auditiva y descubre qué practicar después.');
    text(main.querySelector('#experimenta .actions .btn'),'Prueba tu comprensión auditiva ↗');
    const intent=main.querySelector('#lead-intent');
    if(intent)disclosure(intent,'Enviar una consulta personalizada');
    openPlan(location.hash,true);
  }
  function restore(){
    if(!active)return;
    undo.splice(0).reverse().forEach(fn=>fn());
    active=false;
  }
  const sync=()=>media.matches?mount():restore();
  sync();media.addEventListener?.('change',sync);
  window.addEventListener('hashchange',()=>openPlan(location.hash,true));
  document.addEventListener('click',e=>{
    if(!active||!selectPlan)return;
    const a=e.target.closest('a[href]');if(!a)return;
    try{const url=new URL(a.href,location.href);if(url.origin===location.origin&&url.pathname===location.pathname)openPlan(url.hash)}catch{}
  });
})();

/* Mobile catalog: preserve full course information without five long benefit blocks. */
(() => {
  const catalog=document.querySelector('main .catalog');
  if(!catalog||!window.matchMedia)return;
  const media=window.matchMedia('(max-width:760px)');
  const folded=[];
  function sync(){
    if(media.matches){
      if(folded.length)return;
      catalog.querySelectorAll('.catalog-entry .catalog-benefits').forEach(node=>{
        const details=document.createElement('details');
        details.className='erc-mobile-fold erc-mobile-catalog-fold';
        const summary=document.createElement('summary');
        summary.textContent='Lo que trabajarás y para quién';
        const body=document.createElement('div');
        body.className='erc-mobile-fold-body';
        details.append(summary,body);node.before(details);body.append(node);
        folded.push({details,node});
      });
    }else{
      folded.splice(0).forEach(({details,node})=>{details.before(node);details.remove()});
    }
  }
  sync();media.addEventListener?.('change',sync);
})();

/* Avoid a long stack of simultaneously expanded FAQs on phones. */
(() => {
  if(!window.matchMedia)return;
  const phone=window.matchMedia('(max-width:760px)');
  document.addEventListener('toggle',event=>{
    const item=event.target;
    if(!phone.matches||!(item instanceof HTMLDetailsElement)||!item.open)return;
    const list=item.closest('#preguntas .faq, .cc-faq-list');
    if(!list)return;
    list.querySelectorAll('details[open]').forEach(other=>{if(other!==item)other.open=false});
  },true);
})();

/* Mobile practice journey: reveal supporting material only on demand. */
(() => {
  if(!window.matchMedia)return;
  const media=window.matchMedia('(max-width:760px)');
  const entries=[
    ['main.cs-guide #datos .cs-data-grid','Abrir alfabeto y dictado'],
    ['main.cs-guide #glosario .cs-glossary','Buscar términos del call center'],
    ['body.method-page main .md-real-grid','Ver ejemplos de sesiones reales'],
    ['body.method-page main #evidencia','Consultar fundamentos del método']
  ];
  const folds=[];
  function reveal(hash){
    if(!hash)return;
    let target;try{target=document.getElementById(decodeURIComponent(hash.slice(1)))}catch{return}
    if(!target)return;
    folds.forEach(({details,node})=>{if(node===target||node.contains(target)||target.contains(node))details.open=true});
  }
  function sync(){
    if(media.matches){
      if(folds.length)return;
      entries.forEach(([selector,label])=>{
        const node=document.querySelector(selector);if(!node)return;
        const details=document.createElement('details');details.className='erc-mobile-fold erc-practice-fold';
        const summary=document.createElement('summary');summary.textContent=label;
        const inner=document.createElement('div');inner.className='erc-mobile-fold-body';
        details.append(summary,inner);node.before(details);inner.append(node);folds.push({details,node});
      });
      reveal(location.hash);
    }else folds.splice(0).reverse().forEach(({details,node})=>{details.before(node);details.remove()});
  }
  sync();media.addEventListener?.('change',sync);
  window.addEventListener('hashchange',()=>reveal(location.hash));
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');if(!a)return;
    try{const url=new URL(a.href,location.href);if(url.origin===location.origin&&url.pathname===location.pathname)reveal(url.hash)}catch{}
  });
})();

/* Platform-independent arrows for dynamically generated navigation and CTA labels. */
(() => {
  const paths = {
    '↗':'M7 17 17 7 M7 7h10v10',
    '→':'M4 12h15 M13 6l6 6-6 6',
    '←':'M20 12H5 M11 6l-6 6 6 6',
    '↓':'M12 4v15 M6 13l6 6 6-6',
    '↑':'M12 20V5 M6 11l6-6 6 6',
    '↻':'M20 11a8 8 0 1 1-2.4-5.7 M20 3v7h-7'
  };
  const glyphs=/[↗→←↓↑↻][\uFE0E\uFE0F]?/g;
  const controls='a,button,summary,label,[role="button"],.choice-arrow,.memory-arrow,.md-expand,.cc-visual-arrow';
  const ns='http://www.w3.org/2000/svg';
  function icon(ch) {
    const svg=document.createElementNS(ns,'svg');
    const attrs={class:'erc-ui-arrow',width:'1em',height:'1em',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'2.2','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',style:'display:inline-block;vertical-align:-.125em;flex:none'};
    for(const [key,value] of Object.entries(attrs))svg.setAttribute(key,value);
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',paths[ch]);svg.append(path);return svg;
  }
  function replace(node) {
    const value=node.nodeValue;
    if(!value||!/[↗→←↓↑↻]/.test(value))return;
    const parent=node.parentElement;
    if(!parent||!parent.closest(controls)||parent.closest('script,style,svg,code,pre,textarea'))return;
    let last=0,changed=false;
    const fragment=document.createDocumentFragment();
    for(const match of value.matchAll(glyphs)){
      const at=match.index,end=at+match[0].length;
      if(value.slice(0,at).trim()&&value.slice(end).trim())continue;
      fragment.append(value.slice(last,at),icon(match[0][0]));
      last=end;changed=true;
    }
    if(changed){fragment.append(value.slice(last));node.replaceWith(fragment);}
  }
  function scan(node) {
    if(node.nodeType===Node.TEXT_NODE){replace(node);return;}
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    if(node.matches('script,style,svg,code,pre,textarea'))return;
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    const targets=[];
    while(walker.nextNode())if(/[↗→←↓↑↻]/.test(walker.currentNode.nodeValue))targets.push(walker.currentNode);
    targets.forEach(replace);
  }
  scan(document.body);
  new MutationObserver(records=>{
    for(const record of records){
      if(record.type==='characterData')replace(record.target);
      else for(const node of record.addedNodes)scan(node);
    }
  }).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
