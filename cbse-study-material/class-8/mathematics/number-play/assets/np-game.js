(() => {
  'use strict';
  const game = document.querySelector('[data-np-game]');
  if (!game) return;
  const config = window.VyasaChapterQuestionBank;
  const setup = game.querySelector('[data-setup]');
  const round = game.querySelector('[data-round]');
  const clock = game.querySelector('[data-clock]');
  const prompt = game.querySelector('[data-question]');
  const image = game.querySelector('[data-picture]');
  const optionBox = game.querySelector('[data-options]');
  const next = game.querySelector('[data-next]');
  const hint = game.querySelector('[data-hint]');
  const feedback = game.querySelector('[data-answer]');
  const status = game.querySelector('[data-score]');
  const title = game.querySelector('[data-round-title]');
  const badges = game.querySelector('[data-badges]');
  const certificate = game.querySelector('[data-certificate]');
  const key = 'vyasa:class8:number-play:missions';
  const records = {};
  const levelRank = ['Easy', 'Medium', 'Challenging'];
  let xp = 0;
  let run;
  let interval;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    Object.assign(records, saved.records);
    xp = Number(saved.xp) || 0;
  } catch {}

  function drawBadges() {
    badges.replaceChildren();
    Array.from(setup.elements.mission.options).forEach(option => {
      const li = document.createElement('li');
      const record = records[option.value];
      li.textContent = option.textContent + (record ? ' · Badge earned · Best ' + record.points + ' points' : ' · Available');
      badges.append(li);
    });
    certificate.disabled = Array.from(setup.elements.mission.options).some(option => !records[option.value]);
  }

  function renderProgress(report) {
    status.textContent = report + ' Total XP: ' + xp + '.';
  }

  function stopClock() {
    window.clearInterval(interval);
    interval = undefined;
  }

  function finish(expired) {
    stopClock();
    run.finished = true;
    round.hidden = true;
    clock.hidden = true;
    if (!expired && run.correct === run.questions.length) {
      const best = records[run.topic]?.points || 0;
      records[run.topic] = { points: Math.max(best, run.points) };
    }
    xp += run.points;
    try { localStorage.setItem(key, JSON.stringify({ xp, records })); } catch {}
    drawBadges();
    renderProgress((expired ? 'Time is up. ' : 'Mission complete. ') +
      run.correct + ' of ' + run.questions.length + ' correct. You earned ' + run.points + ' XP.');
    setup.querySelector('button').focus();
  }

  function show() {
    const question = run.questions[run.position];
    run.answered = false;
    run.usedHint = false;
    title.textContent = run.label + ' · ' + (run.position + 1) + ' of ' + run.questions.length;
    prompt.textContent = question.prompt;
    image.replaceChildren();
    optionBox.replaceChildren();
    feedback.textContent = '';
    hint.disabled = false;
    next.hidden = true;
    if (question.visual) {
      const visual=document.createElement('pre');
      visual.className='np-columns';
      visual.textContent=question.visual;
      image.append(visual);
    }
    question.options.forEach((value, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = value;
      button.addEventListener('click', () => {
        if (run.answered || run.finished) return;
        run.answered = true;
        const correct = index === question.correct;
        if (correct) {
          run.correct++;
          run.points += run.usedHint ? 5 : 10;
        }
        feedback.textContent = (correct ? 'Correct. ' : 'Answer: ' + question.options[question.correct] + '. ') + question.answer;
        optionBox.querySelectorAll('button').forEach(control => { control.disabled = true; });
        hint.disabled = true;
        next.hidden = false;
        next.textContent = run.position + 1 === run.questions.length ? 'Finish mission' : 'Next question';
        next.focus();
      });
      optionBox.append(button);
    });
    optionBox.querySelector('button').focus();
  }

  function shuffled(items) {
    const list = [...items];
    for (let i = list.length - 1; i > 0; i--) {
      const other = Math.floor(Math.random() * (i + 1));
      [list[other], list[i]] = [list[i], list[other]];
    }
    return list;
  }

  setup.addEventListener('submit', event => {
    event.preventDefault();
    stopClock();
    const data = new FormData(setup);
    const topic = data.get('mission');
    const level = data.get('level');
    const label = setup.elements.mission.selectedOptions[0].textContent;
    const topics = topic === 'rules' ? ['N08','N09','N10','N11','N12'] : [topic];
    const pool = shuffled(config.questions.filter(q => q.kind === 'MCQ' && (topic === 'all' || topics.includes(q.topicId))));
    const rank = levelRank.indexOf(level);
    pool.sort((a,b)=>Math.abs(levelRank.indexOf(a.level)-rank)-Math.abs(levelRank.indexOf(b.level)-rank));
    const questions = topic==='all'
      ? Array.from(new Set(pool.map(q=>q.topicId)), id=>pool.find(q=>q.topicId===id))
      : pool.slice(0,2+rank);
    run = { topic, label, questions, position: 0, points: 0, correct: 0 };
    round.hidden = false;
    renderProgress('Mission in progress.');
    const timed = data.has('timed');
    clock.hidden = !timed;
    if (timed) {
      const deadline = Date.now() + 90000;
      const tick = () => {
        const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        clock.textContent = seconds + ' seconds remaining';
        if (!seconds) finish(true);
      };
      interval = window.setInterval(tick, 250);
      tick();
    }
    show();
  });

  hint.addEventListener('click', () => {
    if (!run || run.answered || run.finished) return;
    run.usedHint = true;
    feedback.textContent = 'Hint · ' + run.questions[run.position].hint;
  });

  next.addEventListener('click', () => {
    if (!run || !run.answered || run.finished) return;
    run.position++;
    if (run.position >= run.questions.length) finish(false);
    else show();
  });

  certificate.addEventListener('click', () => {
    if (certificate.disabled) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f9efe1';
    ctx.fillRect(0, 0, 1400, 900);
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#794f32';
    ctx.strokeRect(50, 50, 1300, 800);
    ctx.fillStyle = '#312119';
    ctx.textAlign = 'center';
    const lines = [
      ['VYASA ACADEMY', 38, 198],
      ['Certificate of Completion', 66, 328],
      ['Number Play · Master Number Detective', 52, 468],
      ['All ten detective missions completed', 39, 566],
      ['Class 8 Mathematics · Number Play', 32, 690]
    ];
    for (const [text, size, y] of lines) {
      ctx.font = size + 'px Georgia, serif';
      ctx.fillText(text, 700, y);
    }
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'vyasa-number-detective-certificate.png';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  });

  drawBadges();
  renderProgress('Choose a mission to begin.');

  const bot=document.getElementById('beat-bot');
  const n=window.VyasaNumberPlay;
  if(bot && n) {
    const form=bot.querySelector('[data-bot-form]');
    const mark=bot.querySelector('[data-bot-result]');
    const clue=bot.querySelector('[data-bot-clue]');
    let solution=0n;
    bot.querySelector('[data-bot-next]').addEventListener('click',()=>{
      const first=20+Math.floor(Math.random()*90);
      const last=first+64;
      const clueValue=BigInt(first+Math.floor(Math.random()*65));
      const r=n.mod(clueValue,4), dr=n.digitalRoot(clueValue);
      solution=Array.from({length:65},(_,i)=>BigInt(first+i)).find(x=>n.mod(x,4)===r && n.digitalRoot(x)===dr);
      clue.textContent='Find the smallest integer from '+first+' to '+last+' that leaves remainder '+r+' when divided by four and has digital root '+dr+'.';
      form.hidden=false;
      form.reset();
      form.elements.answer.focus();
      mark.textContent='';
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();
      try {
        const answer=n.integer(form.elements.answer.value);
        if(answer===solution) {
          mark.textContent='Correct. That is the smallest value satisfying both conditions.';
          try {
            const key='vyasa:class8:number-play:bot';
            localStorage.setItem(key,String((Number(localStorage.getItem(key))||0)+1));
          } catch {}
        } else mark.textContent='Try the four possible residues, then use the digit sum to check the remaining candidates.';
      } catch(error){ mark.textContent=error.message; }
    });
  }
})();
