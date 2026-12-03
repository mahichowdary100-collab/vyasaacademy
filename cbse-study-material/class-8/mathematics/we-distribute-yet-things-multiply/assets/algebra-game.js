(() => {
  'use strict';
  const game = document.querySelector('[data-algebra-game]');
  if (!game) return;
  const config = window.VyasaAlgebraMissions;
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
  const key = 'vyasa:class8:algebra:missions';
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
    drawMap();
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
      visual.className='alg-output'; visual.setAttribute('aria-label','Problem layout');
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
    const topics = [topic];
    const pool = shuffled(config.filter(q => q.kind === 'MCQ' && (topic === 'all' || topics.includes(q.topicId))));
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
      const deadline = Date.now() + Math.max(90000, questions.length * 18000);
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
      ['Algebra Kingdom', 52, 468],
      ['All ten algebra missions completed', 39, 566],
      ['Class 8 Mathematics · Algebraic identities', 32, 690]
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
      link.download = 'vyasa-algebra-kingdom-certificate.png';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  });

  function drawMap() {
    const map=game.querySelector('[data-kingdom-map]');
    const ctx=map.getContext('2d');
    ctx.clearRect(0,0,720,380);
    ctx.fillStyle='#10243c';
    ctx.fillRect(0,0,720,380);
    const points=[[80,272],[196,264],[294,290],[402,252],[543,291],[626,203],[549,135],[408,155],[274,118],[115,112]];
    ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.strokeStyle='#4c8691';
    ctx.lineWidth=9;
    ctx.stroke();
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='700 21px system-ui';
    points.forEach(([x,y],i)=>{
      const options=setup.elements.mission.options;
      const done=records[options[i].value];
      ctx.fillStyle=done?'#b6efce':'#ddaf64';
      ctx.beginPath();
      ctx.arc(x,y,24,0,2*Math.PI);
      ctx.fill();
      ctx.fillStyle='#10243c';
      ctx.fillText(String(i+1),x,y);
    });
    ctx.fillStyle='#f6f3e8';
    ctx.textAlign='left';
    ctx.font='600 31px Georgia';
    ctx.fillText('Algebra Kingdom',32,48);
  }

  drawBadges();
  renderProgress('Choose a mission to begin.');


  const bot=document.getElementById('beat-algebra-bot');
  const botForm=bot.querySelector('[data-bot-form]');
  const clue=bot.querySelector('[data-bot-clue]');
  const feedbackBot=bot.querySelector('[data-bot-result]');
  const summary=bot.querySelector('[data-bot-score]');
  const botKey='vyasa:class8:algebra:bot-wins';
  const algebra=window.VyasaAlgebra;
  let answer, deadline, won=0, total=0, working, requireExpansion=false;
  let best=0;
  try {best=Number(localStorage.getItem(botKey))||0;} catch {}
  bot.querySelector('[data-bot-next]').addEventListener('click',()=>{
    const level=Number(bot.querySelector('[data-bot-level]').value);
    const a=3+Math.floor(Math.random()*26), b=2+Math.floor(Math.random()*8);
    const tasks=[
      ['Expand '+a+'(x+'+b+').',a+'(x+'+b+')','Multiply the outside factor by each term.'],
      ['Find '+(a+80)+' × 99.',String((a+80)*99),'Subtract one copy from one hundred copies.'],
      ['Expand (x−'+b+')².','(x-'+b+')²','Both cross-products are negative.'],
      ['Expand and collect ('+a+'x−'+b+')(x+3)−3('+a+'x−'+b+').',a+'x²-'+b+'x','Factor first or distribute both products.'],
      ['Find the missing coefficient of x in (x+'+a+')(x−'+b+').',String(a-b),'Add the signed cross-product coefficients.'],
      ['Correct (x+'+b+')² = x²+'+b*b+'.','(x+'+b+')²','A square of a sum has two cross-products.']
    ];
    const pairs=[[0,1],[2,4],[3,5]][level];
    const task=tasks[pairs[Math.floor(Math.random()*pairs.length)]];
    const seconds=[60,52,44][level];
    [clue.textContent,answer,working]=task;
    requireExpansion=/^(Expand|Correct)/.test(task[0]);
    clue.textContent+=' You have '+seconds+' seconds.';
    deadline=Date.now()+seconds*1000;
    botForm.hidden=false;
    botForm.reset();
    feedbackBot.textContent='';
    botForm.elements.answer.focus();
  });
  bot.querySelector('[data-bot-hint]').addEventListener('click',()=>{feedbackBot.textContent=working||'';});
  botForm.addEventListener('submit',e=>{
    e.preventDefault();
    if(!answer)return;
    try {
      const correct=algebra.equivalent(botForm.elements.answer.value,answer);
      if(Date.now()<deadline && !correct){feedbackBot.textContent='Try again. '+working;return;}
      if(Date.now()<deadline && requireExpansion && !algebra.expanded(botForm.elements.answer.value)){
        feedbackBot.textContent='The expression is equivalent. Expand the brackets to finish.';
        return;
      }
      total++;
      if(correct && Date.now()<deadline){
        won++;
        best=Math.max(best,won);
        try { localStorage.setItem(botKey,String(best)); } catch {}
        feedbackBot.textContent='Correct. You beat the Algebra Bot.';
      } else feedbackBot.textContent='Time expired. A correct form is '+algebra.format(algebra.parse(answer))+'.';
      answer=null;
      botForm.hidden=true;
      summary.textContent='Wins this session: '+won+' of '+total+'. Local high score: '+best+'.';
    } catch(error){feedbackBot.textContent=error.message;}
  });
})();
