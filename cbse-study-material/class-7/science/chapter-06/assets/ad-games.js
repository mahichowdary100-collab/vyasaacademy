(() => {
  "use strict";
  const root = document.querySelector("[data-ad-games]");
  const D = window.GrowthLessons;
  if (!root || !window.AdGameData || !D) return;
  const data = window.AdGameData;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-ad-stage]");
  const summary = root.querySelector("[data-ad-summary]");
  const notebook = "vyasa:class7:ad-games";
  const titles = {
    growth:"Growth Records Lab", signals:"Voice and Signals Lab", support:"Friendship and Support Studio",
    meal:"Build a Varied Lunch", care:"Everyday Care Challenge", bot:"Beat the Biology Bot"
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
    const work = node("div", "", {className:"ad-game-work"});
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

    if(world==="growth"){
      const rises=[
        [4,9,6],[8,4,5],[3,5,10],[9,8,3],[5,11,7],
        [7,5,9],[12,6,4],[7,10,8],[2,5,8],[10,7,9]
      ][index];
      const labels=["A to B","B to C","C to D"];
      const y=rises.reduce((points,change)=>[...points,points.at(-1)+change],[18]);
      let revealed=false;
      prompt.textContent="Compare the increase in each interval of this fictional growth record. Read the four observation points and select the largest rise.";
      function draw(){
        clear();caption("Fictional growth index",[360,52]);
        line([105,255],[619,255]);line([105,255],[105,86]);
        const points=y.map((n,i)=>[136+i*153,248-n*2.7]);
        if(revealed){
          for(let i=1;i<points.length;i++)line(points[i-1],points[i],"#087d82",5);
          for(const [i,[x,z]] of points.entries()){
            ctx.fillStyle="#1a4774";ctx.beginPath();ctx.arc(x,z,6,0,Math.PI*2);ctx.fill();
            caption(String(y[i]),[x,z-12]);caption("ABCD"[i],[x,285]);
          }
        }else caption("Observation points hidden",[360,181]);
        describe(revealed?y.map((n,i)=>"ABCD"[i]+": "+n).join(". ")+". Intervals are equally spaced.":"Empty chart. Show the observation points.");
      }
      work.append(action("Show observation points",()=>{revealed=true;draw();feedback("The intervals are equal in length. Compare the changes in the recorded index.");}));
      choices(labels,answer=>{
        if(!revealed){feedback("Show the observations first.");return;}
        const maximum=Math.max(...rises);
        if(answer===labels[rises.indexOf(maximum)])complete(answer+" has the largest rise, "+maximum+" index points in this fictional record.");
        else feedback("Subtract the reading at the start of each interval from the reading at its end.");
      });
      draw();
    }else if(world==="signals"){
      const cards=[
        ["Voice box grows","Larynx","voice"],["Vocal folds vibrate more slowly","Lower pitch","voice"],
        ["Vocal folds vibrate more rapidly","Higher pitch","voice"],["The endocrine gland releases a message","Hormone","body"],
        ["A hormone travels to tissues","Bloodstream","body"],["Only equipped cells respond to a signal","Receptor","body"],
        ["A gland releases growth hormone","Pituitary","body"],["A prominence appears as the larynx grows","Adam’s apple","voice"],
        ["Oil enters a hair follicle","Sebaceous gland","body"],["Evaporation of this secretion helps cool skin","Sweat","body"]
      ];
      const [clue,expected,model]=cards[index];
      let ran=false;
      const distractors=model==="voice"?["Larynx","Lower pitch","Higher pitch","Adam’s apple"]:["Hormone","Bloodstream","Receptor","Pituitary","Sebaceous gland","Sweat"];
      const options=distractors.filter(x=>x!==expected).slice(0,3);
      options.splice(index%4,0,expected);
      prompt.textContent="Reveal the text clue from the voice and body-signals model, then match the term.";
      function draw(){
        clear();panel(model==="voice"?"Voice model":"Body signals model","#d4e9f8",75,75,570,73);
        panel(ran?clue:"Awaiting clue","#e5edf7",55,180,610,88);
        describe(ran?clue+".":"The text clue is hidden.");
      }
      work.append(action("Reveal model clue",()=>{ran=true;draw();feedback(clue+".");}));
      choices(options,answer=>{
        if(!ran){feedback("Reveal the clue first.");return;}
        if(answer===expected)complete("The matching term is "+expected.toLowerCase()+".");
        else feedback("Read which structure, signal or effect appears in the clue.");
      });
      draw();
    }else if(world==="support"){
      const cards=[
        ["After an argument","A fictional classmate wants to explain a disagreement.","Pause and listen calmly","Hearing the other perspective can make a respectful conversation possible."],
        ["Feeling left out","A fictional friend worries about being excluded from a group.","Ask how they feel privately","A private, respectful check-in protects their dignity."],
        ["Continued distress","A story describes distress that interferes with daily school activities.","Seek help from a trusted adult","Ongoing difficulties deserve support."],
        ["Trying a new activity","A fictional student is curious about a new hobby.","Ask for guidance and try a safe version","Curiosity can support learning with suitable boundaries."],
        ["Pressure to try tobacco","A peer keeps offering tobacco in a fictional situation.","Decline and leave","A clear refusal and an exit support safety."],
        ["Rumour in a group chat","A rumour about a student is circulating in a fictional chat.","Avoid forwarding and seek support","Forwarding spreads harm and violates privacy."],
        ["Different growth schedules","Students notice different ages in the fictional examples.","Respect the individual timing","Growth and puberty vary between people."],
        ["A worried friend","A fictional friend asks to talk about a personal concern.","Listen and connect them with trusted help","Listening and useful support can work together."],
        ["Wanting more responsibility","A fictional student wants to plan more of the week independently.","Agree on an achievable shared plan","A practical plan can support independence and guidance."],
        ["Unverified advice","A private account advertises a product that promises identical growth.","Check a reliable source","A claim needs credible evidence and respect for natural variation."]
      ];
      const [name,scene,expected,why]=cards[index];
      let read=false;
      prompt.textContent="Read this fictional situation and choose an action that supports the people involved.";
      clear();panel(name,"#c7e3ea",72,109,576,92);
      describe(name+". Read the scenario for details.");
      work.append(action("Read the scenario",()=>{read=true;feedback(scene);describe(name+". "+scene);}));
      choices(["Broadcast the situation in a group chat",expected,"Pressure them into a quick decision"],answer=>{
        if(!read){feedback("Read the scenario first.");return;}
        if(answer===expected)complete(why);
        else feedback("Choose an action that protects privacy, supports safety and respects choice.");
      });
    }else if(world==="meal"){
      const menus=[
        [0,0,0,0],[1,1,1,0],[2,2,2,1],[0,3,1,0],[1,0,2,1],
        [2,1,0,0],[0,2,2,1],[1,3,0,0],[2,0,1,1],[0,1,2,0]
      ];
      const sets=D.foods, target=menus[index], selected=[];
      const roles=["Energy food","Protein food","Vegetable or fruit","Drink"];
      const description=target.map((value,group)=>sets[group][value][0]);
      prompt.textContent="Build the fictional lunch order using "+description.join(", ")+". Each slot represents a different role in this example.";
      function draw(){
        clear();
        for(const [group,role] of roles.entries()){
          const x=40+(group%2)*333,y=70+Math.floor(group/2)*122;
          panel(selected[group]||role,selected[group]?"#c7eddb":"#d8e6f6",x,y,308,80);
        }
        describe(roles.map((role,i)=>role+": "+(selected[i]||"empty")).join(". "));
      }
      for(const [group,role] of roles.entries()){
        const select=node("select");
        select.add(new Option("Choose "+role.toLowerCase(),""));
        for(const [name] of sets[group])select.add(new Option(name,name));
        select.addEventListener("change",()=>{selected[group]=select.value;draw();});
        const label=node("label",role+" ");label.append(select);work.append(label);
      }
      work.append(action("Check the lunch order",()=>{
        if(description.every((food,i)=>food===selected[i]))complete("The order includes energy food, a protein food, vegetables or fruit, and a drink. Different available foods can fill the same roles.");
        else feedback("Match the four requested foods with their roles on the order.");
      }));
      draw();
    }else if(world==="care"){
      const cases=[
        ["After using a school toilet","Wash hands with soap and water","Handwashing helps protect the individual and others."],
        ["Changing a menstrual product","Use a clean suitable product","A clean product and handwashing support hygiene."],
        ["Used disposable pad","Wrap it and use the designated bin","Use the school’s disposal system, not the floor or toilet."],
        ["Pimples after a busy day","Wash gently and avoid picking","Harsh rubbing and picking can irritate the skin."],
        ["After sweating during movement","Change into clean clothes when available","Clean clothing is part of a comfortable hygiene routine."],
        ["Preparing for tomorrow","Allow time to wind down and sleep","Regular sleep supports rest and attention."],
        ["Fictional learner needs private facilities","Ask a trusted school adult about a private option","Privacy and accessible facilities support participation."],
        ["Fictional student needs an accessible activity","Choose or adapt movement for comfort","Movement can be adapted for different abilities and circumstances."],
        ["School bathroom has no soap","Tell a staff member and ask for supplies","Access to soap and water helps everyone manage hygiene."],
        ["Period symptoms interfere with school","Ask a trusted adult or health professional for support","Getting support can help address difficulties respectfully."]
      ];
      const [name,expected,explanation]=cases[index];
      let read=false;
      const alternatives=[
        "Share the student’s private information","Ignore the stated need","Assume one routine fits everybody"
      ];
      prompt.textContent="Choose a practical response for the fictional care card.";
      clear();panel(name,"#e4dfed",73,110,574,98);describe(name+".");
      work.append(action("Read the care card",()=>{read=true;feedback(name+".");}));
      alternatives.splice(index%4,0,expected);
      choices(alternatives,answer=>{
        if(!read){feedback("Read the care card first.");return;}
        if(answer===expected)complete(explanation);
        else feedback("Consider privacy, access and the specific care need.");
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
      describe("Adolescence reasoning mission. Options are listed below.");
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
  root.querySelector("[data-ad-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
