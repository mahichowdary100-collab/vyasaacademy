(() => {
  "use strict";
  const root = document.querySelector("[data-therm-games]");
  const D = window.HeatLessons;
  if (!root || !window.ThermGameData || !D) return;
  const data = window.ThermGameData;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-therm-stage]");
  const summary = root.querySelector("[data-therm-summary]");
  const notebook = "vyasa:class7:therm-games";
  const titles = {
    conduction:"Conduction Strip Lab", convection:"Convection Current Lab", breeze:"Coastal Wind Explorer",
    radiation:"Radiant Energy Studio", cycle:"Water Cycle Quest", bot:"Beat the Heat Transfer Bot"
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
    const work = node("div", "", {className:"therm-game-work"});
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

    function arrow(a,b,colour="#176e85"){
      line(a,b,colour,5);
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const head=[b[0]-14*Math.cos(angle),b[1]-14*Math.sin(angle)];
      line(b,[head[0]+7*Math.sin(angle),head[1]-7*Math.cos(angle)],colour,4);
      line(b,[head[0]-7*Math.sin(angle),head[1]+7*Math.cos(angle)],colour,4);
    }
    if(world==="conduction"){
      const marks=[168,288,408,528];
      const source=[122,226,591,466,339,110,585,385,257,350][index];
      const material=D.materials[index%3];
      const labels=["I","II","III","IV"], increments=marks.map(x=>Math.abs(x-source)/material[1]);
      let ran=false;
      prompt.textContent="Compare wax markers along the same "+material[0].toLowerCase()+" strip. Apply the virtual warming source and choose the marker closest to it.";
      function draw(){
        clear();panel("Stationary "+material[0].toLowerCase()+" strip","#d5e2eb",107,161,508,42);
        for(const [i,x] of marks.entries()){
          line([x,201],[x,228],ran&&increments[i]===Math.min(...increments)?"#d16b31":"#315772",5);
          caption(labels[i],[x,258]);
        }
        if(ran){
          panel("","#f1b377",source-21,92,42,36);
          arrow([source,130],[source,158],"#a94b1b");
        }
        caption(ran?"Virtual warming source shown":"Warming source off",[360,302]);
        describe(ran?"Source at model position "+source+". "+labels.map((label,i)=>label+" position "+marks[i]).join(". ")+".":"Virtual strip with warming source off.");
      }
      work.append(action("Show heat transfer",()=>{ran=true;draw();feedback("Compare the distances between the source and the four markers.");}));
      choices(labels,choice=>{
        if(!ran){feedback("Show the virtual source first.");return;}
        if(choice===labels[increments.indexOf(Math.min(...increments))])complete("Marker "+choice+" is closest. In this matched strip model it warms first by conduction.");
        else feedback("Trace the shortest distance along the strip from the source.");
      });
      draw();
    }else if(world==="convection"){
      const cases=[
        [0,"Warm fluid rises"],[1,"Warm layer stays near the top"],[2,"No buoyant loop"],
        [0,"Cooler fluid moves down"],[1,"Weak bulk circulation"],[0,"Warm fluid rises"],
        [2,"No buoyant loop"],[1,"Warm layer stays near the top"],[0,"Cooler fluid moves down"],[1,"Weak bulk circulation"]
      ];
      const [variant,expected]=cases[index];
      const scene=D.scenes.liquid[3][variant];
      const choicesByType=["Warm fluid rises","Cooler fluid moves down","Warm layer stays near the top","Weak bulk circulation","No buoyant loop"];
      const possible=choicesByType.filter(x=>x!==expected&&(variant!==0||x!==(expected==="Warm fluid rises"?"Cooler fluid moves down":"Warm fluid rises"))&&(variant!==1||x!==(expected==="Weak bulk circulation"?"Warm layer stays near the top":"Weak bulk circulation")));
      possible.splice(index%3,0,expected);
      let ran=false;
      prompt.textContent=scene[0]+". "+(expected==="Cooler fluid moves down"?"Observe the cooler region at the sides.":expected==="Warm fluid rises"?"Observe the warmed region.":expected==="Weak bulk circulation"?"Describe how much the liquid circulates.":"Observe the liquid in the vessel.");
      function draw(){
        clear();
        panel("","#acdcea",166,83,388,189);
        if(ran&&variant===0){
          arrow([360,234],[360,103],"#af4924");arrow([365,106],[490,106],"#af4924");
          arrow([487,108],[487,224]);arrow([484,226],[374,226]);
        }
        if(ran&&variant===1){panel("Warm upper layer","#edb181",173,88,374,48);}
        const note=!ran?"Awaiting observation":scene[1];
        caption(note,[360,309]);describe(scene[0]+". "+note+". "+(ran?scene[2]:""));
      }
      work.append(action("Run water model",()=>{ran=true;draw();feedback(scene[1]+". "+scene[2]);}));
      choices(possible,choice=>{
        if(!ran){feedback("Run the water model first.");return;}
        if(choice===expected)complete(scene[2]);
        else feedback("Follow the position of the warmed liquid and any return flow.");
      });
      draw();
    }else if(world==="breeze"){
      const [name,flow,explanation,day]=D.coast[index%2];
      const question=Math.floor(index/2)%2?"warm":"flow";
      const expected=question==="warm"?(day?"Land":"Sea"):flow;
      let ran=false;
      prompt.textContent=(day?"Daytime":"Night-time")+" coastal model. "+(question==="warm"?"Identify the relatively warmer surface.":"Identify the near-surface wind direction.");
      function draw(){
        clear();
        panel("Sea","#b5dcea",48,190,307,83);panel("Land","#e9c58e",365,190,307,83);
        if(ran){
          arrow(day?[163,156]:[560,156],day?[560,156]:[163,156]);
          arrow(day?[560,142]:[163,142],day?[560,80]:[163,80],"#ad5124");
        }
        caption(ran?name:"Awaiting coastal observation",[360,313]);
        describe(ran?name+". "+flow+" near the surface. "+explanation:"Coastal model. Run to reveal wind direction.");
      }
      work.append(action("Observe the coastline",()=>{ran=true;draw();feedback(explanation);}));
      choices(question==="warm"?["Land","Sea"]:["Sea to land","Land to sea"],choice=>{
        if(!ran){feedback("Observe the coastline first.");return;}
        if(choice===expected)complete(explanation);
        else feedback("Compare which surface is warmer and where the air rises.");
      });
      draw();
    }else if(world==="radiation"){
      const records=[
        ["Sunlight crosses space","A vacuum still transmits radiant energy.","Radiation"],
        ["Matched tiles in equal light","The dark matt tile absorbs more in this model.","Dark matt tile"],
        ["A surface receives direct sunlight and then shade","Shade blocks some direct solar input.","Shade"],
        ["A reflective screen faces the source","The reflective screen redirects a greater share of the incoming energy.","Reflection"],
        ["A model room has a warm radiant panel","Energy reaches a second surface by waves.","Radiation"],
        ["A dark and light model panel face the same source","The light surface reflects more in this comparison.","Light surface"],
        ["Warm Earth emits infrared energy toward space","The energy can pass through a vacuum.","Radiation"],
        ["An uncovered model window faces bright sunlight","Its matched shaded window receives less direct solar radiation.","Shade"],
        ["A shiny flask lining is compared with a dull one","The shiny surface reduces radiative exchange in this model.","Reflection"],
        ["A solar collector has a dark absorbing surface","The dark matt surface receives and absorbs sunlight in the model.","Dark matt tile"]
      ];
      const [name,result,answer]=records[index];
      const options=["Radiation","Dark matt tile","Shade","Reflection","Light surface"].filter(x=>x!==answer).slice(0,3);
      options.splice(index%4,0,answer);
      let shown=false;
      prompt.textContent=name+". Reveal the model observation and identify the matching surface, process or condition.";
      function draw(){
        clear();panel("Incoming energy","#f9d79d",78,90,564,75);
        if(shown)arrow([360,169],[360,205],"#a8501e");
        panel(shown?answer:"Result hidden",shown?"#bbdfec":"#d9e6f2",144,213,432,70);
        describe(shown?result:"Radiation model awaiting observation.");
      }
      work.append(action("Show radiative comparison",()=>{shown=true;draw();feedback(result);}));
      choices(options,choice=>{
        if(!shown){feedback("Show the comparison first.");return;}
        if(choice===answer)complete(result);
        else feedback("Read what happens to the incoming or outgoing radiant energy.");
      });
      draw();
    }else if(world==="cycle"){
      const cards=[
        ["Sun warms the surface of a pond and water enters the air",0],
        ["A leaf releases water vapour",1],["Water vapour cools into visible cloud droplets",2],
        ["Rain falls from clouds",3],["Water moves over land and enters a river",4],
        ["Rainwater passes into connected soil spaces",5],["Liquid water leaves a puddle as vapour",0],
        ["Moist air cools and liquid droplets form",2],["Water returns from a cloud as snow",3],
        ["Some infiltrated water reaches a saturated layer",5]
      ];
      const [observation,stageIndex]=cards[index], step=D.water[stageIndex];
      const choicesForStage=D.water.map(x=>x[0]).filter(x=>x!==step[0]).slice(index%3,index%3+3);
      choicesForStage.splice(index%4,0,step[0]);
      let shown=false;
      prompt.textContent="Observe where the model water moves or changes state. Match what you observe to the water-cycle process.";
      function draw(){
        clear();
        panel("Atmosphere","#cde8f6",49,68,622,77);
        panel("Surface water and land","#d7e9c4",49,150,622,81);
        panel("Pores and rock layers","#d8c5b1",49,236,622,69);
        if(shown){
          const routes=[[[170,207],[170,112]],[[235,209],[235,112]],[[330,118],[425,118]],[[505,118],[505,198]],[[192,193],[523,193]],[[557,201],[557,272]]];
          arrow(...routes[stageIndex],"#194e74");
        }
        describe(shown?observation+".":"Water-cycle diagram with atmosphere, surface and ground layers.");
      }
      work.append(action("Show the water movement",()=>{shown=true;draw();feedback(observation+".");}));
      choices(choicesForStage,choice=>{
        if(!shown){feedback("Observe the water movement first.");return;}
        if(choice===step[0])complete(step[1]);
        else feedback("Check which layer or state the water started in and where it goes.");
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
      describe("Heat transfer reasoning mission. Options are listed below.");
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
  root.querySelector("[data-therm-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
