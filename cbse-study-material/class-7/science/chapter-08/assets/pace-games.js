(() => {
  "use strict";
  const root = document.querySelector("[data-pace-games]");
  if (!root || !window.PaceGameData) return;
  const data = window.PaceGameData;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-pace-stage]");
  const summary = root.querySelector("[data-pace-summary]");
  const notebook = "vyasa:class7:pace-games";
  const titles = {
    clock:"Clock Conversion Workshop", pendulum:"Pendulum Timing Lab", race:"Race Timing Arena",
    train:"Train Timetable Challenge", motion:"Distance–Time Detective", bot:"Beat the Motion Bot"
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
    const work = node("div", "", {className:"pace-game-work"});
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

    if(world==="clock"){
      const minutes=[1,2,3,4,5,6,7,8,9,10][index];
      const extra=[15,30,5,45,0,20,50,10,35,55][index];
      const expected=minutes*60+extra;
      let shown=false;
      prompt.textContent="Read the practice clock and convert its elapsed time to seconds.";
      function draw(){
        clear();
        panel(shown?minutes+" min "+extra+" s":"Clock display hidden","#cce5f3",105,107,510,102);
        caption("Elapsed time",[360,266]);
        describe(shown?minutes+" minutes and "+extra+" seconds":"Read the clock to reveal its time.");
      }
      work.append(action("Read the clock",()=>{shown=true;draw();feedback("Every minute contains 60 seconds.");}));
      const options=[expected-5,expected+15,expected+60];options.splice(index%4,0,expected);
      choices(options,value=>{
        if(!shown){feedback("Read the practice clock first.");return;}
        if(value===expected)complete(minutes+" × 60 + "+extra+" = "+expected+" seconds.");
        else feedback("Convert minutes to seconds, then add the extra seconds.");
      });
      draw();
    }else if(world==="pendulum"){
      const cycles=[5,6,8,10,12,15,16,18,20,25][index];
      const tenths=[12,15,16,18,20,22,24,25,28,30][index];
      const expected=tenths/10, total=cycles*tenths/10;
      let shown=false;
      prompt.textContent="Read the record of complete oscillations and calculate the duration of one oscillation.";
      function draw(){
        clear();
        const bob=shown?[337,237]:[279,230];
        line([360,74],bob,"#45647d",4);line([303,74],[417,74],"#273f5d",5);
        ctx.fillStyle="#c28138";ctx.beginPath();ctx.arc(...bob,20,0,Math.PI*2);ctx.fill();
        caption(shown?cycles+" cycles in "+total+" s":"Awaiting virtual timing record",[360,315]);
        describe(shown?"Virtual timing trial: "+cycles+" full oscillations in "+total+" seconds.":"A simple pendulum is at its starting position.");
      }
      work.append(action("Read timing trial",()=>{shown=true;draw();feedback("Period is total elapsed time divided by the number of full oscillations.");}));
      const options=[(tenths-4)/10,(tenths+5)/10,(tenths+10)/10];options.splice(index%4,0,expected);
      choices(options,value=>{
        if(!shown){feedback("Reveal the virtual timing record before checking.");return;}
        if(value===expected)complete(total+" ÷ "+cycles+" = "+expected+" seconds per oscillation.");
        else feedback("Divide the elapsed time by the number of completed cycles.");
      });
      draw();
    }else if(world==="race"){
      const distance=[30,40,60,80,100,50,72,90,120,150][index];
      const timeA=[6,9,8,10,12,8,10,9,15,12][index];
      const timeB=[7,7,9,10,10,6,12,10,12,12][index];
      const expected=timeA===timeB?"Same average speed":timeA<timeB?"Runner A":"Runner B";
      let shown=false;
      prompt.textContent="Compare the two runners over the same "+distance+" m distance. Decide who had the greater average speed.";
      function draw(){
        clear();
        panel("Runner A","#c7e6f3",60,98,246,61);panel("Runner B","#e1e1f8",60,195,246,61);
        for(const [y,time] of [[129,timeA],[226,timeB]]){
          line([322,y],[630,y],"#5b84a2",4);
          panel(shown?time+" s":"Timing pending","#d9e7f3",403,y-28,219,56);
        }
        describe(shown?"Both distances are "+distance+" metres. Runner A "+timeA+" seconds. Runner B "+timeB+" seconds.":"Two runners start a matched-distance trial.");
      }
      work.append(action("Run the race comparison",()=>{shown=true;draw();feedback("For the same distance, a shorter time means a greater average speed.");}));
      choices(["Runner A","Runner B","Same average speed"],answer=>{
        if(!shown){feedback("Compare the finishing times first.");return;}
        const speed=t=>Number((distance/t).toFixed(2));
        if(answer===expected)complete("The recorded averages are "+speed(timeA)+" and "+speed(timeB)+" m/s for runners A and B.");
        else feedback("The two distances are equal. Compare elapsed times.");
      });
      draw();
    }else if(world==="train"){
      const elapsed=[30,45,60,75,90,120,25,50,80,100][index];
      const expected=[40,60,75,48,72,80,72,54,75,66][index];
      const distance=elapsed*expected/60;
      const start=[540,600,1380,1410,855,1140,1430,504,1270,835][index];
      let shown=false;
      const time=min=>String(Math.floor((min%1440)/60)).padStart(2,"0")+":"+String(min%60).padStart(2,"0")+(min>=1440?" next day":"");
      prompt.textContent="Read the fictional timetable. Calculate the average speed between the two stops, in km/h.";
      function draw(){
        clear();
        panel("Departure · "+(shown?time(start):"—"),"#cfe9f2",49,83,624,62);
        panel("Arrival · "+(shown?time(start+elapsed):"—"),"#d1e7ed",49,158,624,62);
        caption(shown?distance+" km between stops":"Distance pending",[360,280]);
        describe(shown?"Departure "+time(start)+". Arrival "+time(start+elapsed)+". Distance "+distance+" kilometres.":"Timetable hidden.");
      }
      work.append(action("Read the timetable",()=>{shown=true;draw();feedback("Find the elapsed minutes, then divide the distance by elapsed hours.");}));
      const options=[expected-8,expected+5,expected+12];options.splice(index%4,0,expected);
      choices(options,answer=>{
        if(!shown){feedback("Read both times and the distance first.");return;}
        if(answer===expected)complete("Elapsed time: "+elapsed+" minutes. "+distance+" ÷ ("+elapsed+"/60) = "+expected+" km/h.");
        else feedback("Use the elapsed time in hours. Watch for trips that cross midnight.");
      });
      draw();
    }else if(world==="motion"){
      const steps=[
        [2,2,2],[2,4,6],[0,0,0],[4,4,4],[6,2,5],[0,3,6],[1,1,1],[3,0,4],[0,0,0],[5,7,2]
      ][index];
      const y=steps.reduce((v,x)=>[...v,v.at(-1)+x],[0]);
      const answer=steps.every(x=>x===0)?"At rest":new Set(steps).size===1?"Uniform linear motion":"Non-uniform motion";
      let shown=false;
      prompt.textContent="Read two-second intervals on a straight-track distance–time chart, then classify the motion.";
      function draw(){
        clear();
        line([116,253],[620,253]);line([116,253],[116,68]);
        if(shown){
          const points=y.map((dist,i)=>[151+142*i,248-dist*10]);
          for(let i=1;i<points.length;i++)line(points[i-1],points[i],"#147d88",5);
          for(const [i,[x,p]] of points.entries()){
            ctx.fillStyle="#314f6d";ctx.beginPath();ctx.arc(x,p,5,0,Math.PI*2);ctx.fill();
            caption(y[i]+" m",[x,p-17]);caption(i*2+" s",[x,287]);
          }
        }else caption("Awaiting distance readings",[360,157]);
        describe(shown?y.map((dist,i)=>i*2+" s: "+dist+" metres").join(". ")+". The track is straight.":"Distance–time chart hidden.");
      }
      work.append(action("Plot the distance record",()=>{shown=true;draw();feedback("Compare the change in distance in each two-second interval.");}));
      choices(["Uniform linear motion","Non-uniform motion","At rest"],choice=>{
        if(!shown){feedback("Plot the observations first.");return;}
        if(choice===answer)complete("The successive distance changes are "+steps.join(", ")+" metres. The record is consistent with "+answer.toLowerCase()+".");
        else feedback("Check whether the distance gains are equal, unequal or all zero.");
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
      describe("Time and motion reasoning mission. Options are listed below.");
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
  root.querySelector("[data-pace-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
