(() => {
  "use strict";
  const hub=document.querySelector("[data-factor-games]");
  if(!hub)return;
  const M=window.VyasaCommonGround,{worlds,mission}=window.VyasaFactorMissions;
  const gallery=hub.querySelector("[data-world-gallery]"),stage=hub.querySelector("[data-factor-stage]");
  const base=hub.dataset.factorGames;
  const key="vyasa:class7:factorverse";
  const badges=["Factor Explorer","Prime Discoverer","Factor Tree Specialist","HCF Architect","LCM Navigator","Number Pattern Analyst","Ladder Engineer","Mathematical Researcher","Factorverse Master","Grand Factor Champion"];
  let book={records:{},resume:{},history:[]};
  try {book=JSON.parse(localStorage.getItem(key))||book;}catch{}
  let render,timer;
  const e=(tag,text="",props={})=>Object.assign(document.createElement(tag),{textContent:text,...props});
  const button=(name,fn)=>{const b=e("button",name,{type:"button"});b.addEventListener("click",fn);return b;};
  function label(name,node){const l=e("label",name+" ");l.append(node);return l;}
  function select(items,index){const node=e("select");items.forEach((t,i)=>node.add(new Option(t,i)));node.selectedIndex=index;return node;}
  function save(){try{localStorage.setItem(key,JSON.stringify(book));}catch{}}
  function cleanup(){clearInterval(timer);if(render){render.dispose();render=null;}}
  function overview(){
    const count=Object.keys(book.records).length;
    hub.querySelector("[data-factor-summary]").textContent=count+"/60 missions · "+(count*100)+" XP · "+(count*15)+" research coins"+(count?" · "+badges[Math.min(9,Math.floor((count-1)/6))]:"");
    for(const card of gallery.querySelectorAll("[data-world]")){
      const id=card.dataset.world,complete=Object.keys(book.records).filter(k=>k.startsWith(id+"-")).length;
      card.querySelector("[data-world-progress]").textContent=complete+"/10 completed · "+(complete>=8?"Advanced":complete>=3?"Intermediate":"Beginner");
      card.querySelector("[data-continue]").hidden=!book.resume[id];
    }
  }
  function library(){
    cleanup();stage.replaceChildren();stage.hidden=true;gallery.hidden=false;overview();
    gallery.querySelector("button")?.focus();
  }
  function start(id,index,settings={}){
    cleanup();
    const world=worlds[id];if(!world)return;
    const snapshot=settings.resume&&book.resume[id]?.index===index?book.resume[id]:{};
    const quality=settings.quality??snapshot.quality??0;
    const difficulty=settings.difficulty??snapshot.difficulty??2;
    const opponent=settings.opponent??snapshot.opponent??0;
    const soundOn=settings.sound??snapshot.sound??false;
    const seed=settings.daily?Math.floor(Date.now()/86400000):settings.seed??snapshot.seed??0;
    const level=mission(id,index,seed);
    const model=e("div","",{className:"integer-game-view"});
    const status=e("p"),readout=e("p"),clock=e("output"),work=e("div","",{className:"integer-game-panel"});
    const controls=e("div","",{className:"integer-controls"}),post=e("div","",{className:"integer-controls"});
    const hint=e("p");hint.hidden=true;status.setAttribute("role","status");clock.setAttribute("aria-label","Elapsed time");
    const chooser=select(world.names,index),graphics=select(["WebGL if available","Canvas"],quality);
    const difficulties=select(["Beginner","Easy","Medium","Hard","Expert","Adaptive"],difficulty);
    const match=select(["Practice","Computer opponent","Same-device two-player"],opponent);
    const audio=e("input","",{type:"checkbox",checked:soundOn});
    const title=e("h2",world.title);title.tabIndex=-1;
    const options=e("div","",{className:"integer-controls"});
    options.append(button("All games",library),label("Mission",chooser),label("Graphics",graphics),label("Difficulty",difficulties));
    if(id==="bot")options.append(label("Competition",match));
    options.append(label("Sound",audio));
    const hero=e("img","",{src:base+"common-"+id+"-hero.webp",alt:"",width:2560,height:1440,className:"integer-game-hero",decoding:"async"});
    const record=e("p");record.setAttribute("data-renderer","");
    stage.replaceChildren(options,title,hero,e("h3",(index+1)+". "+level.name),e("p",level.text),model,record,readout,clock,status,hint,controls,work,post);
    gallery.hidden=true;stage.hidden=false;
    render=window.VyasaFactorWorld(model,id,hero.src,quality?"canvas":"3d");
    const savedTime=book.records[id+"-"+index];
    record.textContent=render.type+(savedTime?" · Best "+savedTime+" s":"");
    title.focus();
    let values={...{choice:1,minute:1,chosen:[],primes:[],remainder:level.goal,numbers:[],jumped:false},...(snapshot.state||{})};
    let solved=false,firstTime=null,started=performance.now();
    const levelDiff=difficulty===5?Math.min(4,Math.floor(book.history.length/4)):difficulty;
    const delay=[57,47,35,25,17][levelDiff]+index%3;
    const computerError=(index*29+seed%31+book.history.length*7+11)%100<[48,35,18,8,3][levelDiff];
    const hud=(text,percent)=>{readout.textContent=text;render.update(Math.round(100*percent),100);};
    function persist(){
      if(solved)return;
      book.resume[id]={index,quality,difficulty,opponent,seed,sound:audio.checked,state:values};
      save();
    }
    function reconfigure(next){
      persist();
      start(id,next,{quality:Number(graphics.value),difficulty:Number(difficulties.value),opponent:Number(match.value),seed,sound:audio.checked,resume:next===index});
    }
    chooser.addEventListener("change",()=>reconfigure(Number(chooser.value)));
    for(const menu of [graphics,difficulties,match])menu.addEventListener("change",()=>reconfigure(index));
    audio.addEventListener("change",persist);
    function checked(fn){if(!solved){try{fn();}catch(error){status.textContent=error.message;}}}
    function sound(){
      if(!audio.checked)return;
      try{
        const ctx=new AudioContext(),osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.frequency.value=530;gain.gain.value=.04;osc.connect(gain);gain.connect(ctx.destination);
        osc.start();osc.stop(ctx.currentTime+.16);osc.addEventListener("ended",()=>ctx.close());
      }catch{}
    }
    function finish(message){
      solved=true;sound();render.update(100,100);
      const elapsed=Math.max(.1,Math.round((performance.now()-started)/100)/10);
      if(id==="bot"&&opponent===2&&firstTime===null){
        firstTime=elapsed;status.textContent="Player 1 completed the mission in "+elapsed+" seconds.";
        post.replaceChildren(button("Start Player 2",()=>{
          values={choice:1,minute:1,chosen:[],primes:[],remainder:level.goal,numbers:[],jumped:false};
          started=performance.now();solved=false;post.replaceChildren();status.textContent="Player 2 is now playing.";draw();
        }));
        return;
      }
      let outcome="";
      if(id==="bot"&&opponent===1)outcome=computerError||elapsed<delay?" You beat the computer opponent.":" The computer finished first.";
      if(id==="bot"&&opponent===2)outcome=elapsed===firstTime?" Tie.":elapsed<firstTime?" Player 2 wins.":" Player 1 wins.";
      const recordKey=id+"-"+index;
      book.records[recordKey]=Math.min(book.records[recordKey]||elapsed,elapsed);
      if(id==="bot")book.history=[...book.history,{index,elapsed,outcome}].slice(-25);
      book.resume[id]={index:Math.min(9,index+1),quality,difficulty,opponent,seed,sound:audio.checked};
      save();overview();clearInterval(timer);
      status.textContent=level.name+" complete. "+message+" "+elapsed+" seconds."+outcome;
      post.replaceChildren(button("Replay",()=>start(id,index,{quality,difficulty,opponent,seed})),
        button("Next mission",()=>index===9?library():start(id,index+1,{quality,difficulty,opponent,seed})));
    }
    function details(text){work.append(e("p",text));}
    function textControl(name,current,apply,caption){
      const input=e("input","",{type:"text",value:String(current),inputMode:"numeric",autocomplete:"off",maxLength:12});
      const row=e("div","",{className:"integer-controls"});
      row.append(label(name,input),button(caption,()=>checked(()=>apply(Number(M.positive(input.value,1000000000n))))));
      input.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();checked(()=>apply(Number(M.positive(input.value,1000000000n))));}});
      work.append(row);
    }
    function board(items,selected,handler,aria){
      const grid=e("div","",{className:"integer-grid"});
      grid.style.setProperty("--columns",Math.min(5,items.length));
      for(const value of items){
        const b=button(String(value),()=>checked(()=>handler(value,b)));
        b.setAttribute("aria-label",aria+" "+value);
        b.setAttribute("aria-pressed",String(selected(value)));
        grid.append(b);
      }
      work.append(grid);
    }
    function draw(){
      work.replaceChildren();
      const k=level.kind;
      if(k==="tile"||k==="pack"||k==="jump"){
        details((k==="tile"?"Floor dimensions: ":k==="pack"?"Separate stock quantities: ":"Target positions: ")+level.amounts.join(" · "));
        const result=M.allocate(level.amounts,values.choice);
        hud("Setting "+values.choice+" · remainder "+result.remainder.join(", "),result.exact?Math.min(.95,values.choice/level.target):.15);
        if(k==="tile"){
          const grid=e("div","",{className:"factor-floor"});
          const [x,y]=level.amounts.map(n=>Math.max(1,Math.min(18,Math.ceil(n/values.choice))));
          grid.style.setProperty("--floor-columns",x);
          grid.setAttribute("aria-label",x+" columns and "+y+" rows including partial tiles");grid.setAttribute("role","img");
          for(let i=0;i<x*y;i++)grid.append(e("span"));
          work.append(grid);
        }else if(k==="pack"){
          details(result.counts.map((count,i)=>"Item "+(i+1)+": "+count+" per pack").join(" · "));
        }else{
          const reached=M.jumps(values.choice,level.amounts);
          details(values.jumped?reached.reachable.map((hit,i)=>"Checkpoint "+level.amounts[i]+(hit?" reached":" missed")).join(" · "):"Program the jumper and run a route to check both checkpoints.");
        }
        textControl(k==="tile"?"Square side":k==="pack"?"Identical pack count":"Jump length",values.choice,next=>{
          values.choice=next;values.jumped=true;persist();draw();
          const result=M.allocate(level.amounts,next);
          if(next===level.target&&result.exact)finish("Every division came out exact at the highest feasible setting.");
          else status.textContent=result.exact?"The setting fits. Try to find a larger shared divisor.":"A remainder blocks the "+level.object+". Try a shared factor.";
        },k==="tile"?"Test layout":k==="pack"?"Run conveyor":"Launch jumper");
      }else if(k==="schedule"){
        details("Repeating periods: "+level.periods.join(" · ")+" minutes. Shared start reading: "+level.origin+".");
        const passed=level.periods.filter(p=>values.minute%p===0).length;
        hud("Clock reading "+(level.origin+values.minute)+" · "+passed+" of "+level.periods.length+" services ready",passed/level.periods.length*.9);
        const signals=e("div","",{className:"factor-signals"});
        for(const minutes of level.periods)signals.append(e("span",minutes+" min · "+(values.minute%minutes===0?"Ready":"En route")));
        work.append(signals);
        textControl("Schedule delay after start",values.minute,next=>{
          values.minute=next;persist();draw();
          if(next===level.target)finish("Dispatched at minute "+(level.origin+next)+" when all the services aligned.");
          else status.textContent=level.periods.every(p=>next%p===0)?"All are ready here. Find the first positive coincidence.":"Some services are still en route. Try a common multiple.";
        },"Dispatch");
      }else if(k==="primes"||k==="division"){
        details(k==="primes"?"Assemble the target product "+level.goal+".":"Reach a remainder quotient of 1 starting from "+level.goal+".");
        const total=values.primes.reduce((p,n)=>p*BigInt(n),1n);
        const progress=k==="primes"?Number(total)/level.goal:values.primes.length/level.primes.length;
        hud(k==="primes"?"Crystal product "+total:"Quotient "+values.remainder,Math.min(.95,progress));
        board(level.palette,()=>false,prime=>{
          if(values.primes.length>=12)throw new Error("Undo a step before adding another prime.");
          if(k==="division"){
            if(values.remainder%prime!==0)throw new Error(prime+" does not divide the current quotient exactly.");
            values.remainder/=prime;
          }
          values.primes.push(prime);persist();draw();
          if(k==="division"&&values.remainder===1)finish("Every prime division was exact.");
        },k==="primes"?"Attach prime crystal":"Divide by prime");
        details("Selected: "+(values.primes.join(" × ")||"none"));
        work.append(button("Undo prime",()=>checked(()=>{
          const last=values.primes.pop();if(last&&k==="division")values.remainder*=last;persist();draw();
        })));
        if(k==="primes")work.append(button("Power reactor",()=>checked(()=>{
          if(total===BigInt(level.goal))finish("The selected prime crystals formed the exact required product.");
          else status.textContent="Adjust the prime inventory before powering the reactor.";
        })));
      }else if(k==="sieve"){
        hud(values.chosen.length+" beacons active",Math.min(.95,values.chosen.length/level.selected.length));
        board(level.options,v=>values.chosen.includes(v),(v,b)=>{
          if(values.chosen.includes(v))values.chosen=values.chosen.filter(n=>n!==v);
          else values.chosen.push(v);
          b.setAttribute("aria-pressed",String(values.chosen.includes(v)));persist();
          hud(values.chosen.length+" beacons active",Math.min(.95,values.chosen.length/level.selected.length));
        },"Toggle beacon");
        work.append(button("Open prime gate",()=>checked(()=>{
          const invalid=values.chosen.filter(v=>!M.isPrime(v)),missed=level.selected.filter(v=>!values.chosen.includes(v));
          if(!invalid.length&&!missed.length)finish("Every active beacon is prime and every prime beacon is active.");
          else status.textContent=invalid.length+" active values have extra factors and "+missed.length+" prime beacons remain.";
        })));
      }else{
        details("Known number "+level.a+" · HCF "+level.h+" · LCM "+level.l);
        hud("Missing factor candidate "+values.choice,Math.min(.95,values.choice/level.target));
        textControl("Candidate",values.choice,next=>{
          values.choice=next;persist();draw();
          if(M.hcf([level.a,next])===BigInt(level.h)&&M.lcm([level.a,next])===BigInt(level.l))finish("Both stated properties verified.");
          else status.textContent="HCF "+M.hcf([level.a,next])+" · LCM "+M.lcm([level.a,next])+". Both must match the mission.";
        },"Fit missing number");
      }
    }
    const hints={tile:"The square side divides both dimensions. Select the highest common factor.",pack:"The number of packs divides every stock amount.",jump:"Targets are multiples of the step size.",schedule:"Check the least positive common multiple of the periods.",sieve:"Exclude any number with a divisor from 2 to its square root.",primes:"Use each prime the number of times its exponent indicates.",division:"A prime divisor must give a whole quotient.",pair:"Divide HCF × LCM by the known input, then verify."};
    controls.append(button("Show hint",()=>{hint.hidden=!hint.hidden;hint.textContent=hints[level.kind];}),
      button("Daily challenge",()=>start(id,index,{daily:true,quality,difficulty,opponent,sound:audio.checked})),
      button("Save and return",()=>{persist();library();}));
    if(id==="bot")controls.append(button("Competition history",()=>{
      status.textContent=book.history.length?book.history.slice(-5).map(run=>"Mode "+(run.index+1)+": "+run.elapsed+" s."+run.outcome).join(" "):"No saved competition runs.";
    }));
    function tick(){
      const elapsed=Math.floor((performance.now()-started)/1000);
      clock.textContent=elapsed+" s"+(id==="bot"&&opponent===1&&elapsed>=delay?(computerError?" · computer missed its target":" · computer has finished"):"");
    }
    draw();persist();tick();timer=setInterval(tick,250);
  }
  gallery.addEventListener("click",event=>{
    const card=event.target.closest("[data-world]");if(!card)return;
    if(event.target.closest("[data-play]"))start(card.dataset.world,0);
    else if(event.target.closest("[data-continue]"))start(card.dataset.world,book.resume[card.dataset.world]?.index||0,{resume:true});
  });
  hub.querySelector("[data-factor-reset]").addEventListener("click",()=>{
    if(!window.confirm("Reset saved Factorverse progress on this device?"))return;
    cleanup();book={records:{},resume:{},history:[]};save();library();
  });
  window.addEventListener("pagehide",cleanup);
  overview();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(worlds,requested))start(requested,0);
})();
