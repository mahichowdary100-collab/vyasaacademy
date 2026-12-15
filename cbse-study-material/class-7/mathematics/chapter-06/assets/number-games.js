(() => {
  "use strict";
  const root=document.querySelector("[data-number-universe]"), M=window.VyasaNumberMissions;
  if(!root||!M)return;
  const key="vyasa:class7:number-play:arcade:v1";
  const reset=()=>({worlds:{},mastery:{},xp:0,coins:0,recent:[],difficulty:"Medium",quality:"Automatic",sound:false});
  let profile=reset();
  try{
    const saved=JSON.parse(localStorage.getItem(key)||"null");
    if(saved?.worlds&&Array.isArray(saved.recent))profile={...profile,...saved};
  }catch{}
  const record=id=>profile.worlds[id]??={cleared:[],next:0,best:null,upgrade:0};
  const count=()=>Object.values(profile.worlds).reduce((sum,w)=>sum+w.cleared.length,0);
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(profile));}catch{}};
  const ranks=["Number Explorer","Pairing Specialist","Magic Square Builder","Pattern Investigator","Rhythm Researcher","Code Detective","Grid Strategist","Mathematical Explorer","Puzzle Champion","Number Play Master"];
  const rank=()=>ranks[Math.min(ranks.length-1,Math.floor(count()/7))];
  const grid=root.querySelector("[data-world-grid]"), stage=root.querySelector("[data-world-stage]"), status=root.querySelector("[data-world-summary]");
  const make=(tag,text,css)=>{
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=String(text);
    if(css)node.className=css;
    return node;
  };
  const button=(name,click)=>{
    const node=make("button",name);
    node.type="button";node.onclick=click;
    return node;
  };
  const select=(name,values,current,change)=>{
    const label=make("label",name),control=make("select");
    values.forEach(v=>{const option=make("option",v);option.value=v;control.append(option);});
    control.value=current;control.onchange=()=>change(control.value);
    label.append(control);
    return label;
  };
  function refresh(){
    status.textContent=rank()+" · "+count()+"/60 solved missions · "+profile.xp+" XP · "+profile.coins+" virtual coins";
    for(const id of Object.keys(M.worlds)){
      root.querySelector('[data-world-progress="'+id+'"]').textContent=record(id).cleared.length+"/"+M.worlds[id].levels.length+" cleared";
    }
  }
  function playTone(frequency){
    if(!profile.sound)return;
    try{
      const context=new AudioContext(), oscillator=context.createOscillator(), volume=context.createGain();
      oscillator.frequency.value=frequency;
      volume.gain.setValueAtTime(.06,context.currentTime);
      volume.gain.exponentialRampToValueAtTime(.001,context.currentTime+.14);
      oscillator.connect(volume).connect(context.destination);
      oscillator.onended=()=>context.close();
      oscillator.start();oscillator.stop(context.currentTime+.16);
    }catch{}
  }
  let close=null;
  function back(){
    close?.();close=null;
    grid.hidden=false;stage.hidden=true;
    stage.replaceChildren();
    refresh();grid.querySelector("button")?.focus();
  }
  function open(id){
    close?.();
    const info=M.worlds[id], score=record(id);
    grid.hidden=true;stage.hidden=false;stage.replaceChildren();
    const header=make("div",undefined,"dec-stage-head");
    header.append(make("h2",info.title),button("Back to Gaming Universe",back));
    const hero=make("img",undefined,"dec-game-intro");
    hero.src=root.dataset.asset+"number-"+id+"-hero.webp";
    hero.alt="";hero.width=2560;hero.height=1440;
    const options=make("select"),levelLabel=make("label","Mission"),settings=make("div",undefined,"decimal-controls");
    info.levels.forEach((name,index)=>{const option=make("option",(index+1)+". "+name);option.value=index;options.append(option);});
    levelLabel.append(options);
    const how=make("details");
    how.append(make("summary","How to play"),make("p","Complete the puzzle board using its tiles, switches, keys or fields. After a correct construction, use the route or placement controls to deliver the solution. All required controls work with a keyboard."));
    const panel=make("section",undefined,"number-game-panel");
    const heading=make("h3"),task=make("p"),board=make("div",undefined,"number-game-board"),action=make("div"),feedback=make("p");
    feedback.setAttribute("role","status");
    const sceneHost=make("div",undefined,"dec-world-host"),hud=make("p",undefined,"dec-hud");
    const details=make("details"),achievements=make("p");
    details.append(make("summary","Achievements and local personal best"),achievements);
    const controls=make("div",undefined,"decimal-controls");
    panel.append(heading,task,board,action,feedback,controls);
    stage.append(header,hero,settings,how,panel,hud,sceneHost,details);
    let level=score.next, seed=0,puzzle=null,answer,mode="Practice",player=1,phase="build",selected=0,step=0;
    let paused=false,started=0,pauseTime=0,botResult=null,world=null;
    const init=performance.now();
    if(window.VyasaDecimalWorld)world=window.VyasaDecimalWorld.create(sceneHost,info.scene,i=>choose(i),profile.quality);
    const setup=Math.round(performance.now()-init);
    const next=button("Next mission",()=>start((level+1)%info.levels.length));
    const pause=button("Pause",()=>{
      if(phase==="done")return;
      paused=!paused;world?.setPaused(paused);
      pause.textContent=paused?"Resume":"Pause";
      if(paused)pauseTime=performance.now();else started+=performance.now()-pauseTime;
      panel.querySelectorAll(".number-game-board button,.number-game-board input,.number-game-board select,[data-target],[data-dispatch]").forEach(node=>node.disabled=paused);
      feedback.textContent=paused?"Paused.":"Resumed.";
    });
    const hint=button("Hint",()=>{
      if(!paused)feedback.textContent=phase==="route"?"Read the named destinations in the dispatch order.":puzzle.reasoning;
    });
    const upgrade=button("Upgrade station · 30 coins",()=>{
      if(score.upgrade>=3||profile.coins<30)return;
      profile.coins-=30;score.upgrade++;
      world?.setScene(level+score.upgrade);
      world?.advance(score.cleared.length+score.upgrade);
      save();refresh();updateStatus();
    });
    controls.append(hint,pause,button("Restart",()=>start(level,seed)),next,upgrade);
    settings.append(levelLabel,button("Continue Game",()=>start(score.next)),
      button("Daily challenge",()=>start(level,Number(new Date().toISOString().slice(0,10).replaceAll("-","")))),
      select("Difficulty",["Beginner","Easy","Medium","Hard","Expert","Adaptive"],profile.difficulty,v=>{profile.difficulty=v;save();start(level);}),
      select("Graphics",["Automatic","Low","Medium","High"],profile.quality,v=>{profile.quality=v;save();world?.setQuality(v);}),
      select("Sound",["Off","On"],profile.sound?"On":"Off",v=>{profile.sound=v==="On";save();}));
    if(id==="bot")settings.append(select("Play mode",["Practice","Computer duel","Same-device duel"],mode,v=>{mode=v;start(level);}));
    options.onchange=()=>start(Number(options.value));

    function updateStatus(){
      achievements.textContent=rank()+" · "+score.cleared.length+" completed here · Station upgrade "+score.upgrade+
        (score.best===null?"":" · Best "+score.best.toFixed(2)+" s");
      upgrade.disabled=score.upgrade>=3||profile.coins<30;
    }

    function boardUI(){
      const kind=puzzle.kind;
      board.replaceChildren();
      action.replaceChildren();
      const model=puzzle;
      let clear;
      if(model.masked){
        answer=model.masked.slice();
        let active=answer.indexOf(null);
        const indexed=make("div",undefined,"number-grid");
        indexed.style.setProperty("--columns",model.values.length);
        const outputs=make("p");
        const cells=model.masked.map((value,i)=>{
          const control=button(value===null?"Empty":value,()=>{
            if(paused||value!==null)return;
            active=i;refreshCells();
          });
          control.dataset.cell=i;
          control.setAttribute("aria-label","Row "+(Math.floor(i/model.values.length)+1)+", column "+(i%model.values.length+1));
          if(value!==null)control.disabled=true;
          indexed.append(control);
          return control;
        });
        const tray=make("div",undefined,"decimal-controls");
        model.tiles.forEach(tile=>{
          const control=button(tile,()=>{
            if(paused||active<0)return;
            const other=answer.indexOf(tile);
            if(other>=0)answer[other]=null;
            answer[active]=tile;
            active=answer.indexOf(null);
            refreshCells();
          });
          control.dataset.tile=tile;
          tray.append(control);
        });
        function refreshCells(){
          cells.forEach((control,i)=>{
            if(model.masked[i]===null)control.textContent=answer[i]===null?"Empty":String(answer[i]);
            control.setAttribute("aria-pressed",String(i===active));
          });
          outputs.textContent="Row targets "+model.rows.join(", ")+" · Column targets "+model.columns.join(", ")+(model.diagonals.length?" · Diagonal targets "+model.diagonals.join(", "):"");
        }
        board.append(outputs,indexed,tray);
        clear=()=>{answer=model.masked.slice();active=answer.indexOf(null);refreshCells();};
        refreshCells();
      }else if(kind==="height"){
        answer=[];
        const result=make("p");
        const tiles=make("div",undefined,"decimal-controls");
        model.tiles.forEach(tile=>{
          const control=button(tile,()=>{
            if(paused||answer.includes(tile))return;
            answer.push(tile);sync();
          });
          control.dataset.tile=tile;
          tiles.append(control);
        });
        function sync(){
          result.textContent="Placed ranks from front to back: "+(answer.join(", ")||"none");
          [...tiles.children].forEach(x=>x.setAttribute("aria-pressed",String(answer.includes(Number(x.dataset.tile)))));
        }
        board.append(make("p","Taller-before clues: "+model.clues.join(", ")),result,tiles);
        clear=()=>{answer=[];sync();};sync();
      }else if(kind==="rhythm"){
        answer=[];const result=make("p");
        function sync(){result.textContent=(answer.length?answer.join(" + "):"No durations placed")+" · "+answer.reduce((a,b)=>a+b,0)+" / "+model.beats+" beats";}
        function add(value){
          if(paused||answer.reduce((a,b)=>a+b,0)+value>model.beats)return;
          answer.push(value);playTone(value===1?580:350);sync();
        }
        board.append(result,button("Short · 1 beat",()=>add(1)),button("Long · 2 beats",()=>add(2)),button("Undo note",()=>{if(!paused){answer.pop();sync();}}));
        clear=()=>{answer=[];sync();};sync();
      }else if(kind==="code"){
        answer=Object.create(null);
        const fields=make("div",undefined,"number-code-fields");
        model.letters.forEach(letter=>{
          const label=make("label",letter+" digit"),field=make("input");
          field.type="number";field.min=0;field.max=9;field.step=1;field.dataset.letter=letter;
          field.oninput=()=>answer[letter]=field.valueAsNumber;
          label.append(field);fields.append(label);
        });
        board.append(make("p",model.equation.replaceAll("+"," + ").replace("="," = ")),fields);
        clear=()=>{answer=Object.create(null);fields.querySelectorAll("input").forEach(field=>field.value="");};
      }else if(kind==="sequence"||kind==="sequenceParity"){
        answer={};
        const trail=make("p");
        const tiles=make("div",undefined,"decimal-controls");
        function sync(){trail.textContent=[...model.preceding,answer.next??"___"].join(" → ")+(answer.parity?" · "+answer.parity:"");}
        model.tiles.forEach(tile=>{const control=button(tile,()=>{if(!paused){answer.next=tile;sync();}});control.dataset.tile=tile;tiles.append(control);});
        board.append(trail,tiles);
        if(kind==="sequenceParity")board.append(button("Even",()=>{if(!paused){answer.parity="even";sync();}}),button("Odd",()=>{if(!paused){answer.parity="odd";sync();}}));
        clear=()=>{answer={};sync();};sync();
      }else if(kind==="impossibleCode"||kind==="impossibleGrid"){
        answer="";
        model.tiles.forEach((tile,i)=>{
          const control=button(tile,()=>{
            if(paused)return;
            answer=tile;
            board.querySelectorAll("[data-choice]").forEach(x=>x.setAttribute("aria-pressed",String(x===control)));
          });
          control.dataset.choice=i;board.append(control);
        });
        clear=()=>{answer="";board.querySelectorAll("[data-choice]").forEach(x=>x.setAttribute("aria-pressed","false"));};
        clear();
      }else if(kind==="parityGrid"){
        answer=Array(6).fill(0);
        const boardGrid=make("div",undefined,"number-grid");
        boardGrid.style.setProperty("--columns",3);
        const counters=Array.from({length:6},(_,i)=>{
          const control=button("Even",()=>{
            if(!paused){answer[i]=1-answer[i];sync();}
          });
          control.dataset.cell=i;
          control.setAttribute("aria-label","Row "+(Math.floor(i/3)+1)+", column "+(i%3+1));
          boardGrid.append(control);
          return control;
        });
        function sync(){
          counters.forEach((control,i)=>{
            control.textContent=answer[i]?"Odd":"Even";
            control.setAttribute("aria-pressed",String(Boolean(answer[i])));
          });
        }
        board.append(make("p","Column targets: even, even, odd. Row targets: odd, even."),boardGrid);
        clear=()=>{answer.fill(0);sync();};
      }else{
        answer={pairs:0,leftover:0};
        const result=make("p");
        function sync(){result.textContent=answer.pairs+" pairs · "+answer.leftover+" leftover";}
        const input=make("input"),label=make("label","Pairs loaded");
        input.type="number";input.min=0;input.max=50;input.step=1;input.value=0;input.dataset.pairs="";
        input.oninput=()=>{answer.pairs=input.valueAsNumber;sync();};
        label.append(input);
        const leftover=button("Toggle one leftover",()=>{
          if(!paused){answer.leftover=1-answer.leftover;sync();}
        });
        board.append(result,label,leftover);
        clear=()=>{answer={pairs:0,leftover:0};input.value=0;sync();};sync();
      }

      board.append(button("Reset board",()=>{if(!paused)clear();}),button("Check construction",()=>{
        if(paused||phase!=="build")return;
        if(!M.accepted(model,answer)){
          feedback.textContent="Continue adjusting the board. "+model.reasoning;
          playTone(270);return;
        }
        if(id==="bot"){
          if(mode==="Same-device duel"&&player===1){
            player=2;
            puzzle=M.puzzle(id,level,seed+211,2);
            task.textContent="Player 2. "+puzzle.prompt;
            boardUI();
            feedback.textContent="Player 1 solved the board. Pass the controls to Player 2.";
          }else finish();
        }else route();
      }));
    }

    function start(index,fixed){
      level=index;options.value=index;
      seed=fixed??Math.floor(Date.now()%2147483647);
      const difficulty=["Beginner","Easy","Medium","Hard","Expert"].indexOf(profile.difficulty);
      puzzle=M.puzzle(id,index,seed,difficulty<0?Math.min(4,Math.floor(count()/10)):difficulty);
      phase="build";paused=false;player=1;step=0;botResult=null;selected=0;
      pause.textContent="Pause";next.hidden=true;feedback.textContent="";
      heading.textContent=(index+1)+". "+info.levels[index];task.textContent=puzzle.prompt;
      board.hidden=false;started=performance.now();
      world?.setChoices(info.stations);
      world?.setPaused(false);world?.setScene(index+score.upgrade);
      world?.advance(score.cleared.length+score.upgrade);
      boardUI();updateStatus();tick();
    }

    function choose(index){
      if(phase!=="route"||paused)return;
      selected=index;world?.select(index);
      action.querySelectorAll("[data-target]").forEach((control,i)=>control.setAttribute("aria-pressed",String(i===index)));
    }
    function route(){
      phase="route";board.hidden=true;
      const twoStages=["detective","escape","nature"].includes(id);
      const order=make("p",twoStages?"Go through "+info.stations[puzzle.first]+" and then to "+info.stations[puzzle.second]+".":"Deliver the construction to "+info.stations[puzzle.second]+".");
      const buttons=make("div",undefined,"decimal-controls");
      info.stations.forEach((station,i)=>{
        const control=button(station,()=>choose(i));
        control.dataset.target=i;
        control.setAttribute("aria-pressed",String(i===0));buttons.append(control);
      });
      const dispatch=button(info.action,()=>{
        if(paused||phase!=="route")return;
        const target=twoStages&&step===0?puzzle.first:puzzle.second;
        if(selected!==target){
          step=0;feedback.textContent="Wrong station. Begin with the first destination.";playTone(280);return;
        }
        world?.move("forward");
        if(twoStages&&step++===0){feedback.textContent="First station cleared. Select the second destination.";return;}
        finish();
      });
      dispatch.dataset.dispatch="";
      action.replaceChildren(order,buttons,dispatch);
      feedback.textContent="Puzzle verified. "+puzzle.reasoning;
      buttons.firstElementChild.focus();
    }
    function finish(){
      phase="done";board.hidden=true;
      const elapsed=(performance.now()-started)/1000,fresh=!score.cleared.includes(level);
      if(fresh){
        score.cleared.push(level);
        profile.mastery[puzzle.kind]=(profile.mastery[puzzle.kind]??0)+1;
      }
      profile.xp+=fresh?100:10;profile.coins+=fresh?10:1;
      const won=id==="bot"&&mode==="Computer duel"&&botResult!==true;
      if(won)profile.xp+=25;
      score.best=score.best===null?elapsed:Math.min(score.best,elapsed);
      score.next=(level+1)%info.levels.length;
      profile.recent=[...profile.recent.slice(-49),{world:id,level,seconds:Number(elapsed.toFixed(2))}];
      feedback.textContent="Mission complete. "+puzzle.reasoning+(won?" You beat the computer opponent.":"");
      action.querySelectorAll("button").forEach(node=>node.disabled=true);
      world?.advance(score.cleared.length+score.upgrade);
      next.hidden=false;next.focus();
      playTone(675);save();refresh();updateStatus();
    }
    function tick(){
      if(paused||phase==="done")return;
      const time=(performance.now()-started)/1000,fps=world?.fps();
      hud.textContent=(world?.kind??"HTML puzzle board")+" · scene setup "+setup+" ms · "+time.toFixed(1)+" s"+(fps?" · "+fps+" fps":"")+" · "+profile.xp+" XP";
      if(id==="bot"&&mode==="Computer duel"&&botResult===null&&time>=Math.max(7,20-score.cleared.length)){
        botResult=M.random(seed+97)<.8;
        feedback.textContent="Computer opponent "+(botResult?"solved its board.":"made a mistake.")+" Keep working.";
      }
    }
    const timer=setInterval(tick,260);
    close=()=>{clearInterval(timer);world?.dispose();};
    start(score.next);
  }
  root.querySelectorAll("[data-play-world]").forEach(control=>control.onclick=()=>open(control.dataset.playWorld));
  root.querySelector("[data-reset-progress]").onclick=()=>{
    if(!window.confirm("Reset the Number Play progress stored on this device?"))return;
    profile=reset();save();back();
  };
  window.addEventListener("pagehide",()=>close?.());
  refresh();
  const requested=new URLSearchParams(location.search).get("world");
  if(requested&&Object.hasOwn(M.worlds,requested))open(requested);
})();
