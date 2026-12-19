(() => {
  "use strict";
  const root = document.querySelector("[data-vita-games]");
  if (!root || !window.VitaGameData) return;
  const data = window.VitaGameData;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-vita-stage]");
  const summary = root.querySelector("[data-vita-summary]");
  const notebook = "vyasa:class7:vita-games";
  const titles = {
    route:"Food Route Explorer", digest:"Digestion Evidence Lab", animals:"Animal Digestion Safari",
    breathing:"Breathing Model Workshop", exchange:"Gas Exchange Across Habitats", bot:"Beat the Biology Bot"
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
    const work = node("div", "", {className:"vita-game-work"});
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

    if(world==="route"){
      const organs=["Mouth","Oesophagus","Stomach","Small intestine","Large intestine","Anus"];
      const starts=[0,1,2,3,4,0,1,2,3,4];
      const start=starts[index], correct=organs[start+1];
      const clues=[
        "Food has been chewed.","The sample has just travelled through the food pipe.","Food has just been churned.",
        "Most digestible nutrients have been absorbed.","Much of the remaining water has been recovered.",
        "A virtual bite is ready to swallow.","Peristalsis has carried the food to the end of the tube.",
        "The mixed contents leave the stomach.","The residue leaves the main nutrient absorption site.","The residue is ready to leave the canal."
      ];
      let shown=false;
      prompt.textContent="Read the virtual journey record and choose the next part of the food route.";
      function draw(){
        clear();
        panel(shown?organs[start]:"Current part hidden","#cfebf0",60,115,264,85);
        line([324,157],[398,157],"#205a74",5);
        panel("Next part?","#e2e5f3",398,115,264,85);
        describe(shown?"Current part: "+organs[start]+". "+clues[index]:"Read the record to find the current part.");
      }
      work.append(action("Read the food route",()=>{shown=true;draw();feedback(clues[index]);}));
      const options=organs.filter(x=>x!==correct&&x!==organs[start]).slice(index%2,index%2+3);
      options.splice(index%4,0,correct);
      choices(options,answer=>{
        if(!shown){feedback("Read the route information.");return;}
        if(answer===correct)complete("Food moves from the "+organs[start].toLowerCase()+" to the "+correct.toLowerCase()+" in this route.");
        else feedback("Trace the organs in the order food visits them.");
      });
      draw();
    }else if(world==="digest"){
      const cases=[
        ["Iodine observation","Untreated starch turns dark blue-black.","Starch detected","Iodine shows starch in the sample."],
        ["Treated starch comparison","The enzyme-treated model gives a weaker colour than the matched comparison.","Less detectable starch","The weaker result supports lower detectable starch in the sample."],
        ["Early digestion","A salivary enzyme begins breaking down starch.","Amylase","Amylase begins starch digestion in the mouth."],
        ["Physical food processing","Food is in smaller pieces after being bitten and ground.","Mechanical breakdown","Chewing changes the size of pieces."],
        ["Fat changes form","Large fat droplets are dispersed into smaller droplets.","Emulsification","Bile disperses droplets and is not a digestive enzyme."],
        ["Small intestine surface","Many small projections add exposed surface.","Villi","Villi help increase area for absorption."],
        ["Food crosses the wall","Available nutrients move from the small intestine into body transport systems.","Absorption","Absorption moves nutrients across the intestinal wall."],
        ["Water is recovered","Water moves out of undigested residue in the large intestine.","Water recovery","The large intestine recovers some water and salts from the residue."],
        ["Stomach muscle action","A partly digested food mixture is moved and stirred.","Churning","Stomach muscles mix food with digestive juices."],
        ["Muscles around the food pipe","A wave of muscle contractions moves a bite through the tube.","Peristalsis","Coordinated contractions help propel the food."]
      ];
      const [name,obs,correct,why]=cases[index];
      let ran=false;
      prompt.textContent=name+". Read the recorded observation, then identify what it shows.";
      function draw(){
        clear();panel(ran?obs:"Observation pending","#cce6e5",51,110,618,104);
        describe(ran?obs:"A demonstration record is ready to read.");
      }
      work.append(action("Reveal the observation",()=>{ran=true;draw();feedback(obs);}));
      const options=cases.filter(row=>row[2]!==correct).slice(index%4,index%4+3).map(row=>row[2]);
      options.splice(index%4,0,correct);
      choices(options,answer=>{
        if(!ran){feedback("Reveal the virtual result first.");return;}
        if(answer===correct)complete(why);
        else feedback("Match the evidence to the organ, material or process.");
      });
      draw();
    }else if(world==="animals"){
      const cases=[
        ["Cow","Food returns to the mouth for more chewing.","Cud"],
        ["Pigeon","Food is held temporarily before moving farther along the canal.","Crop"],
        ["Hen","A muscular organ grinds food.","Gizzard"],
        ["Goat","Microbes in a stomach compartment help break down fibrous food.","Rumen"],
        ["Cow","Partially processed plant food is chewed again.","Cud"],
        ["Grain-eating bird","Food passes into a temporary storage pouch.","Crop"],
        ["Pigeon","Food is processed by a muscular grinding structure.","Gizzard"],
        ["Cattle","A stomach compartment supports digestion with the help of microbes.","Rumen"],
        ["Hen","The model needs a structure for grinding pieces of grain.","Gizzard"],
        ["Goat","Partly digested food is brought up from the stomach to be rechewed.","Cud"]
      ];
      const [animal,obs,correct]=cases[index];
      let shown=false;
      prompt.textContent="Read a fictional field card for "+animal.toLowerCase()+" digestion and identify the feature.";
      clear();panel(animal,"#caebd5",86,106,548,103);describe("Field card: "+animal+".");
      work.append(action("Read the field card",()=>{shown=true;describe(animal+". "+obs);feedback(obs);}));
      choices(["Cud","Crop","Gizzard","Rumen"],answer=>{
        if(!shown){feedback("Read the field card first.");return;}
        if(answer===correct)complete(correct+". "+obs);
        else feedback("Distinguish storage, grinding, microbial digestion and rechewing.");
      });
    }else if(world==="breathing"){
      const questions=[
        ["Inhalation","Move diaphragm down"],["Exhalation","Move diaphragm up"],["Air entering the lungs","Move diaphragm down"],
        ["Air leaving the lungs","Move diaphragm up"],["Larger chest space","Move diaphragm down"],["Smaller chest space","Move diaphragm up"],
        ["Lower pressure inside the lung model","Move diaphragm down"],["Lung balloons deflating","Move diaphragm up"],
        ["Diaphragm contraction in breathing in","Move diaphragm down"],["Quiet return after inhaling","Move diaphragm up"]
      ];
      const [target,correct]=questions[index];
      let position="";
      prompt.textContent="Set the diaphragm in the simplified chest model. Target: "+target+".";
      function draw(){
        clear();const down=position==="Move diaphragm down";
        panel("","#e1eff9",216,66,288,227);
        ctx.fillStyle="#e8a4a6";
        for(const x of [299,421]){
          ctx.beginPath();ctx.ellipse(x,176,down?51:33,down?72:47,0,0,Math.PI*2);ctx.fill();
        }
        line([238,down?274:239],[482,down?274:239],"#416989",7);
        caption(position?(down?"More space · air moves in":"Less space · air moves out"):"Ready for motion",[360,331]);
        describe(position?(down?"Diaphragm lower. More chest space. Air moves in.":"Diaphragm higher. Less chest space. Air moves out."):"The virtual chest model is ready.");
      }
      choices(["Move diaphragm down","Move diaphragm up"],answer=>{position=answer;draw();feedback(answer+".");});
      work.append(action("Check the model",()=>{
        if(!position){feedback("Move the model diaphragm first.");return;}
        if(position===correct)complete("The model matches "+target.toLowerCase()+".");
        else feedback("Compare how diaphragm movement changes chest volume.");
      }));
      draw();
    }else if(world==="exchange"){
      const cards=[
        ["Fish","Dissolved oxygen enters blood across a surface washed by water.","Gills"],
        ["Earthworm","Gases pass through a thin, damp body covering.","Moist skin"],
        ["Grasshopper","Air travels through a network connected to openings in the body.","Tracheal tubes"],
        ["Adult frog on land","The scenario asks for the internal air-filled organs used on land.","Lungs"],
        ["Tadpole","Water passes a specialised exchange surface.","Gills"],
        ["Adult frog in water","This example asks for exchange through the outside of the body.","Moist skin"],
        ["Bird","Air sacs guide airflow, but exchange occurs in these organs.","Lungs"],
        ["Human","The organs contain thin air sacs beside small blood vessels.","Lungs"],
        ["Beetle","Openings allow air to enter tubes that lead toward body tissues.","Tracheal tubes"],
        ["Freshwater fish","The animal uses oxygen that is dissolved in moving water.","Gills"]
      ];
      const [animal,obs,correct]=cards[index];
      let shown=false;
      prompt.textContent="Choose the gas-exchange structure for the recorded animal and conditions.";
      clear();panel(animal,"#c6e5ed",91,105,538,101);describe(animal+" record.");
      work.append(action("Read the gas-exchange record",()=>{shown=true;feedback(obs);describe(animal+". "+obs);}));
      choices(["Gills","Moist skin","Tracheal tubes","Lungs"],answer=>{
        if(!shown){feedback("Read the record first.");return;}
        if(answer===correct)complete(correct+". "+obs);
        else feedback("Identify the structure and the medium from which oxygen arrives.");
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
      describe("Animal life processes reasoning mission. Options are listed below.");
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
  root.querySelector("[data-vita-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
