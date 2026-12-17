(function () {
  'use strict';

  const root=document.querySelector('[data-fraction-games]');
  if(!root)return;
  const Q=window.VyasaFractionChapter;
  const M=window.VyasaFractionMissions;
  const W=window.VyasaFractionWorld;
  const stage=root.querySelector('[data-world-stage]'), menu=root.querySelector('[data-world-menu]');
  const progress=root.querySelector('[data-game-progress]'), key='vyasa:class7:fractions:games';
  const defaults=()=>({worlds:{},xp:0,quality:'Automatic',difficulty:'Standard',sound:false,contest:'Solo'});
  const levels=['Apprentice','Portion Specialist','Inventory Manager','Fraction Architect','Research Scientist','Fraction Champion','Grand Fraction Champion'];
  function restore(){
    try{
      const data=JSON.parse(localStorage.getItem(key));
      return data&&data.worlds&&typeof data.worlds==='object'?{...defaults(),...data}:defaults();
    }catch(_){return defaults();}
  }
  let saved=restore(), world='', bonus='', index=0, seed=1, spec, scene, sceneToken=0, focusBack, paused=false, passed=false,
      chosen=[], redo=[], timeStarted=0, elapsed=0, wrong=0, player=1, firstTime=0, motion=0;
  const el=selector=>stage.querySelector(selector);
  function persist(){try{localStorage.setItem(key,JSON.stringify(saved));}catch(_){}}
  function overview(){
    const count=Object.values(saved.worlds).reduce((n,w)=>n+Object.keys(w.completed||{}).length,0);
    progress.textContent=count+' of 60 missions · '+saved.xp+' XP · '+Math.floor(saved.xp/25)+' coins · '+levels[Math.min(6,Math.floor(count/10))];
    for(const button of menu.querySelectorAll('[data-resume-world]')){
      const item=saved.worlds[button.dataset.resumeWorld];
      button.hidden=!item;
      button.previousElementSibling.textContent=item?Object.keys(item.completed).length+' / 10 missions completed':'';
    }
  }
  function playSound(){
    if(!saved.sound||!window.AudioContext)return;
    try{
      const ctx=new AudioContext(), note=ctx.createOscillator(), gain=ctx.createGain();
      note.frequency.value=587;
      gain.gain.setValueAtTime(.12,ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.23);
      note.connect(gain).connect(ctx.destination);note.start();note.stop(ctx.currentTime+.24);
      note.onended=()=>ctx.close();
    }catch(_){}
  }
  let loadThree;
  function three(){
    if(window.THREE)return Promise.resolve();
    if(!loadThree)loadThree=new Promise(resolve=>{
      const file=document.createElement('script');
      file.src='/maths-games/3d-snakes-and-ladders/vendor/three.min.js';
      file.addEventListener('load',resolve,{once:true});
      file.addEventListener('error',resolve,{once:true});
      document.head.append(file);
    });
    return loadThree;
  }
  function motionFeedback(){
    cancelAnimationFrame(motion);
    if(!scene?.canRotate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    let frames=0,start=0;
    function frame(now){
      if(!start)start=now;
      if(document.hidden||stage.hidden)return;
      if(now-start<1050){scene?.rotate(.008);frames++;motion=requestAnimationFrame(frame);}
      else if(frames>1)el('[data-renderer]').textContent=(scene?.label||'Model')+' · '+Math.round(1000*frames/(now-start))+' fps during camera move';
    }
    motion=requestAnimationFrame(frame);
  }
  async function graphics(){
    const token=++sceneToken, start=performance.now();
    scene?.dispose();scene=null;
    if(saved.quality!=='Canvas')await three();
    if(token!==sceneToken||stage.hidden)return;
    scene=W.create(el('[data-fraction-scene]'),world,saved.quality);
    draw();
    for(const button of stage.querySelectorAll('[data-rotate]'))button.hidden=!scene.canRotate;
    el('[data-renderer]').textContent=scene.label+' · scene ready in '+Math.round(performance.now()-start)+' ms';
  }
  function open(id,resume=false,sideGame=''){
    if(!Object.hasOwn(M.worlds,id))return;
    scene?.dispose();scene=null;
    world=id;bonus=sideGame;
    const info=M.worlds[id], log=saved.worlds[id]||{completed:{},level:0,draft:null};
    if(!bonus)saved.worlds[id]=log;
    stage.hidden=false;menu.hidden=true;
    const title=bonus?M.bonus[bonus][0]:info.name;
    stage.innerHTML='<div class="fraction-world-cover"><img width="2560" height="1440" src="'+root.dataset.fractionGames+'fraction-'+id+'-hero.webp" alt=""><div><h2 tabindex="-1">'+title+'</h2><p>'+info.intro+'</p></div></div>'+
      '<div class="fraction-controls"><button data-exit>Back to Gaming Universe</button><button data-restart>Restart mission</button>'+
      (!bonus?'<button data-daily>Daily challenge</button>':'')+'</div>'+
      '<details class="fraction-settings"><summary>How to play and settings</summary><p>Move pieces into the tray. Review the exact amount, then run the mission check. Undo and redo help you try a different build.</p>'+
      '<div class="fraction-controls"><label>Difficulty <select data-setting="difficulty"><option>Foundation</option><option>Standard</option><option>Expert</option></select></label>'+
      '<label>Graphics <select data-setting="quality"><option>Automatic</option><option>Low</option><option>Medium</option><option>High</option><option>Canvas</option></select></label>'+
      '<label><input type="checkbox" data-setting="sound"> Sound</label>'+
      (world==='bot'&&!bonus?'<label>Competition <select data-setting="contest"><option>Solo</option><option>Local bot</option><option>Two-player</option></select></label>':'')+'</div></details>'+
      '<div class="fraction-controls">'+(!bonus?'<label>Mission <select data-level>'+info.names.map((n,i)=>'<option value="'+i+'">'+(i+1)+'. '+n+'</option>').join('')+'</select></label>':'')+
      '<button data-rotate="-.3">Rotate left</button><button data-rotate=".3">Rotate right</button></div><div data-fraction-scene></div><p data-renderer></p>'+
      '<section class="fraction-play"><h3 data-mission-title></h3><p data-goal></p><p data-time></p><div class="fraction-controls" data-pieces></div><div class="fraction-tray" data-tray></div>'+
      '<p data-stock aria-live="polite"></p><div class="fraction-controls"><button data-undo>Undo</button><button data-redo>Redo</button><button data-check>'+info.action+'</button>'+
      '<button data-hint>Hint</button><button data-pause>Pause</button><button data-next hidden>Next mission</button></div><p data-result role="status"></p></section>';
    for(const setting of stage.querySelectorAll('[data-setting]')){
      if(setting.type==='checkbox')setting.checked=saved[setting.dataset.setting];
      else setting.value=saved[setting.dataset.setting];
    }
    setMission(resume?log.level:0,resume?log.draft:null);
    graphics();
    stage.querySelector('h2').focus();
  }
  function setMission(id,draft=null,daily=false,second=false){
    index=id;cancelAnimationFrame(motion);
    seed=daily?Number(new Date().toISOString().slice(0,10).replaceAll('-',''))%113:
      (saved.difficulty==='Expert'?3:saved.difficulty==='Foundation'?0:1);
    spec=M.challenge(world,index,seed,bonus);
    const initial=draft?.seed===seed && Array.isArray(draft.pieces)?draft.pieces:[];
    chosen=initial.reduce((pile,i)=>M.choose(spec,pile,i)||pile,[]);redo=[];
    paused=false;passed=false;elapsed=0;wrong=0;timeStarted=performance.now();
    if(!second){player=1;firstTime=0;}
    const select=el('[data-level]');if(select)select.value=String(index);
    el('[data-mission-title]').textContent=(daily?'Daily challenge · ':'')+spec.title;
    el('[data-goal]').textContent=spec.prompt;
    el('[data-time]').textContent=world==='bot'&&!bonus&&saved.contest==='Two-player'?'Player '+player+' is building.':saved.difficulty;
    el('[data-result]').textContent='';
    el('[data-pieces]').innerHTML=spec.pieces.map((part,i)=>'<button data-piece="'+i+'">Add '+Q.format(part)+' '+spec.unit+'</button>').join('');
    el('[data-next]').hidden=true;
    el('[data-pause]').textContent='Pause';
    draw();
    saveDraft();
  }
  function snapshot(){
    const tray=M.total(spec,chosen), loaded=Q.mul(tray,Q.F(BigInt(spec.recipients)));
    return {stock:spec.stock,tray,left:Q.inventory(spec.stock,loaded),chosen,pieces:spec.pieces,
      progress:bonus?0:Object.keys(saved.worlds[world].completed).length};
  }
  function draw(){
    if(!spec)return;
    const state=snapshot(),tray=el('[data-tray]');
    tray.replaceChildren(...chosen.map((part,i)=>{
      const chip=document.createElement('button');
      chip.dataset.remove=String(i);
      chip.textContent=Q.format(spec.pieces[part]);
      chip.setAttribute('aria-label','Remove piece '+(i+1)+' of '+chip.textContent+' '+spec.unit);
      chip.disabled=paused||passed;
      return chip;
    }));
    if(!chosen.length)tray.textContent='Empty tray';
    for(const control of stage.querySelectorAll('[data-piece],[data-check]'))control.disabled=paused||passed;
    el('[data-undo]').disabled=paused||passed||!chosen.length;
    el('[data-redo]').disabled=paused||passed||!redo.length;
    el('[data-pause]').disabled=passed;
    el('[data-stock]').textContent='Tray: '+Q.format(state.tray)+' '+spec.unit+' · Stock outside tray: '+Q.format(state.left)+' '+spec.unit+
      (spec.recipients>1?' · '+spec.recipients+' equal recipients':'');
    scene?.set(state);
  }
  function saveDraft(){
    if(bonus||passed)return;
    const log=saved.worlds[world];
    log.level=index;log.draft={seed,pieces:chosen.slice()};persist();
  }
  function update(){
    el('[data-result]').textContent='';
    draw();saveDraft();
  }
  function complete(){
    if(paused||passed)return;
    if(!M.completed(spec,chosen)){
      wrong++;el('[data-result]').textContent=spec.mode==='pack'?'Try filling the greatest number of full trays using only the stated tray size.':'The tray does not yet meet the order. Compare your amount with the mission instructions.';
      return;
    }
    const ms=elapsed+performance.now()-timeStarted;
    const sec=Math.round(ms/1000);
    if(world==='bot'&&!bonus&&saved.contest==='Two-player'&&player===1){
      firstTime=ms;player=2;setMission(index,null,false,true);
      el('[data-result]').textContent='Player 1 finished in '+sec+' seconds. Player 2 can now build.';
      return;
    }
    let feedback='';
    if(world==='bot'&&!bonus&&saved.contest==='Two-player')feedback=ms===firstTime?' The result is a tie.':ms<firstTime?' Player 2 wins.':' Player 1 wins.';
    if(world==='bot'&&!bonus&&saved.contest==='Local bot'){
      const threshold=({Foundation:65,Standard:45,Expert:26})[saved.difficulty]+index%3*4;
      feedback=' Local bot target: '+threshold+' seconds. '+(sec<=threshold?'You beat it.':'Try the duel again.');
    }
    const score=Math.max(40,100-wrong*10);
    if(!bonus){
      const log=saved.worlds[world], past=log.completed[index];
      if(!past)saved.xp+=score;
      log.completed[index]={time:Math.min(past?.time??Infinity,ms),score:Math.max(past?.score??0,score)};
      log.draft=null;
      feedback+=' Personal best: '+Math.round(log.completed[index].time/1000)+' s.';
      el('[data-next]').hidden=index===9;
    }
    passed=true;
    el('[data-result]').textContent=M.worlds[world].done+'. Dispatched '+Q.format(spec.dispatch)+' '+spec.unit+'.'+feedback;
    if(spec.mode==='pack')el('[data-result]').textContent+=' Stock remaining: '+Q.format(Q.inventory(spec.stock,spec.dispatch))+' '+spec.unit+'.';
    el('[data-time]').textContent='Completed in '+sec+' seconds.';
    draw();persist();overview();playSound();motionFeedback();
  }
  stage.addEventListener('change',e=>{
    const control=e.target;
    if(control.matches('[data-level]'))setMission(+control.value);
    if(control.matches('[data-setting]')){
      const k=control.dataset.setting;
      saved[k]=control.type==='checkbox'?control.checked:control.value;persist();
      if(k==='quality')graphics();
      if(k==='difficulty'||k==='contest')setMission(index);
    }
  });
  stage.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    if(btn.matches('[data-exit]')){
      cancelAnimationFrame(motion);sceneToken++;scene?.dispose();scene=null;stage.hidden=true;menu.hidden=false;overview();focusBack?.focus();return;
    }
    if(btn.matches('[data-daily]'))setMission(new Date().getDate()%10,null,true);
    if(btn.matches('[data-next]'))setMission(index+1);
    if(btn.matches('[data-restart]'))setMission(index);
    if(btn.matches('[data-rotate]'))scene?.rotate?.(Number(btn.dataset.rotate));
    if(btn.matches('[data-hint]'))el('[data-result]').textContent=spec.hint;
    if(btn.matches('[data-check]'))complete();
    if(btn.matches('[data-pause]')&&!passed){
      paused=!paused;
      if(paused)elapsed+=performance.now()-timeStarted;
      else timeStarted=performance.now();
      btn.textContent=paused?'Resume':'Pause';draw();
    }
    if(paused||passed)return;
    if(btn.matches('[data-piece]')){
      const trial=M.choose(spec,chosen,+btn.dataset.piece);
      if(trial){chosen=trial;redo=[];update();}
      else el('[data-result]').textContent='There is insufficient stock for that piece.';
    }
    if(btn.matches('[data-remove]')){redo=[];chosen.splice(+btn.dataset.remove,1);update();el('[data-pieces] button')?.focus();}
    if(btn.matches('[data-undo]')&&chosen.length){redo.push(chosen.pop());update();}
    if(btn.matches('[data-redo]')&&redo.length){chosen.push(redo.pop());update();}
  });
  menu.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    focusBack=btn;
    if(btn.dataset.openWorld)open(btn.dataset.openWorld);
    if(btn.dataset.resumeWorld)open(btn.dataset.resumeWorld,true);
    if(btn.dataset.bonus && Object.hasOwn(M.bonus,btn.dataset.bonus))open(M.bonus[btn.dataset.bonus][2],false,btn.dataset.bonus);
    if(btn.matches('[data-reset-progress]')&&confirm('Reset fraction game progress on this device?')){saved=defaults();persist();overview();}
  });
  window.addEventListener('pagehide',persist);
  overview();
  const start=new URLSearchParams(location.search).get('world');
  if(start && Object.hasOwn(M.worlds,start))open(start,true);
})();
