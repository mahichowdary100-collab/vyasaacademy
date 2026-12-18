(() => {
  "use strict";
  const hub=document.querySelector("[data-integer-games]");
  if(!hub)return;
  const M=window.VyasaIntegers;
  const {worlds,mission}=window.VyasaIntegerMissions;
  const asset=hub.dataset.integerGames;
  const options=hub.querySelector("[data-integer-worlds]");
  const stage=hub.querySelector("[data-integer-stage]");
  const summary=hub.querySelector("[data-integer-summary]");
  const key="vyasa:class7:integer-universe";
  const badges=["Integer Explorer","Number Line Navigator","Zero Pair Specialist","Addition Master","Subtraction Expert","Multiplication Champion","Division Specialist","Integer Expression Master","Mathematical Research Scientist","Grand Integer Champion"];
  let progress={records:{},resume:{},history:[]};
  try { progress=JSON.parse(localStorage.getItem(key))||progress; } catch {}
  let model,tick,epoch;
  const num=v=>M.signed(v);
  function save(){try{localStorage.setItem(key,JSON.stringify(progress));}catch{}}
  function el(tag,text="",props={}){return Object.assign(document.createElement(tag),{textContent:text,...props});}
  function button(name,fn){const control=el("button",name,{type:"button"});control.addEventListener("click",fn);return control;}
  function field(name,child){const node=el("label",name+" ");node.append(child);return node;}
  function select(names,index=0){const input=el("select");names.forEach((name,i)=>input.add(new Option(name,i)));input.selectedIndex=index;return input;}
  function refresh(){
    const completed=Object.keys(progress.records).length;
    summary.textContent=completed+" / 60 missions · "+(completed*100)+" XP · "+(completed*15)+" research coins"+(completed?" · "+badges[Math.min(9,Math.floor((completed-1)/6))]:"");
    for(const card of options.querySelectorAll("[data-world]")){
      const world=card.dataset.world,done=Object.keys(progress.records).filter(key=>key.startsWith(world+"-")).length;
      card.querySelector("[data-world-progress]").textContent=done+"/10 completed · "+(done>=8?"Advanced":done>=3?"Intermediate":"Beginner");
      card.querySelector("[data-continue]").hidden=!progress.resume[world];
    }
  }
  function dispose(){clearInterval(tick);if(model){model.dispose();model=null;}}
  function showMenu(){dispose();stage.replaceChildren();stage.hidden=true;options.hidden=false;refresh();options.querySelector("button")?.focus();}
  function open(world,index,settings={}){
    dispose();
    const story=worlds[world];
    if(!story)return;
    const previous=progress.resume[world]||{};
    const saved=settings.restore ? previous : {};
    const difficultyIndex=settings.difficulty??saved.difficulty??2;
    const rendererIndex=settings.renderer??saved.renderer??0;
    const versusIndex=settings.versus??saved.versus??0;
    const day=settings.daily ? Math.floor(Date.now()/86400000) : settings.seed??saved.seed??0;
    const level=mission(world,index,day),kind=level.kind;
    const difficulty=["Beginner","Easy","Medium","Hard","Expert","Adaptive"];
    const raceOrigin=level.start;
    const started=performance.now();
    const snapshot=saved.index===index?saved:{};
    const history=snapshot.history||[];
    let current=level.start,step=0,solved=false,botDeadline=0,botCorrect=false,round=0;
    let undoTarget=[];
    let transactions=[...history],choosing=snapshot.choosing||[],positive=snapshot.positive??level.positive,negative=snapshot.negative??level.negative;
    let queue=[...history],sounded=false;
    const commands=el("div","",{className:"integer-controls"});
    const worldView=el("div","",{className:"integer-game-view"});
    const report=el("p");report.setAttribute("role","status");
    const hint=el("p");hint.hidden=true;
    const points=el("p");const record=el("p");
    const clock=el("output");clock.setAttribute("aria-label","Elapsed seconds");
    const ledger=el("ol","",{className:"integer-ledger"});
    const panel=el("div","",{className:"integer-game-panel"});
    const post=el("div","",{className:"integer-controls"});
    const missionPicker=select(story.names,index);
    const graphic=select(["WebGL if available","Canvas"],rendererIndex);
    const levelPicker=select(difficulty,difficultyIndex);
    const opponent=select(["Practice","Computer opponent","Same-device two-player"],versusIndex);
    const sound=el("input","",{type:"checkbox",checked:settings.sound??saved.sound??false});
    const changeMode=()=>{
      open(world,index,{seed:day,difficulty:Number(levelPicker.value),renderer:Number(graphic.value),versus:Number(opponent.value),sound:sound.checked});
    };
    missionPicker.addEventListener("change",()=>open(world,Number(missionPicker.value),{
      seed:day,difficulty:Number(levelPicker.value),renderer:Number(graphic.value),versus:Number(opponent.value),sound:sound.checked
    }));
    graphic.addEventListener("change",changeMode);levelPicker.addEventListener("change",changeMode);opponent.addEventListener("change",changeMode);
    const top=el("div","",{className:"integer-controls"});
    top.append(button("All games",showMenu),field("Mission",missionPicker),field("Graphics",graphic),
      field("Difficulty",levelPicker),...(world==="bot"?[field("Competition",opponent)]:[]),field("Sound",sound));
    const title=el("h2",story.title);
    const hero=el("img","",{src:asset+"integers-"+world+"-hero.webp",alt:"",width:2560,height:1440,className:"integer-game-hero",decoding:"async"});
    const task=el("p",level.task);
    stage.replaceChildren(top,title,hero,el("h3",(index+1)+". "+level.title),task,worldView,points,clock,report,hint,commands,panel,ledger,record,post);
    options.hidden=true;stage.hidden=false;
    const image=asset+"integers-"+world+"-hero.webp";
    model=window.VyasaIntegerWorld(worldView,world,image,rendererIndex?"canvas":"3d");
    stage.querySelector("h2").tabIndex=-1;stage.querySelector("h2").focus();
    record.textContent=model.type+" · "+(progress.records[world+"-"+index]?"Best time "+progress.records[world+"-"+index]+" s.":"No completed run on this device.");
    const effectiveDifficulty=difficultyIndex===5?Math.min(4,Math.floor(progress.history.length/4)):difficultyIndex;
    if(world==="bot"&&versusIndex===1){
      const delays=[49,38,29,20,13], errors=[.48,.33,.17,.075,.025];
      botDeadline=delays[effectiveDifficulty]+index%3;
      botCorrect=((index*29+day*13+progress.history.length*7+11)%100)/100>=errors[effectiveDifficulty];
    }
    epoch=started;
    function remember(){
      progress.resume[world]={index,difficulty:difficultyIndex,renderer:rendererIndex,versus:versusIndex,seed:day,sound:sound.checked,
        history:kind==="ledger"||kind==="balance"||kind==="reverse"?transactions:queue,choosing,positive,negative,current};
      save();
    }
    function feedback(message){report.textContent=message;}
    function read(expression){
      const value=M.evaluate(expression).result;
      if(value.d!==1n||value.n>100000n||value.n< -100000n)throw new Error("Use a whole-number command from −100,000 to 100,000.");
      return Number(value.n);
    }
    function attempt(action){
      if(solved)return;
      try {action();}catch(error){feedback(error.message);}
    }
    function addToLedger(text){ledger.append(el("li",text));}
    function target(){
      if(level.targets)return level.targets[Math.min(step,level.targets.length-1)];
      if(kind==="repeat")return level.target;
      return level.target??raceOrigin;
    }
    function draw(){
      const extra=world==="ocean"?" · depth magnitude "+Math.max(0,-current)+" m":world==="race"?" · checkpoints "+step+"/"+(level.targets?.length??1):"";
      points.textContent="Current "+num(current)+" "+story.unit+" · Target "+num(target())+extra;
      model.update(current,target());
    }
    function chime(){
      if(!sound.checked||sounded)return;
      sounded=true;
      try {
        const audio=new AudioContext(),osc=audio.createOscillator(),gain=audio.createGain();
        osc.frequency.value=530;gain.gain.value=.045;osc.connect(gain);gain.connect(audio.destination);osc.start();
        osc.stop(audio.currentTime+.15);osc.addEventListener("ended",()=>audio.close());
      }catch{}
    }
    function finish(value){
      if(solved)return;
      if(kind!=="move"&&kind!=="relay")current=value;
      solved=true;draw();chime();
      const elapsed=Math.max(.1,Math.round((performance.now()-epoch)/100)/10);
      if(world==="bot"&&versusIndex===2&&round===0){
        undoTarget=[elapsed];round=1;solved=false;sounded=false;
        feedback("Player 1 completed in "+elapsed+" seconds. Player 2 can start the same challenge.");
        const restart=button("Start Player 2",()=>{
          current=level.start;step=0;queue=[];transactions=[];choosing=[];positive=level.positive;negative=level.negative;
          ledger.replaceChildren();post.replaceChildren();epoch=performance.now();draw();renderPanel();
          feedback("Player 2 is now playing.");
        });
        solved=true;post.replaceChildren(restart);
        restart.addEventListener("click",()=>{solved=false;});
        return;
      }
      const outcome=world!=="bot"||versusIndex===0?"":versusIndex===1
        ? (!botCorrect||elapsed<botDeadline?" You beat the computer opponent.":" The computer finished first.")
        : undoTarget[0]===elapsed?" The same-device match is a tie.":undoTarget[0]<elapsed?" Player 1 wins.":" Player 2 wins.";
      const recordKey=world+"-"+index;
      progress.records[recordKey]=Math.min(progress.records[recordKey]||elapsed,elapsed);
      if(world==="bot")progress.history=[...progress.history,{mission:index+1,elapsed,outcome}].slice(-20);
      progress.resume[world]={index:Math.min(9,index+1),difficulty:difficultyIndex,renderer:rendererIndex,versus:versusIndex,seed:day,sound:sound.checked,history:[]};
      save();refresh();clearInterval(tick);
      feedback(level.title+" complete. "+elapsed+" seconds."+outcome);
      post.append(button("Replay",()=>open(world,index,{seed:day,difficulty:difficultyIndex,renderer:rendererIndex,versus:versusIndex})),
        button("Next mission",()=>index<9?open(world,index+1,{seed:day,difficulty:difficultyIndex,renderer:rendererIndex,versus:versusIndex}):showMenu()));
    }
    function advance(delta){
      current+=delta;queue.push(delta);
      if(current===target()){
        step++;addToLedger(level.name+" "+step+" reached at "+num(current)+".");
        if(step===level.targets.length){finish(current);return;}
      }else addToLedger("Moved "+num(delta)+" to "+num(current)+".");
      remember();draw();feedback("Position "+num(current)+". "+(level.hints[step]||""));
    }
    function renderPanel(){
      panel.replaceChildren();
      const controls=el("div","",{className:"integer-controls"});panel.append(controls);
      const command=(labelText,defaultValue,fn)=>{
        const input=el("input","",{type:"text",autocomplete:"off",value:defaultValue});
        controls.append(field(labelText,input),button("Apply",()=>attempt(()=>fn(read(input.value)))));
        input.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();attempt(()=>fn(read(input.value)));}});
        return input;
      };
      if(kind==="move"||kind==="relay"){
        const input=command(world==="space"?"Thruster command":world==="ocean"?"Vertical movement":"Signed movement","0",advance);
        for(const delta of [-5,-1,1,5])controls.append(button(num(delta),()=>{input.value=String(delta);if(world==="race"||world==="ocean")attempt(()=>advance(delta));}));
        controls.append(button("Reset route",()=>attempt(()=>{current=level.start;queue=[];step=0;ledger.replaceChildren();draw();remember();})));
      }else if(kind==="ledger"||kind==="balance"){
        const list=level.deltas;
        list.forEach((delta,i)=>{
          const labels=world==="shop"?["Sale","Refund","Delivery","Expense"]:["Credit","Debit","Transfer in","Transfer out"];
          controls.append(button(labels[i]+" "+num(delta),()=>attempt(()=>{
            if(transactions.includes(i)||transactions.length===2){feedback("Undo a posting before choosing another.");return;}
            transactions.push(i);current+=delta;addToLedger(labels[i]+" "+num(delta)+" → "+num(current));
            draw();remember();
            if(transactions.length===2&&current===target())finish(current);
            else feedback("Current balance "+num(current)+". Post two transactions to match the closing balance.");
          })));
        });
        controls.append(button("Undo last posting",()=>attempt(()=>{
          const last=transactions.pop();if(last===undefined)return;
          ledger.lastElementChild?.remove();current-=list[last];draw();remember();feedback("Posting reversed.");
        })));
      }else if(kind==="reverse"){
        command("Opposite movement","0",signed=>{
          if(level.start+signed!==target()){feedback("The reversal must be the additive inverse of the movement you are undoing.");return;}
          addToLedger("Reversed with "+num(signed));finish(level.start+signed);
        });
      }else if(kind==="repeat"){
        controls.append(el("p","Fixed change "+num(level.unitChange)+" per step. Program "+level.count+" steps."));
        command("Steps","1",count=>{
          if(count<0||count>20)throw new Error("Use a step count from 0 to 20.");
          current=level.start+count*level.unitChange;
          addToLedger(count+" × "+num(level.unitChange)+" gives movement "+num(count*level.unitChange));
          draw();if(current===target())finish(current);else feedback("Change the number of steps and apply again.");
        });
      }else if(kind==="sign"){
        controls.append(el("p",level.factors.map(num).join(" × ")));
        for(const [i,name] of ["Negative portal","Zero portal","Positive portal"].entries()){
          controls.append(button(name,()=>attempt(()=>{
            if(i-1===level.target)finish(level.target);
            else feedback("Check whether the factor list contains zero, then count its negative signs.");
          })));
        }
      }else if(kind==="split"){
        controls.append(el("p","Make "+level.groups+" equal moves with total displacement "+num(level.total)+"."));
        command("Change per step","0",signed=>{
          const displacement=signed*level.groups;current=signed;
          addToLedger(num(signed)+" × "+level.groups+" = "+num(displacement));
          if(displacement===level.total)finish(signed);else{draw();remember();feedback("Those steps do not add to the required displacement.");}
        });
      }else if(kind==="grid"){
        const board=el("div","",{className:"integer-grid"});board.style.setProperty("--columns",3);controls.append(board);
        const grid=M.grid(level.rows,level.cols);
        grid.forEach((row,r)=>row.forEach((value,c)=>{
          const tile=button(num(value),()=>attempt(()=>{
            choosing=M.choose(choosing,r,c,3);
            current=Number(M.product(choosing.map(([y,x])=>grid[y][x])));
            draw();remember();
            if(choosing.length===3){finish(current);return;}
            renderPanel();panel.querySelector("button:not(:disabled)")?.focus();
          }));
          tile.disabled=M.choose(choosing,r,c,3)===choosing;
          tile.setAttribute("aria-label","Row "+(r+1)+", column "+(c+1)+", value "+num(value));board.append(tile);
        }));
        controls.append(button("Undo selection",()=>attempt(()=>{choosing.pop();current=choosing.length?Number(M.product(choosing.map(([r,c])=>grid[r][c]))):0;draw();renderPanel();})));
      }else if(kind==="tokens"){
        controls.append(el("p","Positive tokens: "+positive+" · Negative tokens: "+negative));
        function change(dp,dn){
          attempt(()=>{
            if(positive+dp<0||negative+dn<0){feedback("There are not enough tokens. Try adding a zero pair.");return;}
            positive+=dp;negative+=dn;current=positive-negative;draw();remember();renderPanel();
          });
        }
        for(const [caption,dp,dn] of [["Add +",1,0],["Add −",0,1],["Remove +",-1,0],["Remove −",0,-1],["Add pair",1,1],["Cancel pair",-1,-1]])controls.append(button(caption,()=>change(dp,dn)));
        controls.append(button("Lock the tray",()=>attempt(()=>{
          if(positive-negative===level.target)finish(level.target);else feedback("The tray still has value "+num(positive-negative)+".");
        })));
      }else if(kind==="expand"){
        controls.append(el("p",num(level.common)+" × ("+level.b+" + "+level.d+")"));
        const first=el("input","",{type:"text"}),second=el("input","",{type:"text"});
        controls.append(field("First distributed product",first),field("Second distributed product",second),
          button("Energise both gates",()=>attempt(()=>{
            const a=read(first.value),b=read(second.value);
            if(a===level.common*level.b&&b===level.common*level.d)finish(a+b);
            else feedback("Multiply the common signed factor by each term separately.");
          })));
      }else{
        const sequence=el("output","");sequence.setAttribute("aria-label","Command sequence");
        const chosen=[];
        controls.append(sequence);
        const cards=[];
        for(const value of level.numbers){
          const tile=button(num(value),()=>{chosen.push(value<0?"("+value+")":String(value));tile.disabled=true;sequence.textContent=chosen.join(" ");});
          cards.push(tile);controls.append(tile);
        }
        for(const op of ["+","×","−","(",")"])controls.append(button(op,()=>{if(chosen.length<13){chosen.push(op);sequence.textContent=chosen.join(" ");}}));
        controls.append(button("Clear command",()=>{chosen.length=0;cards.forEach(tile=>tile.disabled=false);sequence.textContent="";}),
          button("Execute command",()=>attempt(()=>{
            if(cards.some(tile=>!tile.disabled)||chosen.filter(v=>["×","−","+"].includes(v)).length!==2||
               chosen.filter(v=>v==="×").length!==1||chosen.filter(v=>v==="−").length!==1)
              throw new Error("Use all three number cards, one × and one subtraction sign.");
            const result=read(chosen.join(" "));
            if(result!==level.target){feedback("That command moves to "+num(result)+". Rearrange the cards to match the target.");return;}
            finish(result);
          })));
      }
    }
    if(level.targets&&queue.length){
      for(const delta of queue){current+=delta;if(current===target())step=Math.min(step+1,level.targets.length-1);}
      addToLedger("Restored "+queue.length+" signed commands.");
    }
    if((kind==="ledger"||kind==="balance")&&transactions.length){
      for(const i of transactions){current+=level.deltas[i];addToLedger("Restored "+num(level.deltas[i])+" → "+num(current));}
    }
    if(kind==="tokens")current=positive-negative;
    if(["grid","repeat","split"].includes(kind)&&Number.isInteger(snapshot.current))current=snapshot.current;
    sound.addEventListener("change",remember);
    commands.append(button("Show hint",()=>{
      hint.hidden=!hint.hidden;hint.textContent=level.hints?level.hints[Math.min(step,level.hints.length-1)]:
        {ledger:"Compare the required change with the sum of a credit and a debit.",balance:"Add two signed adjustments and compare with target minus current.",reverse:"The two opposite movements sum to zero.",repeat:"Multiply steps by the fixed signed movement.",sign:"Count negative factors. Pair negatives and check for zero.",split:"Use the divisor to undo repeated addition.",grid:"Each choice uses one row factor and one column factor.",tokens:"Cancel one positive and one negative together.",expand:"Multiply the factor by both terms.",build:"Multiply the negative card by the positive factor and subtract that product."}[kind];
    }),button("Daily challenge",()=>open(world,index,{daily:true,renderer:rendererIndex,versus:versusIndex})),
    button("Save and return",()=>{remember();showMenu();}));
    if(world==="bot")commands.append(button("Competition history",()=>{
      const entries=progress.history.length?progress.history.slice(-5).map(row=>"Mission "+row.mission+": "+row.elapsed+" s."+row.outcome).join(" "):"No competition history yet.";
      feedback(entries);
    }));
    renderPanel();draw();remember();
    tick=setInterval(()=>{
      const elapsed=Math.floor((performance.now()-epoch)/1000);
      clock.textContent=elapsed+" s";
      if(botDeadline&&elapsed>=botDeadline&&!botCorrect)clock.textContent+=" · computer chose incorrectly";
      else if(botDeadline&&elapsed>=botDeadline)clock.textContent+=" · computer has finished";
    },250);
  }
  options.addEventListener("click",event=>{
    const card=event.target.closest("[data-world]");if(!card)return;
    const world=card.dataset.world;
    if(event.target.closest("[data-play]"))open(world,0);
    if(event.target.closest("[data-continue]"))open(world,progress.resume[world]?.index||0,{restore:true});
  });
  hub.querySelector("[data-reset]").addEventListener("click",()=>{
    if(!window.confirm("Reset all saved Integer Universe progress on this device?"))return;
    progress={records:{},resume:{},history:[]};save();refresh();
  });
  window.addEventListener("pagehide",dispose);
  refresh();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(worlds,requested))open(requested,0);
})();
