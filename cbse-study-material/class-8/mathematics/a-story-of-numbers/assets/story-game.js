(() => {
  'use strict';
  const game = document.querySelector('[data-story-game]');
  if (!game) return;
  const asset = new URL('symbols/', document.currentScript.src);
  const config = window.VyasaChapterQuestionBank;
  const setup = game.querySelector('[data-game-setup]');
  const round = game.querySelector('[data-game-round]');
  const clock = game.querySelector('[data-game-clock]');
  const prompt = game.querySelector('[data-game-prompt]');
  const image = game.querySelector('[data-game-image]');
  const optionBox = game.querySelector('[data-game-options]');
  const next = game.querySelector('[data-game-next]');
  const hint = game.querySelector('[data-game-hint]');
  const feedback = game.querySelector('[data-game-feedback]');
  const status = game.querySelector('[data-game-score]');
  const title = game.querySelector('[data-game-title]');
  const badges = game.querySelector('[data-game-badges]');
  const certificate = game.querySelector('[data-game-certificate]');
  const key = 'vyasa:story-numbers:missions';
  const records = {};
  const levelRank = ['Easy', 'Medium', 'Challenging'];
  const signLabels = {
    'egypt-2': 'Coiled rope sign', 'egypt-3': 'Lotus sign',
    'maya-0': 'Shell-shaped sign', 'wedge-10': 'Corner-shaped wedge'
  };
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
    if (question.sign) {
      const icon = document.createElement('img');
      icon.src = new URL(question.sign + '.webp', asset);
      icon.alt = signLabels[question.sign] || 'Numeral sign';
      icon.className = 'story-glyph';
      icon.width = 45;
      icon.height = 38;
      image.append(icon);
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
    const pool = shuffled(config.questions.filter(q => q.kind === 'MCQ' && (topic === 'Mixed' || q.topic === topic)));
    const rank = levelRank.indexOf(level);
    pool.sort((a, b) => Math.abs(levelRank.indexOf(a.level) - rank) - Math.abs(levelRank.indexOf(b.level) - rank));
    const questions = pool.slice(0, topic === 'Mixed' ? 5 : 2 + rank);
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
    const hints = {
      'Early counting': 'Put items into pairs or bundles. Add unmatched items at the end.',
      Roman: 'Check whether a smaller sign belongs to an approved subtractive pair.',
      Egyptian: 'Multiply the value of each sign by how many times it occurs.',
      Babylonian: 'Use the weights 1, 60 and 3600 from the right.',
      Maya: 'Read 1, 20 and 360 from the bottom in the textbook model.',
      'Chinese rods': 'Start with zong at the units position and alternate across the columns.',
      'Decimal and zero': 'Write each digit above its place weight.'
    };
    feedback.textContent = 'Hint · ' + (hints[run.questions[run.position].topic] || 'Use the exchange rate to name every weight.');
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
      ['Number System Time Machine', 52, 468],
      ['All eight missions completed', 39, 566],
      ['Class 8 Mathematics · A Story of Numbers', 32, 690]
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
      link.download = 'vyasa-number-system-time-machine-certificate.png';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  });

  drawBadges();
  renderProgress('Choose a mission to begin.');
})();
