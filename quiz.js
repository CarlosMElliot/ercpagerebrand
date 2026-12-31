(() => {
  const q = window.ERC_QUESTIONS || [], root = document.querySelector('#quiz');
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
    window.ercTrack?.(repeating ? 'video_replay' : 'video_load');
  }
  loader?.addEventListener('click', () => loadVideo());
  replay?.addEventListener('click', () => loadVideo(true));

  let i = 0, score = 0, answered = false, choices = [];
  const count = $('quiz-count'), question = $('quiz-question'), options = $('quiz-options');
  const feedback = $('quiz-feedback'), next = $('next'), progress = root.querySelector('.progress');
  const body = $('quiz-body'), results = $('quiz-results'), hint = $('quiz-hint');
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
        if (i === 0) { stage('answer'); window.ercTrack?.('quiz_start'); }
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
        setProgress(i+1);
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
    count.textContent = 'Activity complete';
    const pct = Math.round(score/q.length*100);
    $('result-percent').textContent = pct+'%';
    $('result-ring').style.setProperty('--score',pct+'%');
    $('result-score').textContent = score+' of '+q.length+' correct';
    $('result-note').textContent = score === q.length ? 'Excellent work. You identified all the details in this activity.' : 'Review the explanations below, then listen again and try the challenge once more.';
    $('review-count').textContent = '('+(q.length-score)+' to revisit)';
    const list = $('review-list'); list.replaceChildren();
    q.forEach((item,k) => {
      const row=document.createElement('div'), title=document.createElement('strong'), status=document.createElement('p'), correct=document.createElement('p'), note=document.createElement('p');
      row.className='lc-review-item'; title.textContent=(k+1)+'. '+item.question;
      const ok=choices[k]===item.answer;
      status.className='lc-review-status'+(ok?'':' missed'); status.textContent=ok?'✓ Correct':'✕ Your answer: '+item.options[choices[k]];
      correct.textContent='Correct answer: '+item.options[item.answer]; note.textContent=item.why;
      row.append(title,status,correct,note);list.append(row);
    });
    window.ercTrack?.('quiz_complete',{score,total:q.length});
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
    window.ercTrack?.('quiz_restart');
  });
  setProgress(0);render();
})();
