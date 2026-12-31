(() => {
  const q = window.ERC_LISTENING?.questions || window.ERC_QUESTIONS || [], root = document.querySelector('#quiz');
  if (!root || !q.length) return;
  const $ = id => document.getElementById(id);
  const video = $('video'), loader = $('load-video'), thumb = $('lc-thumbnail'), replay = $('replay-video');
  let thumbnailRetried = false;
  if (thumb) {
    const fallback = () => {
      if (!thumbnailRetried) {
        thumbnailRetried = true;
        thumb.src = 'https://i.ytimg.com/vi/LnlKwzc_TNA/hqdefault.jpg';
      } else thumb.hidden = true;
    };
    thumb.addEventListener('error', fallback);
    thumb.addEventListener('load', () => { if (thumb.naturalWidth < 200) fallback(); });
    if (thumb.complete && thumb.naturalWidth < 200) fallback();
  }
  const stage = name => {
    const names = ['listen','answer','review'], current = names.indexOf(name);
    document.querySelectorAll('.lc-stage').forEach(el => {
      const index = names.indexOf(el.dataset.stage);
      el.classList.toggle('active', index === current);
      el.classList.toggle('done', index < current);
      if (index === current) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
    });
  };
  function loadVideo(repeating = false) {
    const frame = document.createElement('iframe');
    frame.title = 'English listening practice – first 30 seconds';
    frame.src = 'https://www.youtube-nocookie.com/embed/LnlKwzc_TNA?start=0&end=30&rel=0&playsinline=1&hl=en&autoplay=1';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    video.replaceChildren(frame);
    replay.hidden = false;
    track(repeating ? 'video_replay' : 'video_load');
  }
  loader?.addEventListener('click', () => loadVideo());
  replay?.addEventListener('click', () => loadVideo(true));

  let i = 0, score = 0, answered = false, choices = [];
  const count = $('quiz-count'), question = $('quiz-question'), options = $('quiz-options');
  const feedback = $('quiz-feedback'), next = $('next'), progress = root.querySelector('.progress');
  const body = $('quiz-body'), results = $('quiz-results'), hint = $('quiz-hint');
  const moduleInfo = window.ERC_LISTENING;
  const moduleId = moduleInfo?.id || 'flagship';
  const track = (name,params={})=>window.ercTrack?.(name,{challenge_id:moduleId,...params});
  const skillDefs = [
    {id:'vocabulary',name:'Vocabulario en contexto',tip:'Reconoce el significado de palabras y expresiones según la situación.'},
    {id:'intention',name:'Intención del hablante',tip:'Distingue lo que alguien quiere comunicar, incluso cuando no lo dice de forma directa.'},
    {id:'details',name:'Detalles y conexiones',tip:'Sigue referencias, condiciones, plazos y datos específicos.'}
  ];
  const courses = {
    vocabulary:{id:'conversacional',name:'Inglés conversacional',href:'../tipos-de-cursos/#conversacion',reason:'Practica expresiones en contexto y comprensión de conversaciones naturales.'},
    intention:{id:'conversacional',name:'Inglés conversacional',href:'../tipos-de-cursos/#conversacion',reason:'Entrena la interpretación de intenciones y respuestas en conversaciones reales.'},
    details:{id:'neuroaprendizaje',name:'Aprendizaje basado en la neurociencia',href:'../tipos-de-cursos/#neuroaprendizaje',reason:'Explora la escucha, recuperación activa y respuesta guiada para practicar detalles y conexiones.'},
    grammar:{id:'gramatica',name:'Inglés enfocado en la gramática',href:'../tipos-de-cursos/#gramatica',reason:'En este reto conviene practicar cómo las condiciones y las formas verbales cambian el sentido de una frase.'},
    strong:{id:'conversacional',name:'Inglés conversacional',href:'../tipos-de-cursos/#conversacion',reason:'Continúa con conversaciones variadas y práctica guiada para aplicar lo que reconociste en situaciones nuevas.'}
  };
  const plans = {
    full_training:{name:'Full Training ERC',details:'$60 / mes · 60 min · 3 días por semana'},
    conversation_club:{name:'Conversation Club',details:'Precio y horario por consultar · práctica de conversación'},
    one_on_one:{name:'One-on-One',details:'$20 / hora · 60 min · práctica individual'},
    study_plus:{name:'Study Plus',details:'$120 / mes · 90 min por sesión · acompañamiento individual'}
  };
  let report = null;
  function setPlan() {
    if (!report) return;
    const plan = plans[$('lc-plan').value] || plans.full_training;
    $('lc-plan-details').textContent=plan.details;
    const summary = report.skills.map(s=>s.name+': '+s.correct+'/'+s.total).join('; ');
    const msg='Hola ERC Academy. Completé el reto '+(moduleInfo?.title||'Listening Challenge')+' ('+score+'/'+q.length+' respuestas correctas). Mi resultado por habilidad: '+summary+'. Me interesa '+report.course.name+' y consultar la modalidad '+plan.name+'. ¿Me pueden orientar?';
    const wa=$('lc-result-wa');
    wa.href='https://wa.me/50575281644?text='+encodeURIComponent(msg);
    wa.dataset.program=$('lc-plan').value;
  }
  function buildReport() {
    const skills=skillDefs.map(s=>{
      const indices=q.map((item,k)=>item.group===s.id?k:-1).filter(k=>k!==-1);
      const correct=indices.filter(k=>choices[k]===q[k].answer).length;
      return {...s,correct,total:indices.length,ratio:indices.length?correct/indices.length:0};
    }).filter(s=>s.total);
    const lowest=Math.min(...skills.map(s=>s.ratio)), weaker=skills.filter(s=>s.ratio===lowest), perfect=score===q.length;
    const key=perfect?'strong':moduleId==='flagship'&&choices[6]!==q[6].answer&&choices[7]!==q[7].answer?'grammar':weaker[0].id;
    const course=courses[key];
    const weakest=perfect?'':weaker.map(s=>s.name.toLowerCase()).join(' y ');
    const box=$('skill-breakdown');box.replaceChildren();
    skills.forEach(s=>{
      const row=document.createElement('div'), label=document.createElement('div'), name=document.createElement('strong'), num=document.createElement('span'), bar=document.createElement('div'), fill=document.createElement('span'), desc=document.createElement('small');
      row.className='lc-skill-row'+(!perfect&&s.ratio===lowest?' focus':''); label.className='lc-skill-label';name.textContent=s.name;num.textContent=s.correct+' / '+s.total;
      bar.className='lc-skill-track';bar.setAttribute('role','meter');bar.setAttribute('aria-label',s.name);bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax',String(s.total));bar.setAttribute('aria-valuenow',String(s.correct));fill.style.width=(100*s.ratio)+'%';bar.append(fill);
      desc.textContent=(!perfect&&s.ratio===lowest?'Prioridad sugerida · ':'')+s.tip;label.append(name,num);row.append(label,bar,desc);box.append(row);
    });
    $('recommend-title').textContent=course.name;
    $('recommend-reason').textContent=(perfect?'¡Completaste todas las preguntas correctamente! ':'En este reto, tu menor proporción de aciertos fue en '+weakest+'. ')+course.reason+' Es una sugerencia de práctica, no un diagnóstico.';
    $('recommend-course').href=course.href;
    report={skills,course,key};
    $('lc-plan').value='full_training';setPlan();
    track('listening_result_view',{score,total:q.length,recommended_course:course.id,focus_skill:key});
  }
  $('lc-plan').addEventListener('change',()=>{setPlan();track('listening_plan_select',{plan:$('lc-plan').value,course:report?.course.id})});
  $('recommend-course').addEventListener('click',()=>track('listening_course_click',{course:report?.course.id}));
  $('lc-result-wa').addEventListener('click',()=>track('listening_result_whatsapp_click',{plan:$('lc-plan').value,course:report?.course.id}));
  $('lc-result-book').addEventListener('click',()=>track('listening_result_booking_click',{course:report?.course.id}));
  document.querySelectorAll('[data-challenge-card]').forEach(card=>{
    const current=card.dataset.challengeCard===moduleId;
    if(current)card.setAttribute('aria-current','true');
    card.addEventListener('click',()=>track('listening_challenge_select',{next_challenge:card.dataset.challengeCard}));
  });
  track('listening_challenge_view');
  function setupSimulation() {
    if (!moduleInfo?.script) return;
    $('lc-hero-title').textContent=moduleInfo.title+'.';
    $('lc-hero-description').textContent='Un escenario original en inglés, seis preguntas y una recomendación según tus respuestas.';
    $('lc-duration').textContent=moduleInfo.duration;
    $('lc-total').textContent=q.length;
    $('lc-time').textContent=moduleInfo.duration;
    $('lc-current-module').textContent=moduleInfo.label+' · Audio simulado';
    $('lc-video-heading').textContent='Escucha el escenario';
    $('lc-listen-tip').textContent='Escucha primero a velocidad normal. Repite si lo necesitas. Si el audio no carga, abre el texto y usa el reto como práctica de lectura.';
    $('lc-disclaimer').textContent='Escenario original de ERC · narración generada con IA, no una grabación real. El resultado refleja tus respuestas a este reto y no certifica tu nivel ni que hayas escuchado el audio.';
    $('lc-video-meta').textContent='Material original ERC · narración generada con IA · foto ilustrativa';
    document.title=moduleInfo.title+' | Listening Challenge | ERC Academy';
    const panel=document.createElement('div'), controls=document.createElement('div'), play=document.createElement('button'), slow=document.createElement('button'), stop=document.createElement('button'), status=document.createElement('p');
    panel.className='lc-sim-player';controls.className='lc-sim-controls';
    const poster=document.createElement('button'), photo=document.createElement('img');
    poster.type='button';poster.className='lc-video-preview lc-sim-preview';poster.setAttribute('aria-label','Reproducir audio: '+moduleInfo.title);
    photo.src='../assets/listening/'+moduleId+'-cover.webp';photo.alt='';photo.width=1200;photo.height=800;photo.decoding='async';
    poster.innerHTML='<span class="lc-poster-fallback" aria-hidden="true"><span>LISTENING PRACTICE</span><strong></strong></span><span class="lc-video-shade"></span><span class="lc-play" aria-hidden="true"><span>▶</span></span><span class="lc-poster-caption">Escuchar fragmento</span><span class="lc-video-duration">0:39</span>';
    poster.querySelector('strong').textContent=moduleInfo.title;
    poster.querySelector('.lc-poster-fallback').after(photo);
    photo.addEventListener('error',()=>{photo.hidden=true;});
    video.replaceChildren(poster);
    play.type=slow.type=stop.type='button';play.textContent='▶ Escuchar';slow.textContent='Escuchar lento';slow.className='secondary';stop.textContent='Detener';stop.className='secondary';stop.disabled=true;status.setAttribute('role','status');status.textContent='Escucha antes de responder.';
    controls.append(play,slow,stop);panel.append(controls,status);video.after(panel);replay.hidden=true;
    const transcript=document.createElement('details'), summary=document.createElement('summary'), text=document.createElement('p');transcript.className='lc-sim-transcript';summary.textContent='Ver texto (alternativa de lectura)';text.lang='en';text.textContent=moduleInfo.script;transcript.append(summary,text);$('lc-video-meta').after(transcript);
    const player=document.createElement('audio');
    player.src='../assets/listening/'+moduleId+'.mp3';
    player.controls=true;player.preload='metadata';player.className='lc-sim-audio';
    player.setAttribute('aria-label','Audio del escenario '+moduleInfo.title);
    controls.after(player);
    function speak(rate) {
      player.currentTime=0;player.playbackRate=rate;
      player.play().catch(()=>{status.textContent='No se pudo reproducir el audio. Usa el texto como práctica alternativa.';});
      track('listening_simulation_play',{rate});
    }
    poster.addEventListener('click',()=>{if(!player.paused){player.pause();}else if(player.currentTime>0&&!player.ended){player.play().catch(()=>{status.textContent='No se pudo reproducir el audio.';});}else{speak(1);}});play.addEventListener('click',()=>speak(1));slow.addEventListener('click',()=>speak(.8));
    stop.addEventListener('click',()=>{player.pause();player.currentTime=0;status.textContent='Audio detenido.';});
    const setPosterPlaying=playing=>{poster.querySelector('.lc-play>span').textContent=playing?'Ⅱ':'▶';poster.querySelector('.lc-poster-caption').textContent=playing?'Pausar audio':'Escuchar fragmento';poster.setAttribute('aria-label',(playing?'Pausar audio: ':'Reproducir audio: ')+moduleInfo.title);};
    player.addEventListener('play',()=>{setPosterPlaying(true);stop.disabled=false;status.textContent='Reproduciendo en inglés…';});
    player.addEventListener('pause',()=>{setPosterPlaying(false);stop.disabled=true;if(!player.ended)status.textContent='Audio en pausa.';});
    player.addEventListener('ended',()=>{setPosterPlaying(false);stop.disabled=true;status.textContent='Audio completo. Puedes repetirlo.';track('listening_audio_completed');});
    player.addEventListener('error',()=>{status.textContent='No se pudo cargar el audio. Abre el texto como alternativa.';poster.disabled=true;play.disabled=true;slow.disabled=true;stop.disabled=true;});
    transcript.addEventListener('toggle',()=>{if(transcript.open)track('listening_transcript_open')});

  }
  setupSimulation();
  progress.setAttribute('aria-valuemax', String(q.length));
  function setProgress(n) {
    const pct = Math.round(100*n/q.length);
    progress.setAttribute('aria-valuenow', String(n));
    progress.firstElementChild.style.width = pct+'%';
    $('quiz-percent').textContent = pct+'%';
    $('quiz-score').textContent = score+' correct';
  }
  function render() {
    answered = false;
    next.hidden = true;
    feedback.hidden = true;
    feedback.replaceChildren();
    feedback.classList.remove('is-wrong');
    hint.textContent = 'Choose one answer.';
    count.textContent = 'Question '+(i+1)+' of '+q.length;
    $('quiz-kind').textContent = q[i].kind || 'Listening comprehension';
    question.textContent = q[i].question;
    options.replaceChildren();
    q[i].options.forEach((o,j) => {
      const b = document.createElement('button'), letter = document.createElement('span'), answer = document.createElement('span'), state = document.createElement('span');
      b.type = 'button'; b.className = 'lc-option';
      letter.className = 'lc-letter'; letter.textContent = String.fromCharCode(65+j); letter.setAttribute('aria-hidden','true');
      answer.className = 'lc-option-text'; answer.textContent = o;
      state.className = 'lc-option-state';
      b.append(letter, answer, state);
      b.addEventListener('click', () => {
        if (answered) return;
        if (i === 0) { stage('answer'); track('quiz_start'); }
        answered = true;
        const ok = j === q[i].answer;
        choices[i] = j;
        if (ok) score++;
        [...options.children].forEach((x,k) => {
          x.disabled = true;
          if (k === q[i].answer) { x.classList.add('correct'); x.lastElementChild.textContent = '✓ Correct'; }
          else if (k === j) { x.classList.add('wrong'); x.lastElementChild.textContent = '✕'; }
        });
        const heading = document.createElement('strong'), explanation = document.createElement('span');
        heading.textContent = ok ? 'Correct!' : 'Not quite. Here’s why:';
        explanation.textContent = q[i].why+' '+q[i].focus;
        feedback.append(heading,explanation);
        feedback.classList.toggle('is-wrong', !ok);
        feedback.hidden = false;
        setProgress(i+1); track('listening_question_answered',{question_number:i+1,skill:q[i].group,correct:ok});
        next.textContent = i === q.length-1 ? 'See results →' : 'Next question →';
        hint.textContent = '';
        next.hidden = false;
        next.focus({preventScroll:true});
      });
      options.append(b);
    });
  }
  function showResults() {
    stage('review');
    body.hidden = true;
    results.hidden = false;
    count.textContent = 'Reto completado';
    const pct = Math.round(score/q.length*100);
    $('result-percent').textContent = pct+'%';
    $('result-ring').style.setProperty('--score',pct+'%');
    $('result-score').textContent = score+' de '+q.length+' respuestas correctas';
    $('result-note').textContent = score === q.length ? '¡Excelente! Respondiste correctamente todas las preguntas de esta actividad.' : 'Vuelve a escuchar, revisa tus respuestas y descubre qué aspectos puedes fortalecer.';
    $('review-count').textContent = '('+(q.length-score)+' por revisar)';
    const list = $('review-list'); list.replaceChildren();
    q.forEach((item,k) => {
      const row=document.createElement('div'), title=document.createElement('strong'), status=document.createElement('p'), correct=document.createElement('p'), note=document.createElement('p');
      row.className='lc-review-item'; row.lang='en'; title.textContent=(k+1)+'. '+item.question;
      const ok=choices[k]===item.answer;
      status.className='lc-review-status'+(ok?'':' missed'); status.textContent=ok?'✓ Correct':'✕ Your answer: '+item.options[choices[k]];
      correct.textContent='Correct answer: '+item.options[item.answer]; note.textContent=item.why;
      row.append(title,status,correct,note);list.append(row);
    });
    buildReport(); track('quiz_complete',{score,total:q.length});
    $('result-heading').focus({preventScroll:true});
  }
  next.addEventListener('click', () => {
    if (!answered) return;
    if (i < q.length-1) { i++; render(); question.focus({preventScroll:true}); }
    else showResults();
  });
  $('restart').addEventListener('click', () => {
    i=0;score=0;choices=[];answered=false;
    results.hidden=true;body.hidden=false;$('result-review').open=false;
    stage('listen');setProgress(0);render();question.focus({preventScroll:true});
    report=null;track('quiz_restart');
  });
  setProgress(0);render();
})();
