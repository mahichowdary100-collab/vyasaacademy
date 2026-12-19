(() => {
  "use strict";
  const root = document.querySelector("[data-shift-games]");
  const D = window.ChangesLessons;
  if (!root || !window.ShiftGameData || !D) return;
  const data = window.ShiftGameData;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-shift-stage]");
  const summary = root.querySelector("[data-shift-summary]");
  const notebook = "vyasa:class7:shift-games";
  const titles = {
    states:"State Change Lab", evidence:"Change Detective", candle:"Candle Change Studio",
    rust:"Rust Watch", landscape:"Landscape Change Explorer", bot:"Beat the Changes Bot"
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
    const work = node("div", "", {className:"shift-game-work"});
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

    if(world==="states"){
      const phase=D.phases[index%5];
      const reverse=index>=5, target=reverse?phase[3]:phase[4];
      const states=["solid","liquid","gas"];
      let ran=false;
      prompt.textContent="Run the particle model for "+phase[0].toLowerCase()+". Identify the "+(reverse?"starting":"ending")+" state.";
      function draw(){
        clear();
        for(const [i,state] of [phase[3],ran?phase[4]:null].entries()){
          const x=45+i*337;
          panel(state?"":"Awaiting change","#e5effa",x,72,288,180);
          if(!state)continue;
          for(let k=0;k<24;k++){
            const row=Math.floor(k/6), col=k%6;
            const gap=state==="gas"?34:23;
            const px=x+54+col*gap+(state==="liquid"?(row*7)%13:0);
            const py=state==="gas"?100+row*40+(col*9)%15:state==="liquid"?153+row*22+(col*3)%14:124+row*20;
            ctx.fillStyle="#176986";ctx.beginPath();ctx.arc(px,py,6,0,Math.PI*2);ctx.fill();
          }
          caption(i===0?"Starting arrangement":"Ending arrangement",[x+144,287]);
          if(ran)caption(state,[x+144,318]);
        }
        describe(ran?phase[1]+". Same water particles shown in a different arrangement.":"Particle model ready. Run the change to read both states.");
      }
      work.append(action("Run state change",()=>{ran=true;draw();feedback(phase[1]+". "+phase[2]);}));
      choices(states,choice=>{
        if(!ran){feedback("Run the state change first.");return;}
        if(choice===target)complete(phase[2]+" The substance remains water.");
        else feedback("Read the starting and ending particle arrangements.");
      });
      draw();
    }else if(world==="evidence"){
      const gas=index>=5;
      const observation=(gas?D.gas:D.evidence)[index%5];
      let ran=false;
      prompt.textContent=observation[0]+". Read the virtual evidence and decide whether "+(gas?"carbon dioxide was produced in this test.":"the evidence shows a new substance.");
      function draw(){
        const result=ran?observation[1]:"Awaiting observation";
        clear();panel(result,ran?"#83d6d2":"#d7e6f6",48,111,624,113);
        describe(result+".");
      }
      work.append(action("Reveal observation",()=>{ran=true;draw();feedback(observation[1]);}));
      const yes=gas?"Carbon dioxide supported":"New substance supported";
      const no=gas?"Carbon dioxide not shown":"No new substance shown";
      choices([yes,no],option=>{
        if(!ran){feedback("Read the recorded evidence first.");return;}
        if((option===yes)===observation[3])complete(observation[2]);
        else feedback("Use the identity of a product or the controlled result.");
      });
      draw();
    }else if(world==="candle"){
      const cases=[
        ["Solid wax melts at the edge","Physical change","The wax remains wax.","pool"],
        ["Liquid wax cools and sets","Physical change","The wax returns to the solid state.","solid"],
        ["Warm wax vaporises near the wick","Physical change","Vaporisation changes state.","vapour"],
        ["Wax vapour reacts with oxygen","Chemical change","Combustion forms new substances.","flame"],
        ["Water vapour from the flame condenses on a cool surface","Physical change","Condensation changes the state of water.","droplets"],
        ["The complete burning-candle process","Both kinds of change","Wax melts and vaporises physically, and combustion is chemical.","flame"],
        ["Liquid wax moves up the wick","Physical change","Movement changes position while the wax keeps its identity.","wick"],
        ["Wax combustion produces carbon dioxide","Chemical change","Carbon dioxide is a new substance in the reaction.","flame"],
        ["Melting wax followed by cooling the melted wax","Physical change","Both transitions only change the state of wax.","pool"],
        ["Wax melts, and later its vapour combusts","Both kinds of change","The state change and reaction are separate processes.","flame"]
      ];
      const [name,answer,why,stageName]=cases[index];
      let shown=false;
      prompt.textContent="Inspect this stage in the recorded candle model and classify the named process.";
      function draw(){
        clear();
        panel("Virtual candle model","#d7e6f8",76,54,568,57);
        panel("Solid wax","#f2d9a7",298,214,124,85);
        line([360,217],[360,154],"#233f5f",8);
        if(shown){
          if(stageName==="pool")panel("", "#edb673",291,208,138,13);
          if(stageName==="flame")panel("Reaction zone","#f6bc70",274,120,172,64);
          if(stageName==="vapour"||stageName==="droplets"){
            for(let i=0;i<5;i++){ctx.fillStyle=stageName==="vapour"?"#7894a8":"#3e93c3";ctx.beginPath();ctx.arc(318+i*22,155+(i%2)*18,8,0,Math.PI*2);ctx.fill();}
          }
          if(stageName==="wick")line([360,200],[360,158],"#c88229",4);
          caption(name,[360,336]);
        }
        describe(shown?name+".":"Virtual diagram. Show the stage to read the observed process.");
      }
      work.append(action("Show recorded stage",()=>{shown=true;draw();feedback(name+".");}));
      choices(D.categories,choice=>{
        if(!shown){feedback("Read the named stage first.");return;}
        if(choice===answer)complete(why);
        else feedback("Decide whether the named process forms a new substance, changes physical form, or does both.");
      });
      draw();
    }else if(world==="rust"){
      const cards=[
        ["Dry air",0,"bare"],["Oxygen-reduced water",1,"bare"],["Moist air",2,"bare"],
        ["Moist air",2,"intact"],["Oxygen-reduced water",1,"scratched"],["Moist air",2,"scratched"],
        ["Dry air",0,"scratched"],["Moist air",2,"oiled"],["Water exposed to air",2,"bare"],
        ["Water exposed to air",2,"intact"]
      ];
      const [environment,code,cover]=cards[index], condition=D.conditions[code];
      let stage=0;
      const develops=Boolean(condition[2])&&(cover==="bare"||cover==="scratched");
      prompt.textContent="Track the iron sample under the assigned conditions. Advance the two observation stages, then read and classify the result.";
      function draw(){
        const visible=stage===2&&develops;
        clear();
        panel(environment+" · "+cover+" surface","#d6eaf3",58,74,604,64);
        panel(visible?"Rust visible":"No rust visible",visible?"#e7aa89":"#c9d3dc",122,169,476,83);
        caption("Observation "+stage+" of 2",[360,307]);
        describe(environment+", "+cover+". "+(visible?"Rust visible.":"No rust visible.")+" Observation "+stage+" of 2.");
      }
      work.append(action("Advance observation",()=>{stage=Math.min(2,stage+1);draw();feedback("Observation stage "+stage+".");}));
      choices(["Rust observed","No rust observed"],choice=>{
        if(stage<2){feedback("Advance to the last observation first.");return;}
        if((choice==="Rust observed")===develops)complete(condition[1]+". "+(develops?"The exposed iron can rust.":"At least one needed condition is limited at the iron surface in the model."));
        else feedback("Look for both oxygen and moisture reaching exposed iron.");
      });
      draw();
    }else if(world==="landscape"){
      const cards=[
        ["Rock breaks into pieces in the same place","Weathering"],["Water carries sand down a slope","Erosion"],
        ["A shallow stream leaves its load on a bank","Deposition"],["Root growth widens a crack in a rock","Weathering"],
        ["Wind transports loose particles from a dry field","Erosion"],["Sand settles where a stream slows","Deposition"],
        ["A surface mineral changes composition in place","Weathering"],["Fallen fragments slide away down a slope","Erosion"],
        ["A river leaves fine material on a floodplain as flow slows","Deposition"],["Fragments remain at the rock face after it cracks","Weathering"]
      ];
      const [observation,answer]=cards[index], detail=D.world.find(row=>row[0]===answer);
      let shown=false;
      prompt.textContent="Read the virtual landscape observation and decide which process is shown.";
      function draw(){
        clear();line([90,89],[555,252],"#6e937d",7);line([555,252],[663,252],"#6e937d",7);
        const place=!shown?143:answer==="Weathering"?155:answer==="Erosion"?405:573;
        for(let i=0;i<8;i++){
          ctx.fillStyle=i%2===0?"#a8754c":"#d1a773";ctx.beginPath();ctx.arc(place+(i%4)*13,94+(place-143)*.34+Math.floor(i/4)*13,5,0,Math.PI*2);ctx.fill();
        }
        caption(shown?observation:"Awaiting observation",[360,319]);
        describe(shown?observation+".":"Read the observation to see where the material ends.");
      }
      work.append(action("Observe landscape",()=>{shown=true;draw();feedback(observation+".");}));
      choices(["Weathering","Erosion","Deposition"],choice=>{
        if(!shown){feedback("Read the observation first.");return;}
        if(choice===answer)complete(detail[1]+" "+detail[2]);
        else feedback("Ask whether the material broke down, was transported, or settled.");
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
      describe("Physical and chemical change reasoning mission. Options are listed below.");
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
  root.querySelector("[data-shift-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
