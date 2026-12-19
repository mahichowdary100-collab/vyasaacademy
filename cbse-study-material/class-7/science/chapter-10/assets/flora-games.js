(() => {
  "use strict";
  const root = document.querySelector("[data-flora-games]");
  if (!root || !window.FloraGameData) return;
  const data = window.FloraGameData;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-flora-stage]");
  const summary = root.querySelector("[data-flora-summary]");
  const notebook = "vyasa:class7:flora-games";
  const titles = {
    photo:"Photosynthesis Conditions Lab", starch:"Starch Evidence Studio", stomata:"Leaf Surface Explorer",
    transport:"Xylem and Phloem Trail", gas:"Day and Night Plant Lab", bot:"Beat the Plant Science Bot"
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
    const work = node("div", "", {className:"flora-game-work"});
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

    if(world==="photo"){
      const cases=[
        [true,true,true,"All inputs available"],[false,true,true,"Dark condition"],[true,false,true,"Carbon dioxide absent"],
        [true,true,false,"Water unavailable"],[false,false,true,"Dark with little carbon dioxide"],
        [false,true,false,"Dark with no water supply"],[true,false,false,"Light but two inputs missing"],
        [true,true,true,"Well-watered leaf in light"],[true,false,true,"Light with no carbon dioxide supply"],
        [false,true,true,"Covered leaf region"]
      ];
      const [light,carbon,water,name]=cases[index];
      const target=[light,carbon,water], current=[false,false,false];
      const labels=["Light","Carbon dioxide","Water"];
      prompt.textContent=name+". Set the three virtual conditions to match the experimental card: "+labels.map((x,i)=>x+" "+(target[i]?"available":"unavailable")).join(", ")+".";
      function draw(){
        clear();
        for(const [i,label] of labels.entries()){
          panel(label+(current[i]?" on":" off"),current[i]?"#c6e7c1":"#e1e9f2",62,67+i*72,596,50);
        }
        const ready=current.every(Boolean);
        caption(ready?"The model leaf can make sugar.":"At least one requirement is missing.",[360,324]);
        describe(labels.map((x,i)=>x+(current[i]?" available":" unavailable")).join(". ")+".");
      }
      for(const [i,label] of labels.entries()){
        const button=action(label+": off",()=>{
          current[i]=!current[i];
          button.textContent=label+(current[i]?": on":": off");
          button.setAttribute("aria-pressed",String(current[i]));
          draw();
        });
        button.setAttribute("aria-pressed","false");work.append(button);
      }
      work.append(action("Check the conditions",()=>{
        if(!target.every((x,i)=>x===current[i])){feedback("Match all three settings on the experimental card.");return;}
        complete(current.every(Boolean)?"Light, carbon dioxide and water are available in this idealised green leaf.":"The missing condition limits sustained photosynthesis in this model.");
      }));
      draw();
    }else if(world==="starch"){
      const cases=[
        ["Green patch kept in light",true],["Patch covered from light",false],["Potato storage tissue",true],
        ["Chlorophyll-poor region",false],["Untreated positive reference",true],["Starch-free water reference",false],
        ["Prepared green area in light",true],["Dark-treated prepared leaf",false],
        ["Leaf area with light and carbon dioxide",true],["Prepared region deprived of carbon dioxide",false]
      ];
      const [name,starch]=cases[index];
      let ran=false;
      prompt.textContent="Read the virtual iodine record for "+name.toLowerCase()+". Decide whether detectable starch is present.";
      function draw(){
        const colour=ran?(starch?"Blue-black":"Yellow-brown"):"Waiting for recorded result";
        clear();panel(name,"#d4ece4",60,70,600,62);
        panel(colour,ran?(starch?"#abb7dc":"#eac58c"):"#dfe9f4",90,153,540,110);
        describe(name+". "+colour+".");
      }
      work.append(action("Read the iodine result",()=>{ran=true;draw();feedback(starch?"The model result is blue-black.":"The model result remains yellow-brown.");}));
      choices(["Starch detected","No detectable starch"],answer=>{
        if(!ran){feedback("Read the virtual result first.");return;}
        if((answer==="Starch detected")===starch)complete(starch?"Blue-black colour supports starch in this sample.":"The unchanged indicator does not show detectable starch in this comparison.");
        else feedback("Compare the observed colour with the virtual indicator reference.");
      });
      draw();
    }else if(world==="stomata"){
      const states=[
        ["Large opening shown","Gas exchange can occur"],["Pore narrows","Water vapour loss may fall"],
        ["Two guard cells appear","Guard cells regulate the pore"],["Pore is labelled on a leaf surface","Stoma"],
        ["Carbon dioxide moves in during photosynthesis","Gas exchange can occur"],["Water vapour escapes through a pore","Transpiration"],
        ["Pore opens wider","Gas exchange can occur"],["Pore closes during a dry model period","Water vapour loss may fall"],
        ["Moist surfaces release vapour to surrounding air","Transpiration"],["Two cells border the tiny gap","Guard cells regulate the pore"]
      ];
      const [name,answer]=states[index];
      const narrow=[1,7].includes(index), options=["Gas exchange can occur","Water vapour loss may fall","Guard cells regulate the pore","Stoma","Transpiration"];
      let shown=false;
      prompt.textContent="View the virtual leaf-surface card and match the observed feature or change.";
      function draw(){
        clear();
        if(shown){
          const offset=narrow?36:62;
          for(const side of [-1,1]){
            ctx.fillStyle="#83b891";ctx.beginPath();ctx.ellipse(360+side*offset,181,37,91,0,0,Math.PI*2);ctx.fill();
          }
        }
        caption(shown?name:"Leaf-surface view hidden",[360,312]);
        describe(shown?name+".":"Read the leaf-surface card to reveal the observation.");
      }
      work.append(action("View leaf surface",()=>{shown=true;draw();feedback(name+".");}));
      choices(options,choice=>{
        if(!shown){feedback("Read the surface card first.");return;}
        if(choice===answer)complete(answer+". This card shows one feature of gas exchange or water loss.");
        else feedback("Distinguish the pore from its guard cells, and gas diffusion from water-vapour loss.");
      });
      draw();
    }else if(world==="transport"){
      const cards=[
        ["Water from roots to leaves","Xylem"],["Sugars from a leaf to a tuber","Phloem"],
        ["Minerals dissolved in water","Xylem"],["Sugars from a green leaf to a developing fruit","Phloem"],
        ["Coloured water marks the stem path","Xylem"],["A tuber sends dissolved sugar to a growing shoot","Phloem"],
        ["Roots supply replacement water","Xylem"],["A mature leaf supports a young leaf","Phloem"],
        ["Water reaches a pale flower","Xylem"],["A leaf supplies carbohydrate to a growing root","Phloem"]
      ];
      const [name,answer]=cards[index];
      let shown=false;
      prompt.textContent="Trace the model movement and identify the tissue transporting the material.";
      function draw(){
        clear();
        panel("Leaf or shoot","#d3e7c5",50,79,285,69);panel("Root or storage organ","#ead5ae",50,220,285,69);
        panel(shown?name:"Pathway hidden","#dbe8f3",351,116,330,126);
        if(shown)line([189,151],[189,216],answer==="Xylem"?"#1e83a1":"#a46b39",9);
        describe(shown?name+".":"Reveal the plant transport record.");
      }
      work.append(action("Trace the transport path",()=>{shown=true;draw();feedback(name+".");}));
      choices(["Xylem","Phloem"],choice=>{
        if(!shown){feedback("Trace the movement first.");return;}
        if(choice===answer)complete(answer==="Xylem"?"Xylem carries water and dissolved minerals.":"Phloem transports sugars between sources and sinks.");
        else feedback("Decide from the transported material, not only the direction.");
      });
      draw();
    }else if(world==="gas"){
      const cards=[
        ["Green leaf in suitable daylight","Both processes","Photosynthesis can occur while cells continue to respire."],
        ["Living leaf in complete darkness","Respiration only","A living leaf can respire even when photosynthesis stops in darkness."],
        ["Germinating seeds in the dark","Respiration only","Stored nutrients support living cells during germination."],
        ["Carbon dioxide entering a lit leaf to make sugar","Photosynthesis","Carbon becomes part of sugar through photosynthesis."],
        ["Carbon dioxide leaves a living root as it uses stored sugar","Respiration","The observed gas is a product of aerobic respiration."],
        ["Green plant in daylight and measured respiration","Both processes","Net observations include the effects of both."],
        ["A green leaf releases oxygen while illuminated","Photosynthesis","The oxygen release described here is the photosynthetic process."],
        ["A root cell uses glucose and oxygen","Respiration","Respiration transfers usable energy inside the cell."],
        ["A living storage tuber in darkness","Respiration only","Live tissue can respire using stored carbohydrate-derived sugars."],
        ["Illuminated green tissue makes sugar and also uses it","Both processes","Light permits photosynthesis while cells continue to respire."]
      ];
      const [name,answer,why]=cards[index];
      let shown=false;
      prompt.textContent="Read the plant gas-exchange record and classify the process described.";
      clear();panel("Plant gas-exchange record","#cce5dd",86,116,548,111);describe("A plant-process record is ready.");
      work.append(action("Read the gas-exchange record",()=>{shown=true;describe(name+".");feedback(name+".");}));
      choices(["Photosynthesis","Respiration","Respiration only","Both processes"].filter(x=>answer==="Respiration only"?x!=="Respiration":x!=="Respiration only"),choice=>{
        if(!shown){feedback("Read the conditions first.");return;}
        if(choice===answer)complete(why);
        else feedback("Check the light condition and whether the record describes food production, energy transfer or both.");
      });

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
      describe("Plant life processes reasoning mission. Options are listed below.");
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
  root.querySelector("[data-flora-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
