(() => {
  'use strict';
  const root=document.querySelector('[data-parallel-universe]');
  const G=window.VyasaGeometry,D=window.VyasaParallelDiagram,M=window.VyasaParallelMissions;
  if(!root||!G||!D||!M)return;
  const key='vyasa:class7:parallel:universe:v1';
  const blank=()=>({worlds:{},mastery:{},xp:0,coins:0,history:[],difficulty:'Medium',quality:'Automatic',sound:false});
  let profile=blank();
  try{
    const stored=JSON.parse(localStorage.getItem(key)||'null');
    if(stored?.worlds&&Array.isArray(stored.history))profile={...profile,...stored};
  }catch{}
  const progress=id=>profile.worlds[id]??=( {done:[],next:0,best:null,upgrade:0} );
  const persist=()=>{try{localStorage.setItem(key,JSON.stringify(profile));}catch{}};
  const ranks=['Line Explorer','Angle Investigator','Construction Trainee','Parallel Engineer','Transversal Specialist','Geometry Architect','Geometry Researcher','Spatial Designer','Project Commander','Geometry Champion'];
  const total=()=>Object.values(profile.worlds).reduce((n,w)=>n+w.done.length,0);
  const rank=()=>ranks[Math.min(ranks.length-1,Math.floor(total()/6))];
  const grid=root.querySelector('[data-world-grid]'),stage=root.querySelector('[data-world-stage]'),status=root.querySelector('[data-world-summary]');
  const el=(type,text,css)=>{
    const x=document.createElement(type);
    if(text!==undefined)x.textContent=text;
    if(css)x.className=css;
    return x;
  };
  const btn=(text,press)=>{
    const b=el('button',text);
    b.type='button';
    b.onclick=press;
    return b;
  };
  const menu=(title,options,value,change)=>{
    const label=el('label',title),select=el('select');
    options.forEach(option=>{const e=el('option',option); e.value=option;select.append(e);});
    select.value=value;
    select.onchange=()=>change(select.value);
    label.append(select);
    return label;
  };
  function beep(ok){
    if(!profile.sound)return;
    try{
      const audio=new AudioContext(),oscillator=audio.createOscillator(),gain=audio.createGain();
      oscillator.frequency.value=ok?680:282;
      gain.gain.setValueAtTime(.06,audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.16);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.onended=()=>audio.close();
      oscillator.start();
      oscillator.stop(audio.currentTime+.16);
    }catch{}
  }
  function refresh(){
    status.textContent=rank()+' · '+total()+'/53 missions cleared · '+profile.xp+' XP · '+profile.coins+' virtual coins';
    for(const id of Object.keys(M.worlds)){
      root.querySelector('[data-progress="'+id+'"]').textContent=progress(id).done.length+'/'+M.worlds[id].mission.length+' complete';
    }
  }
  let stop=null;
  function back(){
    stop?.();
    stop=null;
    stage.hidden=true;
    stage.replaceChildren();
    grid.hidden=false;
    refresh();
    grid.querySelector('button')?.focus();
  }
  function open(id){
    stop?.();
    const game=M.worlds[id],saved=progress(id);
    grid.hidden=true;
    stage.hidden=false;
    stage.replaceChildren();
    const head=el('div',undefined,'dec-stage-head');
    head.append(el('h2',game.title),btn('Back to Gaming Universe',back));
    const banner=el('img',undefined,'dec-game-intro');
    banner.src=root.dataset.asset+'parallel-'+id+'-hero.webp';
    banner.width=2560;banner.height=1440;banner.alt='';
    const settings=el('div',undefined,'decimal-controls');
    const levelLabel=el('label','Mission'),levelSelect=el('select');
    game.mission.forEach((name,i)=>{const option=el('option',(i+1)+'. '+name);option.value=i;levelSelect.append(option);});
    levelLabel.append(levelSelect);
    const how=el('details');
    how.append(el('summary','How to play'),el('p',M.descriptions[id]+' Rotate the on-screen ray using the slider, arrow keys, or a tap on the drawing. Then follow the destination prompt.'));
    const gameplay=el('section',undefined,'parallel-play-panel');
    const title=el('h3'),task=el('p'),feedback=el('p'),hud=el('p',undefined,'dec-hud');
    feedback.setAttribute('role','status');
    const diagramHost=el('div'),instruction=el('p'),sliderLabel=el('label','Rotate the candidate ray'),slider=el('input'),reading=el('output');
    slider.type='range';slider.min=0;slider.max=359;slider.step=1;
    sliderLabel.append(slider,reading);
    const sceneHost=el('div',undefined,'dec-world-host');
    const operations=el('div',undefined,'decimal-controls'),construction=el('div',undefined,'parallel-align-controls');
    construction.append(sliderLabel);
    const route=el('div',undefined,'parallel-route');
    const finalNotes=el('details'), rankText=el('p');
    finalNotes.append(el('summary','Achievements and personal best'),rankText);
    const feedbackSFX=correct=>beep(correct);
    gameplay.append(title,task,diagramHost,construction,route,feedback,operations);
    stage.append(head,banner,settings,how,gameplay,hud,sceneHost,finalNotes);
    const diagram=D.mount(diagramHost);
    let liveScene=null, selected=0, moves=0, current=saved.next, challenge=null, seed=0;
    let phase='align',paused=false,pauseStarted=0,started=0,botReply=null,mode='Practice',player=1,hideIllusion=false;
    const readyTime=performance.now();
    const worldView=window.VyasaDecimalWorld;
    if(worldView)liveScene=worldView.create(sceneHost,game.scene,select,profile.quality);
    const loadTime=Math.round(performance.now()-readyTime);
    function updateStatus(){
      rankText.textContent=rank()+' · '+saved.done.length+' missions in this world · Upgrade level '+saved.upgrade+
        (saved.best===null?'':' · Personal best '+saved.best.toFixed(1)+' seconds');
    }
    function bearing(value){
      const n=Number(value);
      slider.value=((n%360)+360)%360;
      draw();
    }
    slider.oninput=draw;
    function draw(){
      if(!challenge)return;
      const angle=slider.valueAsNumber, model=challenge;
      const base=G.oriented([0,0],model.base);
      const separate=['parallel','repair'].includes(model.type);
      const origin=separate?G.direction(model.base+90).map(n=>n*62):[0,0];
      const candidate=G.oriented(origin,angle);
      const currentAngle=G.angle(base.direction,candidate.direction);
      const rayEnd=G.direction(angle).map(n=>n*145);
      const lines=[{line:base,label:'Guide'}],segments=[];
      if(separate||model.type==='perpendicular')lines.push({line:candidate,label:'Candidate'});
      else segments.push({a:[0,0],b:rayEnd,label:'Candidate'});
      const description='Current bearing '+angle+'°. The opening between guide and candidate rays is '+Math.round(currentAngle)+'°.';
      const settings={lines,segments,points:[{point:origin,label:'A'}],illusion:id==='island'&&!hideIllusion};
      if(['precision','perpendicular'].includes(model.type))settings.protractor={heading:model.base,vertex:[0,0]};
      diagram.show(settings,description);
      reading.textContent=angle+'° bearing · '+Math.round(currentAngle)+'° opening';
      slider.setAttribute('aria-valuetext',reading.textContent);
    }
    const align=btn('Check construction',()=>{
      if(paused||phase!=='align')return;
      if(!M.accept(challenge,slider.valueAsNumber)){
        feedback.textContent='Adjust the candidate and try again. '+challenge.reason;
        feedbackSFX(false);
        return;
      }
      if(id==='bot'){
        if(mode==='Same-device duel'&&player===1){
          player=2;
          challenge=M.challenge(id,current,seed+137,2);
          task.textContent='Player 2: '+challenge.ask;
          feedback.textContent='Player 1 construction accepted. Pass the controls to player 2.';
          bearing(challenge.answer+51);
          return;
        }
        finish();
      }else destinations();
    });
    construction.append(btn('Rotate −1°',()=>bearing(slider.valueAsNumber-1)),btn('Rotate +1°',()=>bearing(slider.valueAsNumber+1)),align);
    if(id==='island')construction.append(btn('Toggle misleading background',()=>{hideIllusion=!hideIllusion;draw();}));
    diagram.canvas.addEventListener('pointerup',event=>{
      if(paused||phase!=='align')return;
      const rect=diagram.canvas.getBoundingClientRect(),m=challenge;
      const offset=['parallel','repair'].includes(m.type)?G.direction(m.base+90).map(n=>n*62):[0,0];
      const x=(event.clientX-rect.left)*720/rect.width-360-offset[0];
      const y=170-(event.clientY-rect.top)*340/rect.height-offset[1];
      if(Math.hypot(x,y)>8)bearing(Math.round(Math.atan2(y,x)*180/Math.PI));
    });

    const next=btn('Next mission',()=>start((current+1)%game.mission.length));
    const pause=btn('Pause',()=>{
      if(phase==='finished')return;
      paused=!paused;
      liveScene?.setPaused(paused);
      pause.textContent=paused?'Resume':'Pause';
      gameplay.querySelectorAll('.parallel-align-controls button,input,.parallel-route button').forEach(x=>x.disabled=paused);
      if(paused)pauseStarted=performance.now();
      else started+=performance.now()-pauseStarted;
      feedback.textContent=paused?'Paused.':'Resumed.';
    });
    const upgrade=btn('Upgrade workshop · 30 coins',()=>{
      if(profile.coins<30||saved.upgrade>=3)return;
      profile.coins-=30;saved.upgrade++;
      liveScene?.advance(saved.done.length+saved.upgrade);
      liveScene?.setScene(current+saved.upgrade);
      refresh();updateStatus();persist();
    });
    operations.append(btn('Hint',()=>{
      if(!paused)feedback.textContent=phase==='route'?'Use the named markers in the manifest above.':challenge.reason;
    }),pause,btn('Restart',()=>start(current,seed)),next,upgrade);
    settings.append(levelLabel,btn('Continue Game',()=>start(saved.next)),
      btn('Daily challenge',()=>start(current,Number(new Date().toISOString().slice(0,10).replaceAll('-','')))),
      menu('Difficulty',['Beginner','Easy','Medium','Hard','Expert','Adaptive'],profile.difficulty,value=>{profile.difficulty=value;persist();start(current);}),
      menu('Graphics',['Automatic','Low','Medium','High'],profile.quality,value=>{profile.quality=value;persist();liveScene?.setQuality(value);}),
      menu('Sound',['Off','On'],profile.sound?'On':'Off',value=>{profile.sound=value==='On';persist();}));
    if(id==='bot')settings.append(menu('Play mode',['Practice','Computer duel','Same-device duel'],mode,value=>{mode=value;start(current);}));
    levelSelect.onchange=()=>start(Number(levelSelect.value));
    function start(level,fixedSeed){
      current=level;levelSelect.value=level;
      seed=fixedSeed??Math.floor(Date.now()%2147483647);
      const difficulty=['Beginner','Easy','Medium','Hard','Expert'].indexOf(profile.difficulty);
      challenge=M.challenge(id,current,seed,difficulty<0?Math.min(4,Math.floor(total()/9)):difficulty);
      phase='align';paused=false;botReply=null;player=1;selected=0;moves=0;hideIllusion=false;
      construction.hidden=false;next.hidden=true;route.replaceChildren();pause.textContent='Pause';
      gameplay.querySelectorAll('.parallel-align-controls button,input').forEach(x=>x.disabled=false);
      title.textContent=(current+1)+'. '+game.mission[current];
      task.textContent=(id==='bot'&&mode==='Same-device duel'?'Player 1: ':'')+challenge.ask;
      feedback.textContent='';started=performance.now();
      liveScene?.setPaused(false);
      liveScene?.setScene(current+saved.upgrade);
      liveScene?.setChoices(game.targets);
      liveScene?.advance(saved.done.length+saved.upgrade);
      bearing(challenge.answer+47);
      updateStatus();
      tick();
    }
    function tick(){
      if(paused||phase==='finished')return;
      const seconds=(performance.now()-started)/1000;
      const fps=liveScene?.fps();
      hud.textContent=(liveScene?.kind??'Canvas geometry board')+' · scene setup '+loadTime+' ms · '+seconds.toFixed(1)+' s'+(fps?' · '+fps+' fps':'')+' · '+profile.xp+' XP';
      if(id==='bot'&&mode==='Computer duel'&&botReply===null){
        const threshold={Beginner:24,Easy:18,Medium:14,Hard:10,Expert:7,Adaptive:Math.max(7,19-saved.done.length)}[profile.difficulty];
        if(seconds>=threshold){
          botReply=M.random(seed+984)<.78;
          feedback.textContent='Computer opponent '+(botReply?'finished a correct construction.':'submitted an incorrect construction.')+' Keep working.';
        }
      }
    }
    function select(target){
      if(phase!=='route'||paused)return;
      selected=target;
      liveScene?.select(target);
      route.querySelectorAll('[data-target]').forEach((x,i)=>x.setAttribute('aria-pressed',String(i===target)));
    }
    function destinations(){
      phase='route';moves=0;selected=0;
      construction.hidden=true;
      const sequence=['rail','laser','island'].includes(id);
      const manifest=el('p',sequence?'Go through '+game.targets[challenge.first]+' before reaching '+game.targets[challenge.second]+'.':'The approved placement is at '+game.targets[challenge.second]+'.');
      const buttons=el('div',undefined,'decimal-controls');
      game.targets.forEach((label,i)=>{
        const target=btn(label,()=>select(i));
        target.dataset.target=i;
        target.setAttribute('aria-pressed',String(i===0));
        buttons.append(target);
      });
      buttons.append(btn(game.action,()=>{
        if(paused||phase!=='route')return;
        const needed=sequence&&moves===0?challenge.first:challenge.second;
        if(selected!==needed){
          moves=0;
          feedback.textContent='That destination is incorrect. Start with the first named target in the manifest.';
          feedbackSFX(false);
          return;
        }
        liveScene?.move('forward');
        if(sequence&&moves++===0){
          feedback.textContent='First target registered. Select the destination.';
          return;
        }
        finish();
      }));
      route.replaceChildren(manifest,buttons);
      feedback.textContent='Construction verified. '+challenge.reason;
      buttons.firstElementChild.focus();
    }
    function finish(){
      phase='finished';
      construction.hidden=true;
      const duration=(performance.now()-started)/1000, fresh=!saved.done.includes(current);
      if(fresh){
        saved.done.push(current);
        profile.mastery[challenge.type]=(profile.mastery[challenge.type]||0)+1;
      }
      profile.xp+=fresh?100:10;
      profile.coins+=fresh?10:1;
      if(id==='bot'&&mode==='Computer duel'&&botReply!==true)profile.xp+=25;
      saved.next=(current+1)%game.mission.length;
      saved.best=saved.best===null?duration:Math.min(saved.best,duration);
      profile.history=[...profile.history.slice(-49),{world:id,mission:current,type:challenge.type,seconds:Number(duration.toFixed(1))}];
      feedback.textContent='Mission complete. '+challenge.reason+(id==='bot'&&mode==='Computer duel'&&botReply!==true?' You beat the computer opponent.':'');
      route.querySelectorAll('button').forEach(b=>b.disabled=true);
      next.hidden=false;next.focus();
      liveScene?.advance(saved.done.length+saved.upgrade);
      refresh();persist();updateStatus();feedbackSFX(true);
    }
    const timer=setInterval(tick,250);
    stop=()=>{clearInterval(timer);liveScene?.dispose();};
    start(saved.next);
  }
  root.querySelectorAll('[data-play-world]').forEach(button=>button.onclick=()=>open(button.dataset.playWorld));
  root.querySelector('[data-reset-progress]').onclick=()=>{
    if(!window.confirm('Reset geometry game progress on this device?'))return;
    profile=blank();persist();back();
  };
  window.addEventListener('pagehide',()=>stop?.());
  refresh();
  const world=new URLSearchParams(location.search).get('world');
  if(world&&Object.hasOwn(M.worlds,world))open(world);
})();
