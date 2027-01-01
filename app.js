/* ERC logo refresh animation. No additional dependencies or network requests. */
(() => {
  const navigation=window.performance?.getEntriesByType?.('navigation')?.[0];
  const isRefresh=navigation ? navigation.type==='reload' : window.performance?.navigation?.type===1;
  if(!isRefresh || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !document.body) return;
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
  const track=(name,params={})=>{const event={name,...params};rows.push(event);if(window.gtag)window.gtag('event',name,params)};
  window.ercTrack=track;
  if(/^G-[A-Z0-9]+$/.test(cfg.analyticsId||'')){
    window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('js',new Date());window.gtag('config',cfg.analyticsId,{send_page_view:true});
    const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(cfg.analyticsId);document.head.append(s);
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');if(!a)return;
    const place=a.dataset.placement||a.closest('section')?.id||'navigation';
    if(a.href.startsWith('https://wa.me/'))track('whatsapp_click',{placement:place,program:a.dataset.program||'general'});
    if(a.href.startsWith('https://calendar.app.google/'))track('booking_click',{placement:place});
    if(a.dataset.program)track('select_item',{item:a.dataset.program});
    if(['assessment_cta','goal_page_click','social_channel_click'].includes(a.dataset.event))track(a.dataset.event,{placement:place,topic:a.dataset.topic||'general'});
    const menu=a.closest('.mobile-nav');if(menu)menu.open=false;
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.mobile-nav[open]').forEach(x=>{x.open=false;x.querySelector('summary').focus()})});
  const form=document.querySelector('#lead-form');
  if(form){
    const emailFields=document.querySelector('#email-fields');const emailEnabled=!!(emailFields && /^https:\/\//.test(cfg.emailEndpoint||''));if(emailEnabled){emailFields.hidden=false;emailFields.querySelectorAll('input').forEach(el=>el.disabled=false)}
    form.addEventListener('input',()=>{const prepared=document.querySelector('#prepared-link'),status=document.querySelector('#lead-status');if(prepared&&!prepared.hidden){prepared.hidden=true;prepared.removeAttribute('href');status.textContent='Actualiza tu mensaje antes de enviarlo.'}});
    let started=false;form.addEventListener('input',()=>{if(!started){started=true;track('form_start')}});
    form.addEventListener('submit',async e=>{
      e.preventDefault();if(!form.reportValidity())return;
      const f=new FormData(form);if(f.get('website'))return;
      const name=String(f.get('name')).trim(),goal=String(f.get('goal')),phone=String(f.get('phone')||'').trim();
      if(!name|| (phone && phone.replace(/\D/g,'').length<8)){const el=!name?form.elements.name:form.elements.phone;el.setCustomValidity('Revisa este campo.');el.reportValidity();el.addEventListener('input',()=>el.setCustomValidity(''),{once:true});return;}
      const email=String(f.get('email')||'').trim(),emailConsent=emailEnabled&&f.get('email_opt_in')==='on';if(emailConsent&&!phone&&!email){const el=form.elements.email;el.setCustomValidity('Incluye un correo o WhatsApp para recibir respuesta.');el.reportValidity();const clear=()=>{el.setCustomValidity('');form.removeEventListener('input',clear)};form.addEventListener('input',clear);return;}
      const msg='Hola ERC Academy, soy '+name+'. Me interesa '+goal+'.'+(phone?' Mi contacto: '+phone+'.':'')+' ¿Me pueden compartir información?';
      const link=document.querySelector('#prepared-link'),status=document.querySelector('#lead-status');
      link.href='https://wa.me/'+cfg.phone+'?text='+encodeURIComponent(msg);link.hidden=false;
      status.textContent='Tu mensaje está preparado. Ábrelo en WhatsApp y pulsa Enviar para completar tu consulta.';
      track('lead_message_prepared',{program:goal});
      if(emailConsent){
        const b=form.querySelector('button');b.disabled=true;
        try{const r=await fetch(cfg.emailEndpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name,telefono:phone,email,metas:goal,_subject:'Consulta ERC Academy'})});const d=await r.json();if(!r.ok||!(d.success===true||d.success==='true'))throw Error();status.textContent='El servicio aceptó tu consulta por correo. También puedes escribirnos por WhatsApp.';track('generate_lead',{method:'email',program:goal});}catch{status.textContent='No pudimos confirmar el correo. Usa el enlace de WhatsApp.';track('lead_submit_error',{method:'email'})}finally{b.disabled=false;}
      }
    });
  }
  const programCards=document.querySelectorAll('[data-program-view]');
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){track('view_item',{item:entry.target.dataset.programView});observer.unobserve(entry.target)}})},{threshold:0.5});programCards.forEach(el=>observer.observe(el));}
})();


/* ERC motion: one-shot entrances and light interaction feedback. No scroll locking. */
(() => {
  const main=document.querySelector('main');
  if(!main || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(preference.matches) return;
  const active=new Set(), seen=new WeakSet(), feedback=new WeakMap();
  const animate=(el,options={})=>{
    if(preference.matches || document.hidden || !el.getClientRects().length) return;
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
