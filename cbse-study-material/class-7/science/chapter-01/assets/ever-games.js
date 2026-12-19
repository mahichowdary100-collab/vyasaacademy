(() => {
  "use strict";
  const root = document.querySelector("[data-ever-games]");
  if (!root || !window.EverGameData) return;
  const data = window.EverGameData;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-ever-stage]");
  const summary = root.querySelector("[data-ever-summary]");
  const notebook = "vyasa:class7:ever-games";
  const titles = {
    flight:"Flight Test Crew", fair:"Fair Test Workshop", evidence:"Evidence Detective",
    shadows:"Shadow Observatory", planet:"School Eco Audit", bot:"Beat the Science Bot"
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
    const work = node("div", "", {className:"ever-game-work"});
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
    if(world==="flight"){
      const target=index%2===0?"B":"A";
      const a=112+index*8, b=a+(target==="B"?13:-13);
      const trials=[[a-2,b+2],[a+3,b-2],[a+1,b+4]];
      let observed=0;
      prompt.textContent="Record three paired flight distances using one launch mark. Then compare the two designs under these sample conditions.";
      const readings=node("ol");work.append(readings);
      const record=action("Record trial",()=>{
        if(observed===trials.length)return;
        const [x,y]=trials[observed];
        observed++;
        readings.append(node("li","Trial "+observed+" · A "+x+" cm, B "+y+" cm"));
        record.disabled=observed===trials.length;
        draw();
      });
      work.append(record);
      function draw(){
        clear();caption("Flight distance in centimetres",[360,38]);
        for(let i=0;i<observed;i++){
          panel("A "+trials[i][0],"#c7e6f9",94,62+i*85,trials[i][0]*1.08,31);
          panel("B "+trials[i][1],"#f7dc9a",94,96+i*85,trials[i][1]*1.08,31);
        }
        describe(observed+" of three paired trial distances recorded. All readings are illustrative.");
      }
      choices(["Design A travelled farther in these trials","Design B travelled farther in these trials","The result proves one design is always better"],choice=>{
        if(observed<3){feedback("Record all three trials before judging the designs.");return;}
        if(choice.startsWith("Design "+target+" "))complete("Correct. All three recorded comparisons agree under these conditions.");
        else feedback("Review every recorded pair. Keep the claim within these flights.");
      });
      draw();
    }else if(world==="fair"){
      const item=data.experiments[index];
      let choice="",instrument="";
      prompt.textContent=item.name+". Compare "+item.a+" with "+item.b+". Set the control and the way to take a reading.";
      const method="Use the same measurement rule";
      const neutral=item.keep.charAt(0).toUpperCase()+item.keep.slice(1);
      function draw(){
        clear();
        panel("A · "+item.a,"#c7e6f9",40,115,309,95);
        panel("B · "+item.b,"#f7dc9a",371,115,309,95);
        caption(choice&&instrument?"Setup chosen":"Compare the conditions",[360,278]);
        describe("Compare "+item.a+" with "+item.b+". "+(choice||"A control is required."));
      }
      choices([neutral,"Change every condition together","Discard unusual values"],value=>{choice=value;feedback("Control chosen: "+value);draw();});
      choices([method,"Use different scales without conversion","Estimate one reading and measure the other"],value=>{instrument=value;feedback("Method chosen: "+value);draw();});
      work.append(action("Run comparison",()=>{
        if(choice!==neutral||instrument!==method){feedback("Match the relevant conditions and measurement method before comparing.");return;}
        complete("Fair comparison configured. You can now record "+item.measure+" consistently.");
      }));
      draw();
    }else if(world==="evidence"){
      const item=data.experiments[9+index];
      const measured=index%2===0;
      const record="In condition B, "+item.measure+" was "+item.y+" "+item.unit+".";
      prompt.textContent=item.name+". Classify the notebook entry, then choose a supported claim.";
      work.append(node("blockquote",measured?record:"A single hidden cause must explain the outcome."));
      let classified=false;
      choices(["Observation","Inference"],value=>{
        classified=(value==="Observation")===measured;
        feedback(classified?"Correct classification. Choose a claim.":"Separate a recorded reading from an explanation.");
      });
      choices(["The two readings differ in the sample","This identifies every cause","Every future reading will match B"],value=>{
        if(!classified){feedback("Classify the entry first.");return;}
        if(value==="The two readings differ in the sample")complete("This claim reports the evidence without extending it beyond the sample.");
        else feedback("A pair of readings alone cannot establish that conclusion.");
      });
      clear();
      panel(item.x+" "+item.unit,"#c7e6f9",115,128,221,94);
      panel(item.y+" "+item.unit,"#f7dc9a",384,128,221,94);
      describe("Two recorded readings: "+item.x+" and "+item.y+" "+item.unit+".");
    }else if(world==="shadows"){
      const height=44+index*4;
      const wantShorter=index%2===0;
      let angle=45;
      const length=()=>Math.round(height/Math.tan(angle*Math.PI/180));
      prompt.textContent="The same upright object stays in place. Choose a light angle that makes its model shadow "+(wantShorter?"shorter":"longer")+" than at 45°.";
      function draw(){
        clear();
        const base=[252,262], top=[252,262-height*1.5], tip=[252+length()*1.5,262];
        line([94,262],[644,262]);line(base,top,"#264f79",9);
        line(base,tip,"#466798",8);line(top,tip,"#ad6518",2);
        caption("Light angle "+angle+"° · shadow "+length()+" model units",[360,321]);
        describe("At "+angle+" degrees the simplified shadow is "+length()+" units. Object height is unchanged.");
      }
      choices([30,45,60],value=>{angle=value;draw();});
      work.append(action("Check shadow",()=>{
        if(wantShorter?length()<height:length()>height)complete("The changed light angle produces the requested shadow comparison.");
        else feedback("Compare your shadow with the length at 45°.");
      }));
      draw();
    }else if(world==="planet"){
      const item=data.experiments[24+index%3], before=item.x+index, after=item.y+index;
      prompt.textContent=item.name+". Read the pilot values and choose a next step before recommending a change.";
      clear();
      panel(before+" "+item.unit,"#c7e6f9",78,116,268,109);
      panel(after+" "+item.unit,"#f7dc9a",374,116,268,109);
      caption("Illustrative school audit",[360,306]);
      describe("Two pilot readings of "+item.measure+": "+before+" and "+after+" "+item.unit+".");
      let measured=false;
      choices([after-before,after-before+2,after+before],value=>{
        measured=value===after-before;
        feedback(measured?"Pilot difference checked. Select a next step.":"Subtract the smaller reading from the larger one.");
      });
      choices(["Repeat under matched conditions, and record trade-offs","Apply the change immediately to every school","Keep only the better-looking result"],value=>{
        if(!measured){feedback("Check the difference first.");return;}
        if(value.startsWith("Repeat under"))complete("Use repeat evidence and consider consequences before choosing an action.");
        else feedback("One pilot comparison supports a smaller claim.");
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
      describe("Science reasoning mission. Options are listed below.");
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
  root.querySelector("[data-ever-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
