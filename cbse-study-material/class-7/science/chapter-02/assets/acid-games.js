(() => {
  "use strict";
  const root = document.querySelector("[data-acid-games]");
  if (!root || !window.AcidGameData) return;
  const data = window.AcidGameData;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-acid-stage]");
  const summary = root.querySelector("[data-acid-summary]");
  const notebook = "vyasa:class7:acid-games";
  const titles = {
    litmus:"Litmus Bench", rose:"Rose Indicator Studio", turmeric:"Turmeric Colour Trail",
    detective:"Mystery Sample Detective", neutral:"Neutralisation Model", bot:"Beat the Chemistry Bot"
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
    const work = node("div", "", {className:"acid-game-work"});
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
    const kinds=["Acidic","Basic","Neutral"];
    const colours={Red:"#d9677b",Blue:"#7bb5e6",Green:"#82cda7",Pink:"#f6bdd8",Yellow:"#f9de75","Reddish-brown":"#cb8d67"};
    if(world==="neutral"){
      const acid=3+index%5, base=2+(index*2)%6;
      let used=0;
      const classification=acid>base?"Acidic":acid<base?"Basic":"Neutral";
      prompt.textContent="Work with equal-capacity counters in this virtual model. Cancel every matching acid and base pair, then classify the result.";
      function draw(){
        clear();
        panel("Acid remaining "+(acid-used),colours.Red,80,120,260,82);
        panel("Base remaining "+(base-used),colours.Blue,380,120,260,82);
        caption("Pairs cancelled "+used,[360,283]);
        describe((acid-used)+" acid and "+(base-used)+" base counters remaining.");
      }
      work.append(action("Cancel one pair",()=>{
        if(used===Math.min(acid,base)){feedback("All matching pairs have been cancelled.");return;}
        used++;
        draw();
      }));
      choices(kinds,answer=>{
        if(used!==Math.min(acid,base)){feedback("Cancel every matching pair before classifying.");return;}
        if(answer===classification)complete("The unmatched counters show "+(classification==="Neutral"?"no excess in this model.":classification.toLowerCase()+" behaviour."));
        else feedback("Check the unmatched counters.");
      });
      draw();
    }else if(world!=="bot"){
      const indicators={
        litmus:[["Test blue litmus",["Red","Blue","Blue"]],["Test red litmus",["Red","Blue","Red"]]],
        rose:[["Show neutral reference",["Pink","Pink","Pink"]],["Test red rose indicator",["Red","Green","Pink"]]],
        turmeric:[["Test turmeric",["Yellow","Reddish-brown","Yellow"]],["Test blue litmus",["Red","Blue","Blue"]]],
        detective:[["Test red litmus",["Red","Blue","Red"]],["Test blue litmus",["Red","Blue","Blue"]]]
      };
      const order={litmus:0,rose:1,turmeric:2,detective:3};
      const target=(index+order[world])%3;
      const steps=indicators[world];
      const values=[];
      let elimination=false;
      prompt.textContent="Classify virtual sample "+String.fromCharCode(65+index)+". Use "+(world==="rose"?"the reference and test result.":"separate portions and record both observations.");
      function draw(){
        clear();
        for(let i=0;i<steps.length;i++){
          const x=54+i*332,v=values[i];
          caption(steps[i][0],[x+141,87]);
          panel(v||"Awaiting observation",v?colours[v]:"#dbe8f3",x,124,280,92);
        }
        caption("Virtual indicator record",[360,274]);
        describe(steps.map(([label],i)=>label+": "+(values[i]||"not recorded")).join(". "));
      }
      for(const [i,step] of steps.entries()){
        work.append(action(step[0],()=>{
          values[i]=step[1][target];draw();
          feedback(step[0]+": "+values[i]+".");
        }));
      }
      if(world==="detective"){
        choices(["Use both observations","Use the first result alone"],choice=>{
          elimination=choice==="Use both observations";
          feedback(elimination?"Compare how each observation limits the possibilities.":"An unchanged strip can have more than one interpretation.");
        });
      }
      choices(kinds,answer=>{
        if(values.filter(Boolean).length!==steps.length){feedback("Record both observations before classifying.");return;}
        if(world==="detective"&&!elimination){feedback("Choose how you will use the evidence.");return;}
        if(answer===kinds[target])complete("The virtual results support "+answer.toLowerCase()+" behaviour.");
        else feedback("Compare the recorded colours with the starting indicator or control, then try again.");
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
      describe("Chemistry reasoning mission. Options are listed below.");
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
  root.querySelector("[data-acid-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
