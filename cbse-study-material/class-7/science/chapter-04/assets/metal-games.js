(() => {
  "use strict";
  const root = document.querySelector("[data-metal-games]");
  const D = window.MaterialsLessons;
  if (!root || !window.MetalGameData || !D) return;
  const data = window.MetalGameData;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-metal-stage]");
  const summary = root.querySelector("[data-metal-summary]");
  const notebook = "vyasa:class7:metal-games";
  const titles = {
    detective:"Materials Detective", forge:"Forge and Draw", sound:"Sound of Materials",
    rust:"Rust Resistance Lab", oxide:"Oxide Indicator Studio", bot:"Beat the Materials Bot"
  };
  let records = {};
  try { records = JSON.parse(localStorage.getItem(notebook)) || {}; } catch {}
  let clock;
  const node = (tag, text = "", props = {}) => Object.assign(document.createElement(tag), {textContent: text, ...props});
  function action(label, activate) {
    const button = node("button", label, {type:"button"});
    button.addEventListener("click", activate);
    return button;
  }
  function update() {
    const count = Object.keys(records).length;
    summary.textContent = count + " / 60 missions complete";
    for (const card of gallery.querySelectorAll("[data-world]")) {
      const count = Object.keys(records).filter(id => id.startsWith(card.dataset.world + "-")).length;
      card.querySelector("[data-world-progress]").textContent = count + " / 10 missions";
    }
  }
  function library() {
    clearInterval(clock);
    stage.hidden = true;
    stage.replaceChildren();
    gallery.hidden = false;
    update();
  }
  function play(world, index = 0) {
    clearInterval(clock);
    stage.replaceChildren();
    stage.hidden = false;
    gallery.hidden = true;
    const id = world + "-" + index;
    const header = node("h2", titles[world] + " · Mission " + (index + 1));
    const chooser = node("select");
    for (let i=0; i<10; i++) chooser.add(new Option("Mission " + (i+1), i, false, i===index));
    chooser.addEventListener("change", () => play(world, Number(chooser.value)));
    const label = node("label", "Select mission ");
    label.append(chooser);
    const canvas = node("canvas", "", {width:720,height:360});
    canvas.setAttribute("role","img");
    const ctx = canvas.getContext("2d");
    const prompt = node("p");
    const work = node("div", "", {className:"metal-game-work"});
    const status = node("p", records[id] ? "Mission previously completed. Replay any time." : "");
    status.setAttribute("role","status");
    const next = action(index===9 ? "Return to games" : "Next mission", () => index===9 ? library() : play(world,index+1));
    next.disabled = !records[id];
    const retry = action("Restart mission", () => play(world,index));
    const setup = node("div", "", {className:"integer-controls"});
    setup.append(action("All games",library),label,retry,next);
    stage.append(header,setup,prompt,canvas,work,status);
    function complete(message) {
      status.textContent = message;
      clearInterval(clock);
      records[id] = true;
      try { localStorage.setItem(notebook,JSON.stringify(records)); } catch {}
      next.disabled = false;
      update();
    }
    function describe(text) {
      canvas.setAttribute("aria-label",text);
    }
    function clear() {
      ctx.fillStyle = "#eff5fc";
      ctx.fillRect(0,0,720,360);
    }
    function line(a,b,color="#23486a",width=3) {
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.stroke();
    }
    function caption(text,point) {
      ctx.fillStyle="#233f5f";
      ctx.font="600 20px system-ui";
      ctx.textAlign="center";
      ctx.fillText(text,...point,690);
    }
    function choices(values, check) {
      const row=node("div","",{className:"integer-controls"});
      for (const value of values) row.append(action(String(value),()=>check(value)));
      work.append(row);
    }
    function panel(text,colour,x,y,w,h){
      ctx.fillStyle=colour;ctx.fillRect(x,y,w,h);
      ctx.strokeStyle="#395878";ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
      caption(text,[x+w/2,y+h/2+7]);
    }
    function feedback(copy){status.textContent=copy;}

    if(world==="detective"){
      const sampleIds=["iron","copper","aluminium","sulfur","graphite","wood","plastic","zinc","brass","rubber"];
      const sample=D.samples[sampleIds[index]];
      const category=sample[1].startsWith("Non-metal")?"Non-metal element":sample[1].startsWith("Metal")?"Metal or alloy":"Other material";
      const records=new Set();
      prompt.textContent="Classify mystery sample "+String.fromCharCode(65+index)+". Inspect its identity and use the working virtual tester before choosing.";
      function draw(){
        clear();
        panel("Surface",sample[2],54,60,280,70);
        panel(records.has("surface")?sample[0]:"Identity pending","#d9e7f2",380,60,280,70);
        const test=records.has("tester")?(sample[9]?"Tester lights":"Tester stays dark"):"Tester pending";
        panel(test,"#ddebf7",54,210,606,75);
        describe("Sample "+(records.has("surface")?sample[0]:"not identified")+". "+test+".");
      }
      for(const [state,label] of [["surface","Inspect sample card"],["tester","Run checked tester"]]){
        work.append(action(label,()=>{records.add(state);draw();feedback(state==="surface"?sample[0]+". "+sample[3]+".":(sample[9]?"The checked tester lights.":"The checked tester stays dark."));}));
      }
      choices(["Metal or alloy","Non-metal element","Other material"],answer=>{
        if(records.size<2){feedback("Collect both observations first.");return;}
        if(answer===category)complete(sample[0]+" fits this group. A tester response alone does not identify an element.");
        else feedback("Use the identity and then decide where it belongs in the material groups.");
      });
      draw();
    }else if(world==="forge"){
      const cases=[
        ["aluminium","Sheet",true],["copper","Wire",true],["sulfur","Sheet",false],["gold","Wire",true],
        ["graphite","Wire",false],["silver","Sheet",true],["iron","Wire",true],["wood","Sheet",false],
        ["copper","Sheet",true],["aluminium","Wire",true]
      ];
      const [sampleId,shape,suitable]=cases[index];
      const sample=D.samples[sampleId];
      let recorded=false;
      prompt.textContent="Can "+sample[0].toLowerCase()+" form a "+shape.toLowerCase()+" in this virtual workshop? Apply the matching forming operation before judging.";
      function draw(){
        const copy=!recorded?"Before shaping":suitable?(shape==="Sheet"?"Intact thin sheet":"Intact drawn wire"):"No intact metal-like shape";
        clear();
        const w=recorded&&suitable?400:200, h=recorded&&suitable?(shape==="Sheet"?46:18):96;
        panel(copy,recorded&&!suitable?"#eecbbb":sample[2],(720-w)/2,140,w,h);
        describe(sample[0]+". "+copy+".");
      }
      choices(["Compress to form a sheet","Draw to form a wire"],operation=>{
        const intended=shape==="Sheet"?"Compress to form a sheet":"Draw to form a wire";
        if(operation!==intended){feedback("Choose the operation that makes the requested shape.");return;}
        recorded=true; draw();
        feedback(suitable?"The model forms an intact "+shape.toLowerCase()+".":"The requested metal-like shape does not form.");
      });
      choices(["Suitable for this shape","Unsuitable in this model"],answer=>{
        if(!recorded){feedback("Run the forming comparison first.");return;}
        if((answer==="Suitable for this shape")===suitable)complete(suitable?(shape==="Sheet"?"Malleability explains sheet forming.":"Ductility explains wire drawing."):"The tested sample does not show the required behaviour.");
        else feedback("Compare the outcome with the requested shape.");
      });
      draw();
    }else if(world==="sound"){
      const cases=[
        ["Brass bell",1],["Wood block",0],["Loosely supported metal spoon",1],["Wrapped bell",0],
        ["Coin on a hard surface",1],["Dry rubber block",0],["Supported tuning fork",1],["Wooden spoon",0],
        ["Suspended steel plate",1],["Heavily damped metal plate",0]
      ];
      const [sample,rings]=cases[index];
      let tested=false;
      prompt.textContent="Run the virtual tap on "+sample.toLowerCase()+". Read the vibration trace and classify its response.";
      function draw(){
        clear();caption(sample,[360,65]);
        line([83,177],[636,177],"#7c92aa",2);
        if(tested){
          for(let x=85;x<635;x++){
            const wave=n=>Math.sin((n-85)*.08)*75*Math.exp(-(n-85)/(rings?360:43));
            line([x,177+wave(x)],[x+1,177+wave(x+1)],"#087683",2);
          }
        }
        const desc=!tested?"Awaiting virtual tap":rings?"Vibration remains visible across the trace":"Vibration fades early in the trace";
        caption(desc,[360,307]);describe(sample+". "+desc+". Illustrative trace.");
      }
      work.append(action("Tap virtual sample",()=>{tested=true;draw();feedback("Compare how long the vibration lasts.");}));
      choices(["Sustained ring","Brief or damped response"],answer=>{
        if(!tested){feedback("Run the virtual tap first.");return;}
        if((answer==="Sustained ring")===Boolean(rings))complete("The vibration trace supports that description. Support and shape also affect the sound.");
        else feedback("Check whether vibration persists or dies away quickly.");
      });
      draw();
    }else if(world==="rust"){
      const cases=[["dry","bare"],["low","bare"],["moist","bare"],["moist","paint"],
        ["humid","scratched"],["moist","oil"],["moist","zinc"],["humid","bare"],["salt","scratched"],["salt","bare"]];
      const [weather,finish]=cases[index];
      const condition=D.conditions[weather], protection=D.protections[finish];
      let elapsed=0;
      prompt.textContent="Observe "+protection[0].toLowerCase()+" in the assigned virtual environment. Advance both stages, then classify the visible rust.";
      function draw(){
        const visible=condition[2]*protection[1]*elapsed>=.25;
        clear();
        panel(condition[0],"#d4eaf2",40,60,640,55);
        panel(protection[0],visible?"#e6ab8b":"#c9d2de",80,135,560,120);
        caption("Observation stage "+elapsed+" of 2",[360,303]);
        describe(condition[0]+". "+protection[0]+". "+(visible?"Brown rust visible":"No marked rust in this model")+".");
        return visible;
      }
      work.append(action("Advance observation",()=>{elapsed=Math.min(2,elapsed+1);feedback(draw()?"Brown rust appears in the model.":"No marked rust so far.");}));
      choices(["Rust observed","No marked rust observed"],answer=>{
        if(elapsed<2){feedback("Advance both observation stages first.");return;}
        if((answer==="Rust observed")===draw())complete(condition[1]+". "+protection[2]+" This is a qualitative model.");
        else feedback("Read the final appearance alongside the environment and finish.");
      });
      draw();
    }else if(world==="oxide"){
      const cases=[
        ["magnesium","Both pieces"],["sulfur","Both pieces"],["control","Unknown result"],["solid","Unknown result"],
        ["magnesium","Red piece"],["sulfur","Blue piece"],["control","Both pieces"],["solid","Both pieces"],
        ["magnesium","Using the control"],["sulfur","Using the control"]
      ];
      const [id,mode]=cases[index];
      const sample=D.oxide[id], reference=D.oxide.control;
      const values={};
      const expected={magnesium:"Basic response",sulfur:"Acidic response",control:"No colour change",solid:"No colour change"}[id];
      prompt.textContent="Read both virtual litmus observations for reference "+(index+1)+". "+(mode==="Using the control"?"Compare the water reference as well.":"Decide what the recorded colours support.");
      const colours={Red:"#e6a6ac",Blue:"#a4c8ef"};
      function draw(){
        clear();caption("Recorded indicator colours",[360,70]);
        panel(values.red||"Test red strip",colours[values.red]||"#d2e1ed",55,130,286,85);
        panel(values.blue||"Test blue strip",colours[values.blue]||"#d2e1ed",380,130,286,85);
        caption(values.control?"Water reference: "+reference[2]+" / "+reference[3]:"Virtual observations",[360,280]);
        describe("Red strip: "+(values.red||"pending")+". Blue strip: "+(values.blue||"pending")+".");
      }
      work.append(action("Test red strip",()=>{values.red=sample[2];draw();feedback("The red strip reads "+values.red.toLowerCase()+".");}),
        action("Test blue strip",()=>{values.blue=sample[3];draw();feedback("The blue strip reads "+values.blue.toLowerCase()+".");}));
      if(mode==="Using the control")work.append(action("Compare water reference",()=>{values.control=true;draw();feedback("Neither strip changes in the water reference.");}));
      choices(["Basic response","Acidic response","No colour change"],answer=>{
        if(!values.red||!values.blue||(mode==="Using the control"&&!values.control)){feedback("Collect the required observations first.");return;}
        if(answer===expected)complete(sample[0]+". "+sample[4]);
        else feedback("Compare both colours with their starting colours.");
      });
      draw();

    }else{
      const item=data.questions[index];
      prompt.textContent=item.prompt;
      const timerLabel=node("label","Use a 30-second clock ");
      const timer=node("input","",{type:"checkbox"});
      const clockDisplay=node("p","Timer off");
      let deadline=0;
      timerLabel.append(timer);work.append(timerLabel,clockDisplay);
      timer.addEventListener("change",()=>{
        clearInterval(clock);
        if(!timer.checked){deadline=0;clockDisplay.textContent="Timer off";return;}
        deadline=Date.now()+30000;
        clockDisplay.textContent="30 seconds";
        clock=setInterval(()=>{
          const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
          clockDisplay.textContent=left+" seconds";
          if(!left)clearInterval(clock);
        },200);
      });
      clear();panel("Think like a scientist","#c7e6f9",93,113,534,100);
      describe("Materials science reasoning mission. Options are listed below.");
      choices(item.options,value=>{
        if(deadline&&Date.now()>deadline){feedback("Time is up. Restart the mission or turn off the clock.");return;}
        if(value===item.result)complete("Correct. The bot explains: "+item.answer);
        else feedback("Read the conditions and use the evidence before choosing.");
      });
    }
    header.tabIndex=-1;
    header.focus();
  }
  for (const card of gallery.querySelectorAll("[data-world]"))
    card.querySelector("button").addEventListener("click",()=>play(card.dataset.world));
  root.querySelector("[data-metal-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
