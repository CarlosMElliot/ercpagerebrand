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

