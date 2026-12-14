(() => {
  'use strict';
  const root=document.querySelector('[data-letter-universe]');
  const M=window.VyasaLetterMissions, renderer=window.VyasaDecimalWorld;
  if(!root||!M||!renderer)return;
  const grid=root.querySelector('[data-world-grid]'), stage=root.querySelector('[data-world-stage]'), summary=root.querySelector('[data-world-summary]');
  const key='vyasa:class7:algebra:universe:v1';
  const ranks=['Letter-Number Explorer','Pattern Detective','Expression Builder','Coefficient Specialist','Substitution Scientist','Algebra Engineer','Simplification Master','Mathematical Architect','Galactic Algebra Champion','Grand Algebra Master'];
  const initial=()=>({xp:0,coins:0,history:[],worlds:{},mastery:{},difficulty:'Medium',quality:'Automatic',sound:false});
  let state=initial();
  try {
    const stored=JSON.parse(localStorage.getItem(key)||'null');
    if(stored?.worlds&&Array.isArray(stored.history))state={...state,...stored};
  }catch{}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
  const profile=world=>state.worlds[world]??=( {done:[],next:0,best:null,upgrade:0} );
  const count=()=>Object.values(state.worlds).reduce((n,world)=>n+world.done.length,0);
  const rank=()=>ranks[Math.min(ranks.length-1,Math.floor(count()/6))];
  function element(tag,text){
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    return node;
  }
  function button(text,action){
    const node=element('button',text);
    node.type='button';
    node.onclick=action;
    return node;
  }
  function setting(title,values,current,onChange){
    const label=element('label',title), select=element('select');
    values.forEach(value=>{
      const option=element('option',value);
      option.value=value;
      select.append(option);
    });
    select.value=current;
    select.onchange=()=>onChange(select.value);
    label.append(select);
    return label;
  }
  const styles=(tag,className,text)=>{
    const node=element(tag,text);
    node.className=className;
    return node;
  };
  const note=(title,text)=>{
    const box=element('details');
    box.append(element('summary',title),element('p',text));
    return box;
  };
  function updateSummary(){
    summary.textContent=rank()+' · '+count()+'/51 missions · '+state.xp+' XP · '+state.coins+' coins';
    for(const world of Object.keys(M.worlds)){
      const label=root.querySelector('[data-world-progress='+world+']');
      if(label)label.textContent=profile(world).done.length+'/'+M.worlds[world].labels.length+' complete';
    }
  }
  function sound(correct){
    if(!state.sound)return;
    try{
      const context=new AudioContext(), tone=context.createOscillator(), volume=context.createGain();
      tone.frequency.value=correct?588:286;
      volume.gain.setValueAtTime(.05,context.currentTime);
      volume.gain.exponentialRampToValueAtTime(.001,context.currentTime+.18);
      tone.connect(volume);
      volume.connect(context.destination);
      tone.onended=()=>context.close();
      tone.start();
      tone.stop(context.currentTime+.2);
    }catch{}
  }
  let windowControls=null, stopWorld=null;
  function back(){
    stopWorld?.();
    stopWorld=null;
    stage.hidden=true;
    stage.replaceChildren();
    grid.hidden=false;
    updateSummary();
    grid.querySelector('button')?.focus();
  }

  function open(world){
    stopWorld?.();
    const info=M.worlds[world], progress=profile(world);
    grid.hidden=true;
    stage.hidden=false;
    stage.replaceChildren();
    const header=styles('div','dec-stage-head');
    header.append(element('h2',info.title),button('Back to Gaming Universe',back));
    const art=styles('img','dec-game-intro');
    art.src=root.dataset.asset+'algebra-'+world+'-hero.webp';
    art.width=2560;
    art.height=1440;
    art.alt='';
    const settings=styles('div','decimal-controls');
    const options=element('select'), levels=element('label','Mission');
    info.labels.forEach((text,i)=>{
      const option=element('option',(i+1)+'. '+text);
      option.value=i;
      options.append(option);
    });
    levels.append(options);
    const host=styles('div','dec-world-host'), hud=styles('p','dec-hud');
    const objective=styles('section','letter-objective'), title=element('h3'), question=element('p');
    const form=element('form'), label=element('label','Your algebraic answer'), input=element('input'), submit=element('button',info.verb);
    input.type='text';
    input.maxLength=256;
    input.autocomplete='off';
    input.required=true;
    label.append(input);
    form.append(label,submit);
    const action=styles('section','letter-action');
    const feedback=element('p'), duel=element('p');
    feedback.setAttribute('role','status');
    const controls=styles('div','decimal-controls');
    let current=progress.next, seed=0, mission=null, selected=0, moves=[], total=0, player=1;
    let paused=false, complete=false, afterAlgebra=false, started=0, pausedAt=0, botMode='Practice', botReply=null, interval=0, worldView, upgrade;
    const selectedLabel=element('p');
    const pause=button('Pause',()=>{
      if(complete)return;
      paused=!paused;
      worldView.setPaused(paused);
      pause.textContent=paused?'Resume':'Pause';
      form.querySelectorAll('input,button').forEach(el=>el.disabled=paused);
      action.querySelectorAll('button').forEach(el=>el.disabled=paused);
      if(paused)pausedAt=performance.now();
      else started+=performance.now()-pausedAt;
      feedback.textContent=paused?'Paused. Resume to continue.':'Resumed.';
    });
    const achievement=note('Achievements','Your rank increases as you complete more missions. Completing a new mission awards 100 XP and 10 coins. Upgrades change the world’s scene.'),
          status=element('p');
    achievement.append(status);
    const next=button('Next mission',()=>load((current+1)%info.labels.length));
    const stageControls=styles('div','decimal-controls');
    stageControls.append(button('← Move left',()=>move(-1)),button('Move right →',()=>move(1)),button('Move forward',()=>{if(!paused)worldView.move('forward');}),button('Move back',()=>{if(!paused)worldView.move('back');}));
    objective.append(title,question,form,action,feedback,duel,selectedLabel,controls,achievement);
    function pressTarget(index){
      if(paused||complete||!afterAlgebra)return;
      selected=index;
      worldView.select(index);
      selectedLabel.textContent='Selected target '+(index+1)+'.';
      action.querySelectorAll('[data-select]').forEach((target,i)=>target.setAttribute('aria-pressed',String(i===index)));
    }
    function move(change){
      if(paused)return;
      worldView.move(change<0?'left':'right');
      if(afterAlgebra&&world!=='bot')pressTarget((selected+change+4)%4);
    }
    function stop(){
      clearInterval(interval);
      worldView.dispose();
      if(windowControls)window.removeEventListener('keydown',windowControls);
      windowControls=null;
    }
    stage.append(header,art,settings,note('How to play',M.descriptions[world]+' Enter algebra with single-letter variables. Use buttons or arrow keys to select the scene targets. Press Hint for guidance.'),hud,host,stageControls,objective);
    worldView=renderer.create(host,info.scene,pressTarget,state.quality);
    stopWorld=stop;
    windowControls=event=>{
      if(event.altKey||event.ctrlKey||event.metaKey||['INPUT','SELECT','TEXTAREA','BUTTON'].includes(event.target.tagName))return;
      const keyMap={ArrowLeft:-1,a:-1,ArrowRight:1,d:1};
      if(Object.hasOwn(keyMap,event.key)){
        event.preventDefault();
        move(keyMap[event.key]);
      }
      if(!paused&&['ArrowUp','w','ArrowDown','s'].includes(event.key)){
        event.preventDefault();
        worldView.move(['ArrowUp','w'].includes(event.key)?'forward':'back');
      }
    };
    window.addEventListener('keydown',windowControls);

    settings.append(levels,button('Continue Game',()=>load(progress.next)),button('Daily challenge',()=>load(current,Number(new Date().toISOString().slice(0,10).replaceAll('-','')))),
      setting('Difficulty',['Beginner','Easy','Medium','Hard','Expert','Adaptive'],state.difficulty,v=>{state.difficulty=v;save();load(current);}),
      setting('Graphics',['Automatic','Low','Medium','High'],state.quality,v=>{state.quality=v;save();worldView.setQuality(v);}),
      setting('Sound',['Off','On'],state.sound?'On':'Off',v=>{state.sound=v==='On';save();}));
    if(world==='bot'){
      settings.append(setting('Arena mode',['Practice','Computer duel','Same-device duel'],botMode,value=>{botMode=value;load(current);}));
    }
    options.onchange=()=>load(Number(options.value));
    upgrade=button('Upgrade workshop · 30 coins',()=>{
      if(state.coins<30)return;
      state.coins-=30;
      progress.upgrade++;
      save();
      updateSummary();
      worldView.setScene(progress.upgrade);
      worldView.advance(progress.done.length+progress.upgrade);
      updateStatus();
    });
    controls.append(button('Hint',()=>{if(!paused)feedback.textContent=afterAlgebra?'Use the target manifest above the controls.':mission.hint;}),pause,button('Restart mission',()=>load(current,seed)),next,upgrade);
    function updateStatus(){
      status.textContent=rank()+' · '+progress.done.length+' missions complete here · Upgrade level '+progress.upgrade+
        (progress.best===null?'':' · Best time '+progress.best.toFixed(2)+' s');
      upgrade.disabled=state.coins<30 || progress.upgrade>=3;
    }
    function load(index,pinnedSeed){
      current=index;
      options.value=index;
      seed=pinnedSeed??Math.floor(Date.now()%2147483647);
      const level=['Beginner','Easy','Medium','Hard','Expert'].indexOf(state.difficulty);
      const difficulty=level<0?Math.min(4,Math.floor(count()/9)):level;
      mission=M.build(world,index,seed,difficulty);
      selected=0;
      moves=[];total=0;player=1;
      paused=false;complete=false;afterAlgebra=false;botReply=null;
      title.textContent=(index+1)+'. '+info.labels[index];
      question.textContent=mission.prompt;
      input.value='';
      input.disabled=false;
      submit.disabled=false;
      form.hidden=false;
      action.replaceChildren();
      selectedLabel.textContent='';
      feedback.textContent='';
      duel.textContent=world==='bot'?(botMode==='Same-device duel'?'Player 1 starts. Pass the device after submitting.':botMode==='Computer duel'?'Computer-controlled opponent is calculating.':'Untimed practice.'): '';
      next.hidden=true;
      pause.textContent='Pause';
      started=performance.now();
      worldView.setPaused(false);
      worldView.setScene(index+progress.upgrade);
      worldView.setChoices(['Station 1','Station 2','Station 3','Station 4']);
      worldView.advance(progress.done.length+progress.upgrade);
      updateStatus();
      updateHud();
    }
    function updateHud(){
      if(paused||complete)return;
      const seconds=(performance.now()-started)/1000, fps=worldView.fps();
      hud.textContent=worldView.kind+' · '+seconds.toFixed(1)+' s'+(fps?' · '+fps+' fps':'')+' · '+progress.done.length+'/'+info.labels.length+' cleared';
      if(world==='bot'&&botMode==='Computer duel'&&botReply===null){
        const delay={Beginner:20,Easy:16,Medium:12,Hard:8,Expert:5,Adaptive:Math.max(5,16-progress.done.length)}[state.difficulty];
        if(seconds>=delay){
          const probability={Beginner:.58,Easy:.67,Medium:.76,Hard:.88,Expert:.95,Adaptive:.82}[state.difficulty];
          botReply=M.chance(seed+989)<probability;
          duel.textContent='Computer opponent answered '+(botReply?'correctly.':'incorrectly.');
        }
      }
    }
    function finish(){
      complete=true;
      const elapsed=(performance.now()-started)/1000, fresh=!progress.done.includes(current);
      if(fresh){
        progress.done.push(current);
        state.mastery[mission.topic]=(state.mastery[mission.topic]||0)+1;
      }
      const won=world==='bot'&&botMode==='Computer duel'&&botReply!==true;
      state.xp+=(fresh?100:10)+(won?25:0);
      state.coins+=fresh?10:1;
      progress.next=(current+1)%info.labels.length;
      progress.best=progress.best===null?elapsed:Math.min(progress.best,elapsed);
      state.history=[...state.history.slice(-49),{world,topic:mission.topic,level:current,time:Number(elapsed.toFixed(2))}];
      feedback.textContent='Mission complete. '+mission.reason+(won?' You beat the computer opponent.':'');
      action.querySelectorAll('button').forEach(node=>node.disabled=true);
      form.hidden=true;
      next.hidden=false;
      worldView.advance(progress.done.length+progress.upgrade);
      worldView.move('forward');
      save();
      updateSummary();
      updateStatus();
      sound(true);
      next.focus();
    }
    function manifest(){
      afterAlgebra=true;
      form.hidden=true;
      feedback.textContent='Algebra verified. '+mission.reason;
      const labels={
        factory:['Feedstock','Assembly','Packing','Shipping'],city:['Plot A','Plot B','Plot C','Plot D'],
        robot:['Sensor','Drive','Power','Control'],escape:['North','East','South','West'],
        galaxy:['Bay A','Bay B','Bay C','Bay D']
      }[world];
      worldView.setChoices(labels);
      const choices=styles('div','decimal-controls');
      const task=element('p');
      labels.forEach((value,i)=>{
        const target=button(value,()=>pressTarget(i));
        target.dataset.select=i;
        target.setAttribute('aria-pressed',String(i===0));
        choices.append(target);
      });
      const manifest=mission.target-1, route=mission.route-1;
      const goal={
        factory:'Send '+mission.parts+' batch'+(mission.parts===1?'':'es')+' to '+labels[manifest]+'. Use Add batch, then dispatch to the specified station.',
        city:'The approved permit is for '+labels[manifest]+'. Select that plot, then place the structure.',
        robot:'Fit the calibrated module to '+labels[manifest]+'. Select that socket, then install the component.',
        escape:'The revealed compass pattern points from '+labels[route]+' to '+labels[manifest]+'. Register those two directions in order.',
        galaxy:'The flight plan requires waypoint '+labels[route]+' followed by docking at '+labels[manifest]+'. Register those two targets in order.'
      };
      task.textContent=goal[world];
      action.append(task,choices);
      if(world==='factory'){
        const load=element('p','Loaded 0 / '+mission.parts+' batches.');
        action.append(load,button('Add batch',()=>{
          if(paused||complete)return;
          total=Math.min(total+1,3);
          load.textContent='Loaded '+total+' / '+mission.parts+' batches.';
        }),button('Unload one batch',()=>{
          if(paused||complete)return;
          total=Math.max(total-1,0);
          load.textContent='Loaded '+total+' / '+mission.parts+' batches.';
        }));
      }
      const commit=button({factory:'Dispatch batches',city:'Place structure',robot:'Install component',escape:'Register direction',galaxy:'Fly to selected bay'}[world],()=>{
        if(paused||complete)return;
        if(['escape','galaxy'].includes(world)){
          moves.push(selected);
          const expected=moves.length===1?route:manifest;
          if(selected!==expected){
            moves=[];
            feedback.textContent='That target is out of sequence. Start the route again.';
            return;
          }
          worldView.move('forward');
          if(moves.length===1){
            feedback.textContent='First target logged. Select the second target.';
            return;
          }
        } else if(selected!==manifest || (world==='factory'&&total!==mission.parts)){
          feedback.textContent='Check the selected station and any required batch count.';
          return;
        }
        finish();
      });
      action.append(commit);
      choices.firstElementChild.focus();
    }
    form.onsubmit=event=>{
      event.preventDefault();
      if(paused||complete||afterAlgebra)return;
      try{
        if(!M.validate(mission,input.value)){
          feedback.textContent='Try again. '+mission.hint;
          sound(false);
          return;
        }
        if(world==='bot'){
          if(botMode==='Same-device duel'&&player===1){
            player=2;
            input.value='';
            const nextSeed=seed+31937;
            mission=M.build(world,current,nextSeed,2);
            question.textContent=mission.prompt;
            duel.textContent='Player 1 solved their problem. Player 2, take your turn.';
            feedback.textContent='';
            input.focus();
            return;
          }
          finish();
        }else manifest();
      }catch(error){
        feedback.textContent=error.message;
        sound(false);
      }
    };
    interval=setInterval(updateHud,220);
    load(progress.next);
  }

  root.querySelectorAll('[data-play-world]').forEach(control=>control.onclick=()=>open(control.dataset.playWorld));
  root.querySelector('[data-reset-progress]').onclick=()=>{
    if(!window.confirm('Reset local algebra game progress and settings?'))return;
    state=initial();
    save();
    back();
  };
  window.addEventListener('pagehide',()=>stopWorld?.());
  updateSummary();
  const requested=new URLSearchParams(location.search).get('world');
  if(requested&&Object.hasOwn(M.worlds,requested))open(requested);
})();
