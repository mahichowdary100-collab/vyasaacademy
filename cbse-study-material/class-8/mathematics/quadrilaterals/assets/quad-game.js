(() => {
  'use strict';
  const game = document.querySelector('[data-quad-game]');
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
  const key = 'vyasa:class8:quadrilaterals:missions';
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

  function drawCity() {
    const canvas = game.querySelector('[data-city]');
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const districts = [
      'Academy', 'Workshop', 'Factory', 'Bridge', 'Diamond hall',
      'Kite park', 'Roof gardens', 'Tile plaza', 'Research centre', 'City hall'
    ];
    const completed = Array.from(setup.elements.mission.options).map(option => Boolean(records[option.value]));
    const width=canvas.width, height=canvas.height;
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle='#112644';
    ctx.fillRect(0,0,width,height);
    const tiles = [
      [[0,28],[50,28],[50,-22],[0,-22]],
      [[0,28],[68,28],[68,-10],[0,-10]],
      [[0,24],[62,24],[72,-12],[12,-12]],
      [[0,24],[62,24],[78,-18],[16,-18]],
      [[32,-24],[64,2],[32,29],[0,2]],
      [[31,-28],[58,-8],[31,28],[5,-8]],
      [[0,28],[70,28],[56,-18],[16,-18]],
      [[0,27],[25,4],[50,27],[25,50]],
      [[8,25],[68,25],[68,-25],[8,-25]],
      [[14,29],[61,29],[61,-18],[14,-18]]
    ];
    ctx.font='600 16px system-ui';
    ctx.textAlign='center';
    districts.forEach((label,i) => {
      const cx=84+(i%5)*168, cy=118+Math.floor(i/5)*184;
      const outline=completed[i]?'#72e3db':'#8293ac';
      ctx.strokeStyle=outline;
      ctx.lineWidth=1;
      ctx.setLineDash(completed[i]?[]:[5,5]);
      ctx.strokeRect(cx-72,cy-65,144,136);
      ctx.setLineDash([]);
      const shape=tiles[i];
      ctx.beginPath();
      shape.forEach(([x,y],j) => {
        if(!j) ctx.moveTo(cx-34+x,cy-15+y);
        else ctx.lineTo(cx-34+x,cy-15+y);
      });
      ctx.closePath();
      ctx.fillStyle=completed[i]?'#1d8d76':'#253c5b';
      ctx.fill();
      ctx.lineWidth=3;
      ctx.stroke();
      ctx.fillStyle=completed[i]?'#eefcff':'#c7d6eb';
      ctx.fillText(label,cx,cy+52);
    });
    canvas.setAttribute('aria-label','City blueprint. '+completed.filter(Boolean).length+' of 10 districts completed. Badge details follow.');
  }

  function drawBadges() {
    badges.replaceChildren();
    Array.from(setup.elements.mission.options).forEach(option => {
      const li = document.createElement('li');
      const record = records[option.value];
      li.textContent = option.textContent + (record ? ' · Badge earned · Best ' + record.points + ' points' : ' · Available');
      badges.append(li);
    });
    drawCity();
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
    if (question.image) {
      const picture = document.createElement('img');
      picture.src = question.image.src;
      picture.alt = question.image.alt;
      picture.width = 320;
      picture.height = 256;
      image.append(picture);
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
    const topics = topic === 'mix-grid' ? ['Q09','Q10'] : topic === 'mix-proof' ? ['Q04','Q05','Q13'] : [topic];
    const pool = shuffled(config.questions.filter(q => q.kind === 'MCQ' && (topic === 'all' || topics.includes(q.topicId))));
    const rank = levelRank.indexOf(level);
    pool.sort((a, b) => Math.abs(levelRank.indexOf(a.level) - rank) - Math.abs(levelRank.indexOf(b.level) - rank));
    const questions = pool.slice(0, topic === 'all' ? 5 : 2 + rank);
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
      ['Quadrilateral Quest', 52, 468],
      ['All ten architect missions completed', 39, 566],
      ['Class 8 Mathematics · Quadrilaterals', 32, 690]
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
      link.download = 'vyasa-geometry-architect-certificate.png';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  });

  drawBadges();
  renderProgress('Choose a mission to begin.');
})();
