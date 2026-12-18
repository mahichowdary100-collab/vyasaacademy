(() => {
  "use strict";
  const hub=document.querySelector("[data-beyond-games]");
  if(!hub)return;
  const M=window.VyasaBeyond,{worlds,mission}=window.VyasaBeyondMissions;
  const gallery=hub.querySelector("[data-world-gallery]"),stage=hub.querySelector("[data-beyond-stage]");
  const base=hub.dataset.beyondGames;
  const key="vyasa:class7:decimal-games";
  const badges=["Place Value Explorer","Metric Navigator","Product Builder","Division Runner","Remainder Researcher","Cycle Solver","Unit Rate Analyst","Calendar Keeper","Precision Master","Grand Decimal Champion"];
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
    hub.querySelector("[data-beyond-summary]").textContent=count+"/60 missions · "+(count*100)+" XP · "+(count*15)+" research coins"+(count?" · "+badges[Math.min(9,Math.floor((count-1)/6))]:"");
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
    const hero=e("img","",{src:base+"beyond-"+id+"-hero.webp",alt:"",width:2560,height:1440,className:"integer-game-hero",decoding:"async"});
    const record=e("p");record.setAttribute("data-renderer","");
    stage.replaceChildren(options,title,hero,e("h3",(index+1)+". "+level.title),e("p",level.task),model,record,readout,clock,status,hint,controls,work,post);
    gallery.hidden=true;stage.hidden=false;
    render=window.VyasaFactorWorld(model,world.model,hero.src,quality?"canvas":"3d");
    const savedTime=book.records[id+"-"+index];
    record.textContent=render.type+(savedTime?" · Best "+savedTime+" s":"");
    title.focus();
    let values={...{entry:"",selected:[],step:0,leaps:"",loads:[]},...(snapshot.state||{})};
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
          values={entry:"",selected:[],step:0,leaps:"",loads:[]};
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
    function exact(input){
      if(level.ratio){
        const trial=M.rationalText(input);
        return trial.n===level.ratio.n&&trial.d===level.ratio.d;
      }
      return M.equivalent(input,level.target);
    }
    function submit(input){
      values.entry=input;persist();
      if(exact(input))finish("Exact value verified.");
      else status.textContent="This setting does not match the required value. Check your operation and place values.";
    }
    function makeInput(name,val,key){
      const field=e("input","",{type:"text",inputMode:"text",autocomplete:"off",maxLength:64,value:val});
      field.dataset[key]="true";
      field.addEventListener("input",()=>{values[key]=field.value;persist();});
      return label(name,field);
    }
    function draw(){
      work.replaceChildren();
      const kind=level.kind;
      if(kind==="digits"){
        const value=values.selected.length?[...values.selected.slice(0,1),".",...values.selected.slice(1)].join(""):"";
        hud("Assembled code "+(value||"empty"),values.selected.length/3*.9);
        const row=e("div","",{className:"integer-controls"});
        for(const [i,digit] of level.digits.entries()){
          const tile=button(digit,()=>checked(()=>{
            values.selected.push(digit);persist();draw();
            work.querySelector("button:not(:disabled)")?.focus();
          }));
          tile.disabled=values.selected.includes(digit);tile.dataset.digit=digit;
          row.append(tile);
        }
        row.append(button("Undo digit",()=>checked(()=>{values.selected.pop();persist();draw();})));
        row.append(button("Open decimal lock",()=>checked(()=>{
          if(values.selected.length!==3){status.textContent="Place all three tiles before checking.";return;}
          if(exact(value))finish("The three digits fit the lock in the required order.");
          else status.textContent="Rearrange the tile positions, then check the place values.";
        })));
        work.append(row);return;
      }
      if(kind==="cycle"){
        work.append(e("p","Dividend 1 · divisor "+level.divisor));
        const trace=M.expansion(M.fraction(1n,BigInt(level.divisor)),42);
        const show=e("ol");
        trace.rows.slice(0,values.step).forEach(row=>show.append(e("li","Bring down "+row.brought+", quotient digit "+row.digit+", remainder "+row.rest+".")));
        work.append(show,button("Generate next remainder",()=>checked(()=>{
          values.step=Math.min(values.step+1,trace.rows.length);persist();draw();
        })));
        hud(values.step+" decimal steps generated",Math.min(.9,values.step/trace.rows.length));
      }else if(kind==="leap"){
        work.append(e("p","Gregorian years 1 to "+level.years));
        work.append(e("p","Count multiples of 4, subtract multiples of 100, then restore multiples of 400."));
        const fields=e("div","",{className:"integer-controls"});
        fields.append(makeInput("Leap years",values.leaps,"leaps"),makeInput("Calendar days",values.entry,"entry"),
          button("Set calendar clock",()=>checked(()=>{
            values.leaps=fields.querySelector("[data-leaps]").value;
            if(!M.equivalent(values.leaps,String(level.leaps))){status.textContent="Recheck the Gregorian leap-year count.";return;}
            submit(fields.querySelector("[data-entry]").value);
          })));
        hud("Set both counters to align the calendar clock.",0.25);work.append(fields);return;
      }else{
        const op={multiply:" × ",divide:" ÷ ",add:" + ",change:" − ",scale:level.places>0?" × ":" ÷ "}[kind];
        const display=level.a+op+(kind==="scale"?10**Math.abs(level.places):level.b);
        work.append(e("p",display));
        if(kind==="add"){
          const loadout=e("div","",{className:"integer-controls"});
          for(const [i,amount] of [level.a,level.b].entries()){
            const add=button("Load "+amount,()=>checked(()=>{values.loads.push(i);persist();draw();}));
            add.disabled=values.loads.includes(i);loadout.append(add);
          }
          work.append(loadout);
          hud(values.loads.length+" of 2 batches loaded",values.loads.length/2*.8);
        }else hud("Enter the exact setting for this station.",.22);
      }
      const row=e("div","",{className:"integer-controls"});
      const entry=makeInput(kind==="cycle"?"Repeating notation":"Exact command",values.entry,"entry");
      function apply(){
        if(kind==="cycle"&&values.step<1){status.textContent="Generate at least one remainder to inspect the pattern.";return;}
        if(kind==="add"&&values.loads.length!==2){status.textContent="Load both batches before entering the total.";return;}
        submit(entry.querySelector("input").value);
      }
      entry.querySelector("input").addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();checked(apply);}});
      row.append(entry,button("Apply exact value",()=>checked(apply)));work.append(row);
    }
    const hints={multiply:"Multiply the integer digits, then add the decimal-place counts.",divide:"Scale both operands to make the divisor whole, then regroup.",add:"Align the decimal points and combine the like places.",change:"Subtract the exact charge from the payment.",scale:"Move digits to the higher or lower place values as requested.",digits:"The remaining digit after selecting tenths and hundredths is the whole part.",leap:"Count leap years first. Every year begins with 365 days in the tally.",cycle:"When the same remainder returns, the digits that follow repeat."};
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
  hub.querySelector("[data-beyond-reset]").addEventListener("click",()=>{
    if(!window.confirm("Reset saved Factorverse progress on this device?"))return;
    cleanup();book={records:{},resume:{},history:[]};save();library();
  });
  window.addEventListener("pagehide",cleanup);
  overview();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(worlds,requested))start(requested,0);
})();
