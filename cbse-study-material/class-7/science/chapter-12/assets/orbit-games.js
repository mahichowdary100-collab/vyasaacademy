(() => {
  "use strict";
  const root = document.querySelector("[data-orbit-games]");
  if (!root || !window.OrbitGameData) return;
  const data = window.OrbitGameData;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-orbit-stage]");
  const summary = root.querySelector("[data-orbit-summary]");
  const notebook = "vyasa:class7:orbit-games";
  const titles = {
    rotation:"Day and Night Station", seasons:"Seasons Observatory", phases:"Moon Phase Tracker",
    solar:"Solar Eclipse Control", lunar:"Lunar Shadow Mission", bot:"Beat the Astronomy Bot"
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
    const work = node("div", "", {className:"orbit-game-work"});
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


    const model=window.AstronomyGeometry;
    const dark="#253957", light="#ffe0a1", moon="#c4d7e8", earth="#5eacd9";
    const targetInput=node("input","",{type:"range"});
    const result=node("output");
    function disc(x,y,r,color){
      ctx.beginPath();
      ctx.arc(x,y,r,0,Math.PI*2);
      ctx.fillStyle=color;
      ctx.fill();
    }
    function modelSlider(label,min,max,step,start,render,verify){
      const row=node("label",label+" ");
      Object.assign(targetInput,{min,max,step,value:start});
      row.append(targetInput);
      result.setAttribute("aria-live","polite");
      const update=()=>{
        const message=render(Number(targetInput.value));
        result.textContent=message;
        targetInput.setAttribute("aria-valuetext",message);
        describe(message);
      };
      targetInput.addEventListener("input",update);
      work.append(row,result,action("Check mission",()=>verify(Number(targetInput.value))));
      update();
    }
    if(world==="rotation"){
      const latitude=[0,10,20,30,40,-10,-20,-30,-40,55][index];
      const [targetHour,goal]=index%2===0?[12,"local solar noon"]:[0,"local solar midnight"];
      prompt.textContent="The marker is at latitude "+latitude+"°. Rotate Earth until it reaches "+goal+" in this equinox model. Start with the Sun to the left.";
      modelSlider("Local solar hour",0,23,1,6,hour=>{
        clear();
        const [x,y]=model.surfacePoint(latitude,180,hour-12);
        const elevation=model.solarElevation(latitude,hour,0);
        disc(380,175,104,dark);
        ctx.beginPath();
        ctx.arc(380,175,104,Math.PI/2,3*Math.PI/2);
        ctx.fillStyle=earth;
        ctx.fill();
        line([380,70],[380,280],"#264460",2);
        disc(102,175,45,light);
        disc(380+92*x,175-92*y,9,elevation>0?"#884219":"#ffe69d");
        caption("Sun",[101,246]);
        caption("View from above the North Pole · schematic",[360,320]);
        return "Hour "+String(hour).padStart(2,"0")+":00. Sun elevation "+elevation.toFixed(1)+"°. The marker is "+(Math.abs(elevation)<0.01?"at the day–night boundary.":elevation>0?"in daylight.":"on the night side.");
      },hour=>{
        if(hour===targetHour)complete("At "+goal+" the Sun is "+(targetHour===12?"highest above":"farthest below")+" the local horizon in this model.");
        else feedback("Watch the solar elevation. Noon is the highest point and midnight is the lowest.");
      });
    }else if(world==="seasons"){
      const latitude=[20,-25,30,-35,40,-45,50,-55,60,-65][index];
      const target=index<6?"longest":"shortest";
      const options=["March equinox","June solstice","September equinox","December solstice"];
      const angles=[0,90,180,270];
      const durations=angles.map(a=>model.daylightHours(latitude,model.solarDeclination(a)));
      const expected=target==="longest"?Math.max(...durations):Math.min(...durations);
      prompt.textContent="Set the orbit position that gives the "+target+" day at "+Math.abs(latitude)+"°"+(latitude>0?" N.":" S.");
      modelSlider("Orbit checkpoint",0,3,1,0,i=>{
        clear();
        const sun=[360,172];
        ctx.beginPath();ctx.ellipse(...sun,196,100,0,0,2*Math.PI);ctx.strokeStyle="#6786a5";ctx.stroke();
        disc(...sun,40,light);
        const position=[sun[0]-196*Math.sin(angles[i]*Math.PI/180),sun[1]+100*Math.cos(angles[i]*Math.PI/180)];
        disc(...position,24,earth);
        line([position[0]-13,position[1]+34],[position[0]+13,position[1]-34],"#6e4d19",3);
        caption(options[i],[360,304]);
        return options[i]+". Model daylight: "+durations[i].toFixed(1)+" hours.";
      },i=>{
        if(durations[i]===expected)complete("Correct. The tilt makes the hemisphere’s daylight "+target+" at this solstice.");
        else feedback("Compare the two solstices at the stated latitude.");
      });
    }else if(world==="phases"){
      const expected=[1,2,3,4,5,6,7,0,6,2][index];
      const goal=model.phase(expected*45).name;
      prompt.textContent="Move the Moon through its orbit to find "+goal+". Use the growing or shrinking lit portion to tell waxing and waning apart.";
      modelSlider("Position after New Moon",0,7,1,expected===0?4:0,i=>{
        clear();
        const {fraction,litSide,name}=model.phase(i*45);
        const x=360,y=160,r=85;
        disc(x,y,r,dark);
        const side=litSide==="right"?1:-1;
        ctx.beginPath();
        ctx.moveTo(x,y-r);
        for(let yy=-r;yy<=r;yy++){
          const half=Math.sqrt(Math.max(0,r*r-yy*yy));
          ctx.lineTo(x+side*half,y+yy);
        }
        for(let yy=r;yy>=-r;yy--){
          const half=Math.sqrt(Math.max(0,r*r-yy*yy));
          ctx.lineTo(x+side*(1-2*fraction)*half,y+yy);
        }
        ctx.closePath();
        ctx.fillStyle=light;ctx.fill();
        caption(name,[360,302]);
        return (i*45)+"° after New Moon. "+name+", about "+Math.round(fraction*100)+"% of the visible disc lit. Diagram orientation is schematic.";
      },i=>{
        if(i===expected)complete("Correct. "+goal+" is an appearance of the sunlit Moon seen from Earth.");
        else feedback("Compare the phase name and lit fraction with the mission.");
      });
    }else if(world==="solar"){
      const moonSize=index%2===0?0.3:0.22;
      const target=index%4<2?(index%2===0?"total":"annular"):(index%4===2?"partial":"none");
      prompt.textContent="Move the model Moon across the face of the Sun. Create "+(target==="none"?"a view with no eclipse.":"a "+target+" solar eclipse.");
      modelSlider("Disc centre separation (degrees)",0,0.75,0.01,0.42,offset=>{
        const status=model.solarEclipse(.26,moonSize,offset);
        clear();disc(305,170,91,light);disc(305+offset*350,170,moonSize*350,dark);
        caption("Earth observer view · model",[360,303]);
        return offset.toFixed(2)+"° between disc centres. Eclipse state: "+status+".";
      },offset=>{
        if(model.solarEclipse(.26,moonSize,offset)===target)complete("Correct. The two angular radii and the gap between centres determine how much of the Sun is covered.");
        else feedback("Compare the visible gold area with the requested eclipse type.");
      });
    }else if(world==="lunar"){
      const shadow=model.earthShadow(356000+index*5400);
      const target=["total","partial","penumbral","none"][index%4];
      prompt.textContent="Change the Full Moon’s distance from Earth’s shadow axis to make "+(target==="none"?"a Full Moon with no eclipse.":"a "+target+" lunar eclipse.");
      modelSlider("Distance from shadow axis (km)",0,12000,100,5700,offset=>{
        const status=model.lunarEclipse(offset,1737,shadow);
        clear();
        disc(245,175,shadow.penumbra/38,"#a3b7cc");
        disc(245,175,shadow.umbra/38,dark);
        const x=245+offset/38;
        disc(x,175,1737/38,status==="total"?"#d48872":moon);
        const r=1737/38;
        ctx.strokeStyle="#25415b";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,175,r,0,2*Math.PI);ctx.stroke();
        caption("Shadow cross-section · not a brightness forecast",[360,322]);
        return offset+" km from the axis. Eclipse state: "+status+".";
      },offset=>{
        if(model.lunarEclipse(offset,1737,shadow)===target)complete("Correct. Look at how much of the lunar disc overlaps each shadow region.");
        else feedback("Check the overlap with the dark umbra and the lighter penumbra.");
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
      describe("Astronomy reasoning mission. Options are listed below.");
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
  root.querySelector("[data-orbit-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
