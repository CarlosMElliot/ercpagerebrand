(function(){
  const profiles={
    conversacion:{name:'Inglés conversacional',slug:'conversacional',tip:'Escucha una pregunta breve y responde durante 30 segundos sin escribir un guion.',focus:'Respuesta espontánea y confianza al hablar.'},
    gramatica:{name:'Inglés enfocado en la gramática',slug:'gramatica',tip:'Toma una frase que ya conoces y crea tres versiones cambiando el tiempo verbal.',focus:'Estructuras en contexto y uso natural.'},
    neuroaprendizaje:{name:'Aprendizaje basado en la neurociencia',slug:'neuro',tip:'Escucha una frase, intenta recordarla sin verla y vuelve a practicarla mañana.',focus:'Escucha, recuperación activa y práctica espaciada.'},
    pronunciacion:{name:'Reducción del acento',slug:'acento',tip:'Escucha dos sonidos parecidos, como ship y sheep, y practica su diferencia lentamente.',focus:'Claridad, sonidos y ritmo.'},
    escritura:{name:'Primeros pasos en la escritura',slug:'escritura',tip:'Escribe tres líneas sobre tu día y luego léelas en voz alta.',focus:'Frases claras y organización de mensajes.'}
  };
  const questions=[
    {q:'¿Qué te gustaría mejorar primero?',hint:'Elige lo que más se parece a tu objetivo.',options:[
      ['Responder sin traducir mentalmente','conversacion'],['Usar las reglas al hablar','gramatica'],['Recordar lo que aprendo y comprender mejor','neuroaprendizaje'],['Que me entiendan cuando hablo','pronunciacion'],['Escribir mensajes claros','escritura']]},
    {q:'¿En qué situación te pasa más?',hint:'Piensa en una situación habitual.',options:[
      ['Me quedo en blanco en una conversación','conversacion'],['Dudo sobre los tiempos verbales','gramatica'],['Olvido palabras que ya estudié','neuroaprendizaje'],['Me piden que repita','pronunciacion'],['Me cuesta ordenar ideas por escrito','escritura']]},
    {q:'¿Cuál de estas actividades te gustaría practicar?',hint:'No hay una respuesta correcta.',options:[
      ['Preguntas y respuestas espontáneas','conversacion'],['Frases y estructuras en contexto','gramatica'],['Escuchar, recordar y volver a practicar','neuroaprendizaje'],['Sonidos y entonación','pronunciacion'],['Mensajes y párrafos breves','escritura']]},
    {q:'Mini práctica: responde en contexto.',hint:'“How was your weekend?”',options:[
      ['It was great! I visited my family.','right'],['I am going tomorrow.','wrong'],['No estoy seguro/a.','unknown']],explanation:'“How was your weekend?” pregunta por el pasado. “It was great! I visited my family” responde con sentido.'},
    {q:'Mini práctica: completa la idea.',hint:'“Yesterday, I ___ to work.”',options:[
      ['go','wrong'],['went','right'],['going','wrong'],['No estoy seguro/a.','unknown']],explanation:'“Yesterday” sitúa la acción en el pasado: “I went to work.”'}
  ];
  function recommend(answers){const points={};answers.slice(0,3).forEach((a,i)=>{if(profiles[a])points[a]=(points[a]||0)+(i===0?3:1)});return Object.keys(points).sort((a,b)=>points[b]-points[a])[0]||'conversacion'}
  if(typeof module!=='undefined'&&module.exports){module.exports={questions,profiles,recommend};return}
  const app=document.getElementById('assessment-app');if(!app)return;
  let step=0,answers=[],chosen=null,started=false;
  const track=(name,data={})=>window.ercTrack?.(name,data);
  const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  function render(){
    app.replaceChildren();const q=questions[step];const top=node('div','assessment-top');top.append(node('strong','','Pregunta '+(step+1)+' de '+questions.length));const prog=node('progress','assessment-native-progress');prog.max=questions.length;prog.value=step+1;prog.setAttribute('aria-label','Progreso');top.append(prog);app.append(top);
    const heading=node('h2','',q.q);heading.tabIndex=-1;app.append(heading,node('p','assessment-hint',q.hint));
    const form=node('form','assessment-form');const field=node('fieldset');field.append(node('legend','sr-only','Selecciona una respuesta'));
    q.options.forEach(([label,value],i)=>{const l=node('label','assessment-option');const r=node('input');r.type='radio';r.name='answer';r.value=String(i);r.required=true;r.checked=chosen===i;l.append(r,node('span','',label));field.append(l)});form.append(field);
    const actions=node('div','assessment-actions');if(step>0){const back=node('button','btn outline','Atrás');back.type='button';back.onclick=()=>{step--;chosen=answers[step]?.index??null;render();app.querySelector('h2').focus()};actions.append(back)}const next=node('button','btn',step===questions.length-1?'Ver mi perfil':'Continuar');next.type='submit';actions.append(next);form.append(actions);
    form.addEventListener('submit',e=>{e.preventDefault();const selected=form.elements.answer.value;if(selected==='')return;if(!started){started=true;track('assessment_start')};const n=Number(selected);answers[step]={index:n,value:q.options[n][1]};if(step<questions.length-1){step++;chosen=answers[step]?.index??null;render();app.querySelector('h2').focus()}else result()});app.append(form);
  }
  function link(text,href,cls,placement){const a=node('a',cls,text);a.href=href;a.dataset.placement=placement;return a}
  function result(){
    const id=recommend(answers.map(x=>x.value)),p=profiles[id];
    app.replaceChildren();const h=node('h2','','Tu punto de partida: '+p.name);h.tabIndex=-1;app.append(node('p','eyebrow','Tu perfil orientativo'),h,node('p','profile-focus',p.focus),node('h3','','Prueba este paso hoy'),node('p','',p.tip));
    const feedback=node('div','assessment-feedback');feedback.append(node('h3','','Repaso de las dos mini prácticas'));questions.slice(3).forEach((q,i)=>{const selected=answers[i+3];const row=node('div','feedback-row');row.append(node('strong','',selected.value==='right'?'Respuesta adecuada':'Puedes practicar esta idea'),node('p','',q.explanation));feedback.append(row)});app.append(feedback,node('p','micro','La recomendación se basa en tus metas declaradas; los dos ejercicios son ejemplos, no una evaluación oficial de nivel.'));
    const actions=node('div','assessment-actions');const cfg=window.ERC_CONFIG||{};const a=link('Compartir mi perfil por WhatsApp','https://wa.me/'+(cfg.phone||'50575281644')+'?text='+encodeURIComponent('Hola ERC Academy, completé la evaluación orientativa y me interesa '+p.name+'. ¿Podemos conversar sobre mis metas?'),'btn','assessment_result');a.target='_blank';a.rel='noopener noreferrer';a.dataset.program=id;actions.append(a,link('Ver curso','/tipos-de-cursos/#'+id,'btn outline','assessment_result'));const book=link('Reserva tu clase gratis',cfg.booking||'https://calendar.app.google/dT9HURDSafqhZkSd6','text-link','assessment_result');book.target='_blank';book.rel='noopener noreferrer';book.dataset.program=id;actions.append(book);app.append(actions,link('Ver línea de tiempo','/lineas-de-tiempo/'+p.slug+'/','text-link','assessment_result'));
    const reset=node('button','assessment-reset','Repetir evaluación');reset.type='button';reset.onclick=()=>{step=0;answers=[];chosen=null;started=false;render();app.querySelector('h2').focus()};app.append(reset);track('assessment_complete',{profile:id,program:id});h.focus();
  } render();
})();
