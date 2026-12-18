(() => {
  "use strict";
  const hub=document.querySelector("[data-connect-games]");
  if(!hub)return;
  const M=window.VyasaConnect,{worlds,mission}=window.VyasaConnectMissions;
  const gallery=hub.querySelector("[data-world-gallery]"),stage=hub.querySelector("[data-connect-stage]");
  const base=hub.dataset.connectGames;
  const key="vyasa:class7:data-games";
  const badges=["Data Collector","Graph Reader","Fair-share Analyst","Median Expert","Range Researcher","Plot Builder","Evidence Analyst","Survey Designer","Data Detective","Data Champion"];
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
    hub.querySelector("[data-connect-summary]").textContent=count+"/60 missions · "+(count*100)+" XP · "+(count*15)+" research coins"+(count?" · "+badges[Math.min(9,Math.floor((count-1)/6))]:"");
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
    const hero=e("img","",{src:base+"connect-"+id+"-hero.webp",alt:"",width:2560,height:1440,className:"integer-game-hero",decoding:"async"});
    const record=e("p");record.setAttribute("data-renderer","");
    stage.replaceChildren(options,title,hero,e("h3",(index+1)+". "+level.title),e("p",level.task),model,record,readout,clock,status,hint,controls,work,post);
    gallery.hidden=true;stage.hidden=false;
    render=window.VyasaFactorWorld(model,world.model,hero.src,quality?"canvas":"3d");
    const savedTime=book.records[id+"-"+index];
    record.textContent=render.type+(savedTime?" · Best "+savedTime+" s":"");
    title.focus();
    let values={...{entry:"",selected:[],loads:[],counts:{},removed:-1},...(snapshot.state||{})};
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
          values={entry:"",selected:[],loads:[],counts:{},removed:-1};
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
      status.textContent=level.title+" complete. "+message+" "+elapsed+" seconds."+outcome;
      post.replaceChildren(button("Replay",()=>start(id,index,{quality,difficulty,opponent,seed})),
        button("Next mission",()=>index===9?library():start(id,index+1,{quality,difficulty,opponent,seed})));
    }
    function details(text){work.append(e("p",text));}
    function submit(raw){
      values.entry=raw;persist();
      if(window.VyasaBeyond.equivalent(raw,level.target))finish("The reported value is exact and the evidence matches.");
      else status.textContent="The calculation does not match the observations. Review the count and the comparison.";
    }
    function field(){
      const input=e("input","",{type:"text",value:values.entry,autocomplete:"off",maxLength:40});
      input.dataset.entry="true";
      input.addEventListener("input",()=>{values.entry=input.value;persist();});
      return input;
    }
    function controlsFor(items,selected,apply){
      const row=e("div","",{className:"integer-controls"});
      items.forEach((n,i)=>{
        const item=button(String(n??"Missing"),()=>checked(()=>apply(n,i)));
        item.dataset.observation=String(i);
        item.disabled=selected.includes(i);
        row.append(item);
      });
      return row;
    }
    function compareBars(){
      const bars=e("div","",{className:"connect-mini-bars"});
      const largest=Math.max(...level.values,...level.second);
      for(const [i,v] of level.values.entries()){
        const group=e("span","",{className:"connect-mini-pair"});
        group.append(e("strong",String.fromCharCode(65+i)));
        for(const x of [v,level.second[i]]){
          const mark=e("span",String(x));mark.style.setProperty("--bar-length",100*x/largest+"%");
          group.append(mark);
        }
        bars.append(group);
      }
      return bars;
    }
    function draw(){
      work.replaceChildren();
      const k=level.kind;
      work.append(e("p","Recorded values: "+level.values.map(n=>n??"missing").join(", ")+"."));
      if(k==="median"||k==="range"){
        const count=k==="median"?level.values.length:2;
        hud((k==="median"?"Placed in order: ":"Selected extremes: ")+values.selected.map(i=>level.values[i]).join(", "),.9*values.selected.length/count);
        work.append(controlsFor(level.values,values.selected,(value,i)=>{
          if(values.selected.length>=count)throw new Error("Undo a selection before choosing another.");
          values.selected.push(i);persist();draw();work.querySelector("button:not(:disabled)")?.focus();
        }));
        work.append(button("Undo selection",()=>checked(()=>{values.selected.pop();persist();draw();})));
      }else if(k==="mean"||k==="share"||k==="missing"){
        const observed=level.values.flatMap((x,i)=>x===null?[]:[i]);
        hud(values.loads.length+" of "+observed.length+" observations loaded",.9*values.loads.length/observed.length);
        const nodes=controlsFor(level.values,values.loads,(v,i)=>{
          if(v===null){status.textContent="Missing is not a zero. Load only measured observations.";return;}
          values.loads.push(i);persist();draw();work.querySelector("button:not(:disabled)")?.focus();
        });
        work.append(nodes);
      }else if(k==="outlier"){
        hud(values.removed<0?"No observation removed":"Removed "+level.values[values.removed],values.removed<0?.2:.7);
        work.append(controlsFor(level.values,[values.removed],(_v,i)=>{values.removed=i;persist();draw();}));
      }else if(k==="compare"||k==="gap"){
        work.append(compareBars(),e("p",k==="gap"?"Read pair "+String.fromCharCode(65+level.index)+".":"For each series, total one of the two bars per label and divide by the number of labels."));
        hud("Paired observations use the same categories.",.32);
      }else if(k==="plot"){
        const row=e("div","",{className:"integer-controls"});
        for(const [v] of level.counts){
          const amount=values.counts[v]||0;
          const inc=button("Add dot at "+v,()=>checked(()=>{
            if(amount>=level.values.length)return;
            values.counts[v]=amount+1;persist();draw();
          }));
          inc.dataset.dot=String(v);
          const block=e("div","",{className:"connect-plot-stack"});
          block.append(e("output",v+": "+"●".repeat(amount)),inc,
            button("Remove last at "+v,()=>checked(()=>{values.counts[v]=Math.max(0,amount-1);persist();draw();})));
          row.append(block);
        }
        hud(Object.values(values.counts).reduce((a,b)=>a+b,0)+" plotted observations",.5);
        work.append(row,button("Check plot",()=>checked(()=>{
          if(level.counts.every(([v,n])=>values.counts[v]===n))finish("Every occurrence has one dot at the correct value.");
          else status.textContent="Compare the height of each stack with the frequency of that observation.";
        })));
        return;
      }else{
        hud("Review the evidence before sending the statement.",.45);
        work.append(e("p","Claim: "+level.proposed+" occurred at least once in this exact sample."));
        for(const [value,caption] of [["true","Supported"],["false","Not supported"]])work.append(button(caption,()=>checked(()=>{
          if(value===level.target)finish("The evidence was interpreted within the observed sample.");
          else status.textContent="Check whether the value appears in the complete list.";
        })));
        return;
      }
      const input=field();
      function apply(){
        if(k==="median"){
          const expected=[...level.values].sort((a,b)=>a-b);
          const actual=values.selected.map(i=>level.values[i]);
          if(expected.join(",")!==actual.join(",")){status.textContent="Order every observation from smallest to largest first.";return;}
        }
        if(k==="range"&&level.extremes.join(",")!==values.selected.map(i=>level.values[i]).sort((a,b)=>a-b).join(",")){
          status.textContent="Select just the minimum and maximum observations.";return;
        }
        if(["mean","share","missing"].includes(k)&&values.loads.length!==level.values.filter(n=>n!==null).length){
          status.textContent="Load each recorded observation first.";return;
        }
        if(k==="outlier"&&level.values[values.removed]!==level.outlier){status.textContent="Select the high outlying observation before recalculating.";return;}
        submit(input.value);
      }
      const actions=e("div","",{className:"integer-controls"});
      actions.append(label("Exact result",input),button("Verify result",()=>checked(apply)));
      input.addEventListener("keydown",ev=>{if(ev.key==="Enter"){ev.preventDefault();checked(apply);}});
      work.append(actions);
    }
    const hints={mean:"Divide the total by the count.",median:"Sort every observation, then locate the central value or pair.",share:"An equal share is the same total distributed over the original count.",range:"Subtract the smallest from the largest.",missing:"Exclude an unreported reading but keep an observed zero.",compare:"Divide each group’s total by its own count before subtracting.",gap:"Subtract the first bar from the second within the specified group.",outlier:"Compare the high extreme with the cluster of other observations.",plot:"Repeated values add height to one stack.",claim:"A claim about this sample can be tested against the complete list."};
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
  hub.querySelector("[data-connect-reset]").addEventListener("click",()=>{
    if(!window.confirm("Reset saved Factorverse progress on this device?"))return;
    cleanup();book={records:{},resume:{},history:[]};save();library();
  });
  window.addEventListener("pagehide",cleanup);
  overview();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(worlds,requested))start(requested,0);
})();
