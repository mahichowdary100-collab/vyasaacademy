(function () {
  'use strict';
  const root=document.querySelector('[data-triangle-games]');
  if(!root)return;
  const config=window.VyasaConstructionGameConfig;
  const {worlds,challenge}=config?.missions||window.VyasaTriangleMissions;
  const desk=config?.workshop||window.VyasaTriangleWorkshop;
  const asset=root.dataset.triangleGames, key=config?.storageKey||'vyasa:class7:triangle:games:v1';
  const coverPrefix=config?.coverPrefix||'triangle-';
  function load(){
    try{return JSON.parse(localStorage.getItem(key))||{};}catch(_){return {};}
  }
  let saved=load(), slot, space, workspace, geometryHost, level, spec, running=false, passed=false, displayTime=0, started=0;
  let lastFrame=0, fps=0, frame=0, ticks=[], resultCount=0, round=1, firstTime=0, writeTimer=0, sceneVersion=0;
  const fresh=()=>({difficulty:'Standard',quality:'Automatic',sound:false,contest:'Solo',xp:0,worlds:{}});
  saved={...fresh(),...saved};
  const stage=root.querySelector('[data-triangle-stage]'), grid=root.querySelector('[data-triangle-grid]');
  const status=root.querySelector('[data-triangle-score]');
  const achievement=['Apprentice','Instrument Technician','Triangle Surveyor','Compass Specialist','Altitude Master','Structural Designer','Grand Triangle Champion'];
  function persist(){
    try{localStorage.setItem(key,JSON.stringify(saved));}catch(_){}
  }
  function total(){
    return Object.values(saved.worlds).reduce((sum,w)=>sum+Object.keys(w.completed||{}).length,0);
  }
  function overview(){
    const n=total(),badge=achievement[Math.min(achievement.length-1,Math.floor(n/10))];
    status.textContent=n+' of 60 missions complete · '+saved.xp+' XP · '+Math.floor(saved.xp/40)+' coins · '+badge;
    for(const button of grid.querySelectorAll('[data-continue]')){
      const w=saved.worlds[button.dataset.continue];
      button.hidden=!w;
      button.previousElementSibling.textContent=w?Object.keys(w.completed).length+' / 10 missions completed':'';
    }
  }
  let pendingThree;
  function three(){
    if(window.THREE)return Promise.resolve();
    if(!pendingThree)pendingThree=new Promise(resolve=>{
      const script=document.createElement('script');
      script.src='/maths-games/3d-snakes-and-ladders/vendor/three.min.js';
      script.addEventListener('load',resolve,{once:true});script.addEventListener('error',resolve,{once:true});
      document.head.append(script);
    });
    return pendingThree;
  }
  function chime(){
    if(!saved.sound||!window.AudioContext)return;
    try{
      const context=new AudioContext(), oscillator=context.createOscillator(), gain=context.createGain();
      oscillator.type='sine';oscillator.frequency.value=620;gain.gain.setValueAtTime(.1,context.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+.23);
      oscillator.connect(gain).connect(context.destination);oscillator.start();oscillator.stop(context.currentTime+.25);
      oscillator.onended=()=>context.close();
    }catch(_){}
  }
  function playMotion(){
    cancelAnimationFrame(frame);
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    let elapsed=0,begin=0;lastFrame=0;ticks=[];
    function tick(now){
      if(!begin)begin=now;
      elapsed=now-begin;
      if(lastFrame)ticks.push(now-lastFrame);
      lastFrame=now;
      if(!stage.hidden&&!document.hidden && elapsed<1050){
        space?.rotate(.008);
        frame=requestAnimationFrame(tick);
      }else if(ticks.length>1){
        fps=Math.round(1000/(ticks.reduce((s,n)=>s+n,0)/ticks.length));
        stage.querySelector('[data-renderer]').textContent=(space?.label||'Model')+' · completed camera move '+fps+' fps';
      }
    }
    frame=requestAnimationFrame(tick);
  }
  async function initialiseScene(){
    const version=++sceneVersion;
    const scene=stage.querySelector('[data-triangle-scene]');
    const renderInfo=stage.querySelector('[data-renderer]');
    const loadStart=performance.now();
    space?.dispose();space=null;
    if(saved.quality!=='Canvas')await three();
    if(version!==sceneVersion||stage.hidden)return;
    space=window.VyasaTriangleWorld.create(scene,worlds[slot].scene||slot,saved.quality);
    space.set(workspace?.model.points||null,Object.keys(saved.worlds[slot].completed).length);
    renderInfo.textContent=space.label+' · ready in '+Math.round(performance.now()-loadStart)+' ms';
  }
  function worldPage(id,resume=false){
    const world=worlds[id];
    if(!world)return;
    cancelAnimationFrame(frame);clearTimeout(writeTimer);persist();
    workspace?.destroy();workspace=null;space?.dispose();space=null;
    slot=id;
    const log=saved.worlds[id]||{completed:{},level:0,draft:null};
    saved.worlds[id]=log;
    stage.hidden=false;grid.hidden=true;
    stage.innerHTML='<div class="triangle-world-head"><img width="2560" height="1440" src="' +asset+coverPrefix+id+'-hero.webp" alt=""><div><h2 tabindex="-1">'+world.title+'</h2><p>'+world.intro+'</p></div></div>'+
      '<div class="triangle-controls"><button data-exit>Back to Gaming Universe</button><button data-begin>Play mission</button><button data-continue-world>Continue game</button><button data-daily>Daily challenge</button></div>'+
      '<details class="triangle-settings"><summary>How to play and settings</summary><p>Set the measurements, inspect the model, then use the mission button to check it. Drag on activities with a movable vertex or type precise values alongside the sliders.</p>'+
      '<div class="triangle-controls"><label>Difficulty <select data-setting="difficulty"><option>Foundation</option><option>Standard</option><option>Expert</option></select></label>'+
      '<label>Graphics <select data-setting="quality"><option>Automatic</option><option>Low</option><option>Medium</option><option>High</option><option>Canvas</option></select></label>'+
      '<label><input type="checkbox" data-setting="sound"> Sound</label>'+
      (id==='bot'?'<label>Competition <select data-setting="contest"><option>Solo</option><option>Local bot</option><option>Two-player</option></select></label>':'')+'</div></details>'+
      '<div class="triangle-mission"><div class="triangle-controls"><label>Mission <select data-level>'+world.names.map((name,i)=>'<option value="'+i+'">'+(i+1)+'. '+name+'</option>').join('')+'</select></label>'+
      '<button data-turn="-0.36">Rotate left</button><button data-turn="0.36">Rotate right</button></div><div data-triangle-scene></div><p data-renderer></p>'+
      '<h3 data-mission-title></h3><p data-goal></p><p data-clock aria-live="off"></p><div data-workspace></div><div data-classification></div>'+
      '<div class="triangle-controls"><button data-check>'+world.action+'</button><button data-hint>Hint</button><button data-pause>Pause</button><button data-restart>Restart mission</button><button data-next hidden>Next mission</button></div>'+
      '<p data-mission-status role="status"></p></div>';
    for(const setting of stage.querySelectorAll('[data-setting]')){
      const k=setting.dataset.setting;
      if(setting.type==='checkbox')setting.checked=saved[k];else setting.value=saved[k];
    }
    setMission(resume?log.level:0,resume?log.draft:null,false);
    initialiseScene();
    stage.querySelector('h2').focus();
  }
  function setMission(index,draft=null,daily=false,playerTwo=false){
    cancelAnimationFrame(frame);clearTimeout(writeTimer);
    workspace?.destroy();workspace=null;
    level=index;
    if(!playerTwo){round=1;firstTime=0;}
    const seed=daily?Number(new Date().toISOString().slice(0,10).replaceAll('-',''))%101:saved.difficulty==='Expert'?3:saved.difficulty==='Foundation'?0:1;
    spec=challenge(slot,index,seed);
    const world=saved.worlds[slot];
    world.level=index;
    geometryHost=stage.querySelector('[data-workspace]');
    geometryHost.inert=false;
    const goal=stage.querySelector('[data-goal]');
    stage.querySelector('[data-level]').value=String(index);
    stage.querySelector('[data-mission-title]').textContent=(daily?'Daily · ':'')+spec.title;
    goal.textContent=spec.prompt;
    stage.querySelector('[data-classification]').innerHTML=spec.choice ?
      '<div class="triangle-controls"><label>Side classification <select data-sides><option value="">Choose</option><option>equilateral</option><option>isosceles</option><option>scalene</option></select></label><label>Angle classification <select data-angles><option value="">Choose</option><option>acute</option><option>right</option><option>obtuse</option></select></label></div>':'';
    stage.querySelector('[data-next]').hidden=true;
    stage.querySelector('[data-check]').disabled=false;
    stage.querySelector('[data-pause]').textContent='Pause';
    stage.querySelector('[data-mission-status]').textContent=slot==='bot'&&saved.contest==='Two-player'?'Player '+round+' is building.':'';
    started=performance.now();displayTime=0;running=true;passed=false;resultCount=0;
    workspace=desk.mount(geometryHost,spec.mode,{initial:draft||spec.initial,game:true,onChange(model){
      space?.set(model.points,Object.keys(world.completed).length);
      if(running&&!passed){
        world.draft=model.state;
        clearTimeout(writeTimer);writeTimer=setTimeout(persist,170);
      }
    }});
    stage.querySelector('[data-clock]').textContent='Ready · '+saved.difficulty;
  }
  function inspect(){
    if(!running||passed)return;
    const message=stage.querySelector('[data-mission-status]');
    const guess=spec.choice?stage.querySelector('[data-sides]').value+' '+stage.querySelector('[data-angles]').value:'';
    const valid=config?.evaluate?config.evaluate(spec,workspace,guess):spec.evaluate(workspace.state,workspace.model.points,guess);
    if(!valid){
      resultCount++;
      message.textContent='The geometry check did not pass. Compare your settings with the mission measurements.';
      return;
    }
    const ms=displayTime+performance.now()-started;
    const seconds=Math.round(ms/1000);
    if(slot==='bot'&&saved.contest==='Two-player'&&round===1){
      firstTime=ms;round=2;setMission(level,null,false,true);
      message.textContent='Player 1 solved it in '+seconds+' seconds. Hand over to Player 2.';return;
    }
    let outcome='';
    if(slot==='bot'&&saved.contest==='Two-player')outcome=ms<firstTime?' Player 2 wins.':ms>firstTime?' Player 1 wins.':' Tie.';
    if(slot==='bot'&&saved.contest==='Local bot'){
      const limit=({Foundation:70,Standard:48,Expert:28})[saved.difficulty]+(level%3)*4;
      outcome=' The local bot target was '+limit+' seconds. '+(seconds<=limit?'You beat the target.':'Try the duel again.');
    }
    const world=saved.worlds[slot], before=world.completed[level];
    const score=Math.max(40,100-10*resultCount);
    if(!before)saved.xp+=score;
    world.completed[level]={time:Math.min(before?.time??Infinity,ms),score:Math.max(score,before?.score||0)};
    world.draft=null;
    stage.querySelector('[data-next]').hidden=level===9;
    stage.querySelector('[data-check]').disabled=true;
    stage.querySelector('[data-clock]').textContent='Solved in '+seconds+' s · personal best '+Math.round(world.completed[level].time/1000)+' s';
    passed=true;running=false;
    message.textContent=worlds[slot].success+'. '+(before?'Personal best recorded.':score+' XP earned.')+outcome;
    space?.set(workspace.model.points,Object.keys(world.completed).length);
    persist();overview();chime();playMotion();
  }
  stage.addEventListener('change',event=>{
    const select=event.target;
    if(select.matches('[data-level]'))setMission(+select.value);
    if(select.matches('[data-setting]')){
      const setting=select.dataset.setting;
      saved[setting]=select.type==='checkbox'?select.checked:select.value;
      persist();
      if(setting==='quality')initialiseScene();
      if(setting==='difficulty'||setting==='contest')setMission(level);
    }
  });
  stage.addEventListener('click',event=>{
    const btn=event.target.closest('button');
    if(!btn)return;
    if(btn.matches('[data-exit]')){
      clearTimeout(writeTimer);cancelAnimationFrame(frame);persist();sceneVersion++;workspace?.destroy();workspace=null;space?.dispose();space=null;
      stage.hidden=true;grid.hidden=false;overview();grid.querySelector('[data-open="'+slot+'"]').focus();return;
    }
    if(btn.matches('[data-begin],[data-restart]'))setMission(level);
    if(btn.matches('[data-next]'))setMission(level+1);
    if(btn.matches('[data-daily]'))setMission(new Date().getDate()%10,null,true);
    if(btn.matches('[data-continue-world]')){
      const log=saved.worlds[slot];
      setMission(log.level,log.draft);
    }
    if(btn.matches('[data-turn]'))space?.rotate(Number(btn.dataset.turn));
    if(btn.matches('[data-check]'))inspect();
    if(btn.matches('[data-hint]'))stage.querySelector('[data-mission-status]').textContent=spec.hint;
    if(btn.matches('[data-pause]')&&!passed){
      running=!running;geometryHost.inert=!running;
      if(!running){displayTime+=performance.now()-started;workspace.pause();}
      else started=performance.now();
      btn.textContent=running?'Pause':'Resume';
      stage.querySelector('[data-clock]').textContent=running?'Resumed':'Paused';
      stage.querySelector('[data-check]').disabled=!running;
    }
  });
  grid.addEventListener('click',event=>{
    const btn=event.target.closest('button');
    if(!btn)return;
    if(btn.dataset.open)worldPage(btn.dataset.open);
    if(btn.dataset.continue)worldPage(btn.dataset.continue,true);
    if(btn.matches('[data-reset-games]')&&window.confirm('Reset the progress saved on this device for the six triangle games?')){
      saved=fresh();persist();overview();
    }
  });
  window.addEventListener('pagehide',persist);
  overview();
  const direct=new URLSearchParams(location.search).get('world');
  if(Object.hasOwn(worlds,direct||''))worldPage(direct,true);
})();
