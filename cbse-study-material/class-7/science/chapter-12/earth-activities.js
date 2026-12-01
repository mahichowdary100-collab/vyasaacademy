(() => {
  "use strict";
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const ink = "#152a4b", teal = "#08756e", blue = "#285bb0", green="#11764b";
  const article = $(".ground-notes");
  const dialog = $(".ground-dialog");
  article.addEventListener("click", event => {
    const imageLink = event.target.closest(".ground-figure a, .time-gallery figure a, [data-anatomy-image]");
    if (imageLink && dialog.showModal && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      const image = new Image();
      image.src = imageLink.href;
      image.alt = $("img", imageLink).alt;
      $(".ground-dialog-content").replaceChildren(image);
      dialog.showModal();
    }
    const link = event.target.closest("[data-open-answer]");
    if (link) {
      $(link.hash).open = true;
      complete("questions", link.dataset.practice);
    }
    const button = event.target.closest("button[data-correct]");
    if (button) {
      const question = button.closest(".ground-question");
      $$("button[data-correct]", question).forEach(choice => choice.setAttribute("aria-pressed", String(choice === button)));
      const correct = button.dataset.correct === "true";
      $(".ground-feedback", question).textContent = correct ? "Correct. " + $("template", question).content.textContent : "Try another answer or open the hint.";
      if (correct) complete("questions", question.id.replace("practice-", ""));
    }
  });
  $(".ground-close").addEventListener("click", () => dialog.close());
  $$("[data-open-tool]").forEach(link => link.addEventListener("click", () => { $(link.hash).open = true; }));
  if (location.hash.startsWith("#tool-")) document.getElementById(location.hash.slice(1))?.setAttribute("open", "");
  $$(".ground-navigation a").forEach(link => link.addEventListener("click", () => { $(".ground-navigation details").open = false; }));

  const navigation = $(".ground-navigation");
  const navigationLinks = $$("a[href^='#']", navigation);
  const sections = navigationLinks.map(link => $(link.hash));
  const search = $("#time-note-search");
  const searchableText = sections.map(section => section.textContent.toLocaleLowerCase());
  $(".time-search").hidden = false;
  search.addEventListener("input", () => {
    const query = search.value.trim().toLocaleLowerCase();
    let found = 0;
    navigationLinks.forEach((link, index) => {
      const matches = !query || searchableText[index].includes(query);
      link.parentElement.hidden = !matches;
      if (matches) found++;
    });
    $("#time-search-status").textContent = query ? found + " matching sections" : "";
  });
  let navigationFrame = 0;
  function highlightSection() {
    let active = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= 185) active = index;
    });
    navigationLinks.forEach((link, index) => {
      if (active === index) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    navigationFrame = 0;
  }
  addEventListener("scroll", () => {
    if (!navigationFrame) navigationFrame = requestAnimationFrame(highlightSection);
  }, { passive: true });
  highlightSection();

  const progressKey = "vyasa-class7-earth-progress";
  const boxes = $$("[data-concept]");
  let progress = { concepts: [], questions: [] };
  try {
    const old = JSON.parse(localStorage.getItem(progressKey));
    if (Array.isArray(old?.concepts) && Array.isArray(old?.questions)) progress = old;
  } catch { /* The page works with session progress. */ }
  function updateProgress() {
    boxes.forEach(box => { box.checked = progress.concepts.includes(box.dataset.concept); });
    $("#ground-completed").textContent = progress.concepts.length + " of " + boxes.length + " topics studied";
    $("#ground-practice-progress").textContent = progress.questions.length + " of 67 questions answered correctly or reviewed.";
    $("#ground-read").value = progress.concepts.length * 100 / boxes.length;
  }
  function saveProgress() {
    try { localStorage.setItem(progressKey, JSON.stringify(progress)); } catch { /* Session only. */ }
    updateProgress();
  }
  function complete(kind, id) {
    if (!progress[kind].includes(id)) { progress[kind].push(id); saveProgress(); }
  }
  for (const checkbox of boxes) {
    checkbox.disabled = false;
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) complete("concepts", checkbox.dataset.concept);
      else { progress.concepts = progress.concepts.filter(id => id !== checkbox.dataset.concept); saveProgress(); }
    });
  }
  $(".ground-progress").hidden = false;
  $("#ground-reset").addEventListener("click", () => { progress = { concepts: [], questions: [] }; saveProgress(); });
  updateProgress();

  function surface(canvas) {
    const width = Math.max(640, Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2)));
    const height = Math.round(width * 340 / 640);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(width / 640, 0, 0, height / 340, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 640, 340);
    bg.addColorStop(0, "#f4f8ff"); bg.addColorStop(1, "#dff3ee");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 340);
    function line(points, colour = ink, thickness = 3) {
      ctx.beginPath(); ctx.moveTo(...points[0]); points.slice(1).forEach(point => ctx.lineTo(...point));
      ctx.lineWidth = thickness; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = colour; ctx.stroke();
    }
    function label(content, x, y, size = 24, colour = ink) {
      ctx.font = "650 " + size + "px system-ui"; ctx.textAlign = "center"; ctx.fillStyle = colour;
      ctx.fillText(content, x, y, 570);
    }
    function ball(x, y, rx, ry, colour, edge) {
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = colour; ctx.fill();
      if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke(); }
    }
    function box(x, y, w, h, colour, radius = 9, edge) {
      ctx.beginPath(); ctx.roundRect(x, y, w, h, radius);
      ctx.fillStyle = colour; ctx.fill();
      if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 3; ctx.stroke(); }
    }
    function arrow(a, b, colour) {
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
      line([a, b], colour, 4);
      line([[b[0] - 13 * Math.cos(angle - .5), b[1] - 13 * Math.sin(angle - .5)], b,
        [b[0] - 13 * Math.cos(angle + .5), b[1] - 13 * Math.sin(angle + .5)]], colour, 4);
    }
    function curve(a, control, b, colour, thickness) {
      ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...control, ...b);
      ctx.strokeStyle = colour; ctx.lineWidth = thickness; ctx.stroke();
    }
    return { line, label, ball, box, arrow, curve, context:ctx };
  }
  const astro=window.AstronomyGeometry;
  const gold="#96621c", night="#18264c", light="#f5ce7a", sea="#49a8b9", blaze="#f4b658", grey="#b4bdc8";
  const rad=x=>x*Math.PI/180;
  const fmt=x=>Number(x.toFixed(2)).toLocaleString("en-IN");
  function globe(p,x,y,r) {
    p.ball(x,y,r,r,night,blue);
    const context=p.context;
    context.beginPath();context.ellipse(x,y,r,r,0,Math.PI/2,3*Math.PI/2);context.closePath();
    context.fillStyle=sea;context.fill();
    context.strokeStyle="#a1dbe3";context.lineWidth=1;
    for(const fraction of [-.7,-.36,0,.36,.7]){
      const py=y+fraction*r, width=r*Math.sqrt(1-fraction*fraction);
      p.line([[x-width,py],[x+width,py]],"#97c8d1",.75);
    }
    p.line([[x,y-r],[x,y+r]],"#d5ebed",1.2);
  }
  function disc(p,x,y,r,lit,side) {
    p.ball(x,y,r,r,night,"#627495");
    const ctx=p.context;
    ctx.save();
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();
    ctx.fillStyle="#dfd6c6";
    for(let dy=-r;dy<=r;dy++){
      const width=Math.sqrt(r*r-dy*dy), terminal=width*(1-2*lit);
      const from=side==="right"?terminal:-width,to=side==="right"?width:-terminal;
      if(to>from)ctx.fillRect(x+from,y+dy,to-from,1.2);
    }
    ctx.restore();
  }
  function observe(id,type,form,rows,stage) {
    const n=name=>Number(form.elements.namedItem(name).value);
    if(type==="spin"){
      const hour=n("hour"), longitude=n("longitude"), local=((hour+longitude/15)%24+24)%24;
      const altitude=astro.solarElevation(0,local,0);
      const [dx,dy]=astro.surfacePoint(0,longitude,hour-12);
      const when=Math.abs(altitude)<1e-8?"At the terminator":altitude>0?"Daylight":"Night";
      return {text:when+". Model local solar time "+fmt(local)+" h, with equator and equinox selected.",paint:p=>{
        globe(p,347,168,107);
        p.arrow([65,128],[214,128],gold);p.arrow([65,205],[214,205],gold);
        p.ball(347-96*dx,168+96*dy,10,10,"#ffe48e",ink);
        p.label("Sunlight",131,99,20,gold);p.label("North-pole view · west to east",330,312,22);
      }};
    }
    if(type==="season"){
      const orbit=n("orbit"), tilt=n("tilt"), latitude=n("latitude"), decl=astro.solarDeclination(orbit,tilt);
      const daylight=astro.daylightHours(latitude,decl), opposite=astro.daylightHours(-latitude,decl);
      const altitude=astro.solarElevation(latitude,12,decl);
      if(id==="sunlight"){
        const sine=Math.sin(rad(altitude));
        const footprint=sine>1e-6?1/sine:null;
        return {text:footprint?"Noon elevation "+fmt(altitude)+"°. The beam covers "+fmt(footprint)+" times the area it would cover overhead.":"The Sun is on or below the horizon at local noon in this model.",paint:p=>{
          p.line([[54,256],[586,256]],blue,5);
          if(footprint){
            const half=Math.min(214,22*footprint);
            const height=Math.min(157,Math.tan(rad(altitude))*155);
            const drift=height/Math.max(.001,Math.tan(rad(altitude)));
            p.line([[320-half,256],[320+half,256]],gold,10);
            for(const end of [320-half,320,320+half])p.arrow([end-drift,256-height],[end,256],gold);
          }
          p.label("Ground",320,298,22);
          p.label("Noon elevation "+fmt(altitude)+"°",320,46,22);
        }};
      }
      const dayResult=Math.abs(latitude)===90&&Math.abs(decl)<1e-8?"Sun on the ideal polar horizon. ":
        "Daylight "+fmt(daylight)+" h at "+latitude+"° and "+fmt(opposite)+" h at the opposite latitude. ";
      return {text:dayResult+"Solar declination "+fmt(decl)+"°. Local noon elevation "+fmt(altitude)+"°.",paint:p=>{
        p.ball(263,166,33,33,blaze,gold);p.ball(263,166,121,121,"#e9f1f6",blue);
        p.ball(263,166,31,31,blaze,gold);
        const x=263-121*Math.sin(rad(orbit)), y=166-121*Math.cos(rad(orbit)), dx=27*Math.sin(rad(tilt)), dy=27*Math.cos(rad(tilt));
        p.ball(x,y,15,15,sea,blue);p.line([[x-dx,y+dy],[x+dx,y-dy]],night,3);
        p.label("Orbit view",264,326,22);
        p.label("Daylight",510,63,21);p.box(412,116,189,25,"#d7e5ea",8);
        p.box(412,211,189,25,"#d7e5ea",8);
        if(daylight>0)p.box(412,116,189*daylight/24,25,sea,8);
        if(opposite>0)p.box(412,211,189*opposite/24,25,"#c48c47",8);
        p.label(latitude+"° · "+fmt(daylight)+" h",506,103,17);p.label(-latitude+"° · "+fmt(opposite)+" h",506,198,17);
      }};
    }
    if(type==="phase"||type==="calendar"||type==="sync"||type==="tide"){
      const turn=type==="calendar"?n("days")*360/29.53:n("turn");
      const phase=astro.phase(turn), angle=rad(turn);
      const lunarX=216-103*Math.cos(angle), lunarY=166-103*Math.sin(angle);
      const alignment=Math.abs(Math.cos(angle)), tide=alignment>.71?"Greater range near spring tide":"Smaller range near neap tide";
      const prefix=type==="calendar"?"Model day "+fmt(n("days"))+". ":"";
      const message=type==="sync"?"The near-side mark points toward Earth at "+turn+"° of orbital motion."
        :type==="tide"?tide+". The estimate shows ideal alignment, not local tide times."
        :prefix+phase.name+" (nearest named stage). "+fmt(100*phase.fraction)+"% of the visible disc illuminated.";
      return {text:message,paint:p=>{
        p.ball(216,166,103,103,"#edf4f7",blue);globe(p,216,166,37);
        p.arrow([43,119],[91,119],gold);p.arrow([43,215],[91,215],gold);
        p.label("Sunlight",83,88,17,gold);
        p.ball(lunarX,lunarY,14,14,grey,ink);
        if(type==="sync"){
          const [fx,fy]=astro.synchronousFace(180+turn);
          p.ball(lunarX+13*fx,lunarY+13*fy,4,4,"#f9d673",ink);
          p.label("Near-side marker faces Earth",430,328,19);
        } else if(type==="tide"){
          p.ball(498,157,57+43*alignment,49,"#b2d8e4",blue);p.ball(498,157,41,41,sea,blue);
          p.label(tide,491,260,18);
        } else {
          disc(p,495,160,76,phase.fraction,phase.litSide);
          p.label("Earth-based view",497,273,21);
        }
        p.label("Orbit view",209,328,20);
      }};
    }
    if(type==="solar"){
      const moon=n("moon")/1000, offset=n("offset")/1000, sun=.266;
      const classification=astro.solarEclipse(sun,moon,offset);
      return {text:(classification==="none"?"No overlap from this observer.":classification[0].toUpperCase()+classification.slice(1)+" solar eclipse from this observer.")+
        " Apparent separation "+fmt(offset)+"°.",paint:p=>{
        const scale=240;
        p.ball(276,158,scale*sun,scale*sun,blaze,gold);
        p.ball(276+scale*offset,158,scale*moon,scale*moon,night,"#6c7897");
        p.label("Sun",178,262,21,gold);p.label("Moon",381,262,21,ink);
        p.label("Simulated observer view",320,316,23);
      }};
    }
    if(type==="lunar"){
      const offset=n("offset"), shadow=astro.earthShadow(384400), result=astro.lunarEclipse(offset,1737,shadow);
      const label=result==="none"?"No lunar eclipse":result[0].toUpperCase()+result.slice(1)+" lunar eclipse";
      const scale=.0115,x=244,y=155;
      return {text:label+". Moon centre "+fmt(offset)+" km from the shadow axis.",paint:p=>{
        p.ball(x,y,shadow.penumbra*scale,shadow.penumbra*scale,"#9eacbd",blue);
        p.ball(x,y,shadow.umbra*scale,shadow.umbra*scale,night,blue);
        p.ball(x+offset*scale,y,1737*scale,1737*scale,result==="total"?"#b9654a":grey,ink);
        p.label("Penumbra and umbra",244,49,21);p.label("Atmospheric colour is illustrative",324,315,21);
      }};
    }
    if(type==="node"){
      const turn=n("turn"), tilt=n("tilt"), beta=astro.orbitalLatitude(turn,tilt);
      return {text:"Orbital latitude "+fmt(beta)+"°. "+(Math.abs(beta)<.15?"Near the orbit plane. The phase must also be new or full.":"Above or below the reference plane, so alignment can miss."),paint:p=>{
        p.line([[58,168],[582,168]],blue,2);
        const profile=Array.from({length:101},(_,i)=>[59+i*5.22,168-9*astro.orbitalLatitude(i*3.6,tilt)]);
        p.line(profile,teal,4);
        p.ball(59+turn*522/360,168-9*beta,9,9,blaze,ink);
        [59,320,581].forEach(x=>p.ball(x,168,4,4,ink));
        p.label("Earth orbit plane",321,42,22);p.label("Nodes at nominal 0° and 180°",321,302,21);
      }};
    }
    if(type==="scale"){
      const distance=n("distance")*1000;
      const moon=astro.angularDiameter(3474,distance), sun=astro.angularDiameter(1392680,149597870);
      return {text:"Moon angular diameter "+fmt(moon)+"°. Sun angular diameter "+fmt(sun)+"°. The drawings compare apparent sizes.",paint:p=>{
        p.ball(185,157,moon*108,moon*108,grey,ink);p.ball(462,157,sun*108,sun*108,blaze,gold);
        p.label("Moon at "+fmt(distance)+" km",185,278,19);p.label("Sun near average distance",462,278,19);
      }};
    }
    if(type==="stars"){
      const time=n("hour"), a=rad(time*15.041);
      const dipper=[[155,0],[136,13],[114,22],[87,19],[72,36],[89,54],[108,42],[87,19]];
      return {text:"After "+time+" model hours, the pattern appears turned by roughly "+fmt(time*15.04)+"° around the northern sky pole.",paint:p=>{
        p.ball(316,166,137,137,night,blue);p.ball(316,166,5,5,"#f3d187");p.label("Pole",316,152,14,"#fff");
        const path=dipper.map(([x,y])=>[316+.7*(x*Math.cos(a)+y*Math.sin(a)),166+.7*(-x*Math.sin(a)+y*Math.cos(a))]);
        path.forEach(([x,y],i)=>{if(i)p.line([path[i-1],[x,y]],"#a5bed6",2);p.ball(x,y,4,4,"#f4e5bb");});
        p.label("Apparent motion relative to the north sky pole",320,326,21);
      }};
    }
    return {text:rows[stage].join(". ")};
  }


  function download(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type:"text/plain" }));
    const link=document.createElement("a");link.download=name;link.href=url;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function init(panel) {
    const id=panel.id.slice(5), [, ,type,rows]=window.EarthSpaceTools[id];
    const form=$("form",panel), live=$(".ground-live",panel), status=$("[role=status]",panel);
    const canvas=$("canvas",panel), work=$(".discovery-work",panel);
    const inputs=form.elements, stageInput=inputs.namedItem("stage");
    const atlas=$(".animal-atlas",panel);
    let picture, request=0, nextFrame=0, rover=[0,3], steps=0;
    const playField={spin:"hour",season:"orbit",phase:"turn",calendar:"days",sync:"turn",node:"turn",tide:"turn",stars:"hour"}[type];
    const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
    const say=message=>{ if(status.textContent!==message)status.textContent=message; };
    function stop(){cancelAnimationFrame(request);request=0;}
    function draw(){
      if(panel.open&&canvas&&picture)picture(surface(canvas));
    }
    const obstacles=new Set(["1,2","2,2","3,1","4,3"]);
    function roverMap(p){
      for(let row=0;row<4;row++)for(let c=0;c<6;c++){
        const x=154+c*58,y=54+row*61, blocked=obstacles.has(c+","+row);
        p.box(x,y,51,53,blocked?"#85919d":"#dce6e6",7,blue);
        if(blocked)p.label("×",x+25,y+36,28,ink);
        if(c===5&&row===0)p.label("★",x+25,y+37,27,teal);
      }
      p.ball(179+rover[0]*58,80+rover[1]*61,17,17,"#a45c19",ink);
      p.label("× boulder · ★ sample site",320,318,20);
    }
    function render(){
      if(type==="quiz"||type==="notebook")return;
      $$("[data-reading]",form).forEach(output=>{output.value=inputs.namedItem(output.dataset.reading).value;});
      const stage=stageInput?Number(stageInput.value):0;
      if(type==="atlas"){
        const [name,meaning,file]=rows[stage], img=$("img",atlas), link=$("a",atlas);
        say(name+". "+meaning);
        const url="/cbse-study-material/class-7/images/science/chapter-12-space-diagrams/"+file+".webp";
        atlas.hidden=false;
        if(link.getAttribute("href")!==url){link.href=url;img.src=url;img.alt="Illustrated view of "+name;}
        return;
      }
      if(type==="rover"){
        picture=roverMap;draw();
        say(rover[0]===5&&rover[1]===0?"Sample site reached in "+steps+" moves.":"Rover in column "+(rover[0]+1)+", row "+(rover[1]+1)+". Choose a direction.");
        return;
      }
      const result=observe(id,type,form,rows,stage);picture=result.paint;say(result.text);draw();
    }
    function tick(now){
      if(now>=nextFrame){
        nextFrame=now+220;
        const field=inputs.namedItem(playField);
        const min=Number(field.min),max=Number(field.max);
        const increment=playField==="days"?1:Math.max(1,Number(field.step));
        const next=Number(field.value)+increment;
        field.value=next>max?min:next;
        render();
      }
      request=requestAnimationFrame(tick);
    }
    let level=0, solved=false;
    function question(){
      const target=$("[data-quiz]",panel), row=rows[level];
      target.replaceChildren();
      if(!row){target.textContent="All "+rows.length+" challenges complete."; return;}
      const [text,...options]=row, label=document.createElement("label"), select=document.createElement("select");
      select.name="answer"; label.textContent=text+" ";
      const choices=options.slice(0,3).map((choice,i)=>new Option(choice,String(i)));
      const offset=(level+1)%choices.length;
      select.append(new Option("Choose an answer",""),...choices.slice(offset),...choices.slice(0,offset));
      label.append(select);target.append(label);
    }
    function quiz(action){
      const row=rows[level];
      if(action==="reset"){level=0;solved=false;question();say("Challenge restarted.");return;}
      if(!row){say("All challenges complete.");return;}
      if(action==="hint")say(row[4]);
      if(action==="check"){
        solved=inputs.namedItem("answer").value==="0";
        say(solved?"Correct. "+row[4]:"Try again or use the hint.");
      }
      if(action==="next"){
        if(id==="escape"&&!solved){say("Solve this lock before advancing.");return;}
        level++;solved=false;question();say(level===rows.length?"All challenges complete.":"Next question.");
      }
    }
    const bookKey="vyasa-class7-earth-notebook";
    const notes=$$("textarea",form);
    function notebook(action){
      const data=notes.map(field=>field.value);
      if(!data.some(line=>line.trim())){say("Enter an observation first.");return;}
      const text=data.map((line,i)=>notes[i].parentElement.firstChild.textContent+"\n"+line).join("\n\n");
      if(action==="save"){
        try{localStorage.setItem(bookKey,JSON.stringify(data));say("Record saved in this browser.");}
        catch{say("Browser storage is unavailable. Download your record.");}
      }
      if(action==="export")download("moon-observation.txt",text);
      if(action==="print"){
        const pre=document.createElement("pre");pre.className="time-print-record";pre.textContent=text;
        document.body.append(pre);document.body.classList.add("time-printing");
        try{window.print();}finally{pre.remove();document.body.classList.remove("time-printing");}
      }
    }
    function action(name){
      if(type==="quiz"){quiz(name);return;}
      if(type==="notebook"){notebook(name);return;}
      if(name==="play"){
        if(reducedMotion.matches){say("Reduced motion is enabled. Use the sliders to step through the model.");return;}
        if(request||!playField)return;
        nextFrame=0;request=requestAnimationFrame(tick);return;
      }
      stop();
      if(name==="reset"){form.reset();rover=[0,3];steps=0;}
      if(type==="rover"&&name!=="reset"){
        const dir={north:[0,-1],east:[1,0],south:[0,1],west:[-1,0]}[name];
        const candidate=[rover[0]+dir[0],rover[1]+dir[1]];
        if(candidate[0]<0||candidate[0]>5||candidate[1]<0||candidate[1]>3||obstacles.has(candidate.join(","))){
          say("Route blocked. Choose another direction.");return;
        }
        rover=candidate;steps++;
      }
      render();
    }
    form.addEventListener("submit",event=>{event.preventDefault();render();});
    form.addEventListener("input",()=>{stop();render();});
    panel.addEventListener("click",event=>{
      const button=event.target.closest("button[data-action]");
      if(button)action(button.dataset.action);
    });
    if(type==="quiz")question();
    if(type==="notebook"){
      try{
        const saved=JSON.parse(localStorage.getItem(bookKey));
        if(Array.isArray(saved))notes.forEach((field,i)=>{field.value=saved[i]||"";});
      }catch{/* Offline record downloads remain available. */}
    }
    const toggle=()=>{if(panel.open){live.hidden=false;render();}else stop();};
    panel.addEventListener("toggle",toggle);toggle();
    if(canvas&&"ResizeObserver" in window)new ResizeObserver(draw).observe(canvas);
  }

  let printDetails=[];
  addEventListener("beforeprint",()=>{
    if(document.body.classList.contains("time-printing"))return;
    printDetails=$$("details.solved-box:not(.ground-tool):not([open]), .ground-question details:not([open])",article);
    printDetails.forEach(details=>{details.open=true;});
  });
  addEventListener("afterprint",()=>{
    printDetails.forEach(details=>{details.open=false;});printDetails=[];
  });
  $$(".ground-tool").forEach(init);
})();
