(() => {
  "use strict";
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const fmt = (value, digits = 3) => Number(value.toFixed(digits)).toLocaleString("en-IN");
  const ink = "#152a4b", teal = "#08756e", gold = "#936019", blue = "#285bb0";
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const article = $(".ground-notes");
  const dialog = $(".ground-dialog");
  article.addEventListener("click", event => {
    const imageLink = event.target.closest(".ground-figure a, [data-anatomy-image]");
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
  $$(".ground-hero-links [data-open-tool]").forEach(link => link.addEventListener("click", () => { $(link.hash).open = true; }));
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

  const progressKey = "vyasa-class7-animal-progress";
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
    return { line, label, ball, box, arrow, curve };
  }
  const rose = "#a53254", softRose = "#d77890", paleRose = "#f7cbd3", leaf = "#147c69";
  const assets = "/cbse-study-material/class-7/images/science/chapter-09-animal-diagrams/";
  const stateCount = (type, rows) => type === "path" || type === "integrated" ? Math.max(1, rows.length - 1) : 1;
  function pathway(p, rows, stage, fraction) {
    const positions = rows.map((_, i) => i % 2 ? [450, 71 + Math.floor(i / 2) * 92] : [190, 71 + Math.floor(i / 2) * 92]);
    positions.forEach(([x, y], i) => {
      if (i < positions.length - 1) {
        const [nx, ny] = positions[i + 1];
        const adjust = x > nx ? -1 : 1;
        if (ny === y) p.arrow([x+111*adjust,y], [nx-111*adjust,ny], blue);
        else p.arrow([x-69,y+28],[nx+83,ny-28], blue);
      }
      p.box(x - 106, y - 25, 212, 50, i === stage ? teal : "#dbeaf4");
      p.label(rows[i][0], x, y + 6, 18, i === stage ? "#fff" : ink);
    });
    const [x,y] = positions[stage];
    p.ball(x - 91 + 180 * fraction, y + 31, 5, 5, gold);
  }
  function photo(panel, filename, x, y) {
    const frame = $(".animal-atlas", panel);
    if (!frame) return;
    frame.hidden = !filename;
    if (!filename) return;
    const image = $("img", frame), marker = $(".animal-marker", frame);
    const alt = {
      digestive:"Human abdomen showing the oesophagus, stomach and intestines",
      lungs:"Human trachea, bronchi, lungs and diaphragm",
      teeth:"Human upper and lower teeth viewed from the front",
      alveoli:"Magnified alveoli and blood vessels",
      villi:"Magnified intestinal villi and blood and lymph vessels"
    }[filename];
    const link = $("a", frame), url = assets + filename + ".webp";
    if (link.getAttribute("href") !== url) { link.href = url; image.src = url; image.alt = alt; }
    marker.hidden = !x || !y;
    if (!marker.hidden) {
      marker.style.left = x + "%"; marker.style.top = y + "%";
    }
  }
  function frame(type, p, rows, stage, phase, elapsed) {
    const pulse = phase;
    if (type === "path" || type === "integrated") {
      pathway(p, rows, stage, pulse); return;
    }
    if (type === "starch" || type === "carbon") {
      const starch = type === "starch";
      const dark = starch && pulse > .25;
      const cloudyB = !starch && stage === 1 && pulse > .28;
      ["A", "B"].forEach((name, i) => {
        const x = 205 + i * 230;
        p.box(x-47,80,94,165,"#f8fdff",23,blue);
        const fill = starch ? (dark && !(i === 1 && stage === 1) ? "#203156" : "#bf8032")
          : i === 1 && cloudyB ? "#eef0db" : "#b5dce7";
        p.box(x-40,148,80,90,fill,17);
        p.label("Tube " + name,x,63);
        p.label(starch ? (dark ? i === 1 && stage === 1 ? "Lighter starch reaction" : "Blue-black" : "Before iodine") :
          (i === 1 && cloudyB ? "Cloudy" : "Clear"), x,280,19);
      });
      return;
    }
    if (type === "peristalsis") {
      const x = 126 + pulse * 370;
      const a = [[59,117],[x-61,117],[x-22,151],[x+21,117],[581,117]];
      const b = a.map(([px,py])=>[px,340-py]);
      p.curve(a[0],a[1],a[2],softRose,16);p.curve(a[2],a[3],a[4],softRose,16);
      p.curve(b[0],b[1],b[2],softRose,16);p.curve(b[2],b[3],b[4],softRose,16);
      p.ball(x+30,170,21,16,gold);
      p.arrow([80,260],[540,260],teal);
      p.label("Toward the stomach",320,300);
      return;
    }
    if (type === "stomach") {
      p.box(309,45,31,88,softRose,14);
      p.ball(330,182,137,93,paleRose,rose);
      p.curve([195,190],[136,206],[142,251],rose,13);
      if (stage === 2) p.curve([206,171],[305,230],[442,158],teal,8);
      for(let i=0;i<7;i++){
        const angle = (i * 2 * Math.PI / 7) + pulse * 2 * Math.PI;
        p.ball(330 + 67*Math.cos(angle),182+45*Math.sin(angle),8,8,stage===1?teal:gold);
      }
      p.label(rows[stage][0],320,303);
      return;
    }
    if (type === "bile") {
      const change = stage === 1 && pulse > .15;
      if(change){
        for(let i=0;i<16;i++)p.ball(198+i%4*81,100+Math.floor(i/4)*46,17,17,"#d99736",gold);
      } else {
        p.ball(231,166,48,48,"#d99736",gold);p.ball(409,166,48,48,"#d99736",gold);
      }
      p.label(change?"Smaller droplets · more exposed area":"Large droplets",320,305);
      return;
    }
    if(type === "villus"){
      p.box(190,55,260,235,"#fff4ec",35,softRose);
      p.curve([281,263],[226,110],[320,88],rose,10);p.curve([320,88],[415,110],[359,263],blue,10);
      p.line([[320,260],[320,114]],leaf,8);
      const lymph = stage===2;
      const endX = lymph ? 320 : 370;
      p.arrow([505,145],[endX+12,145],lymph?leaf:blue);
      p.ball(505+(endX-505)*pulse,145,8,8,lymph?leaf:blue);
      p.label(lymph?"Toward lymph vessel":"Toward nearby capillary",320,318);
      return;
    }
    if (type === "breath" || type === "bottle") {
      const expansion=stage===0?pulse:1-pulse;
      const edge=type==="bottle"?0:expansion*27;
      p.box(145-edge,78,350+2*edge,200,"#f5fbff",22,ink);
      p.line([[320,43],[320,112],[247,149]],teal,12); p.line([[320,112],[393,149]],teal,12);
      p.ball(244-edge/2,179,48+expansion*24,54+expansion*19,paleRose,rose);
      p.ball(396+edge/2,179,48+expansion*24,54+expansion*19,paleRose,rose);
      p.curve([151-edge,269],[320,207+expansion*85],[489+edge,269],blue,7);
      const a=[320,22], b=[320,74];
      p.arrow(stage===0?a:b,stage===0?b:a,ink);
      p.label(stage===0?"Air enters":"Air leaves",500,53,20);
      p.label(type==="bottle"?"Flexible membrane":"Diaphragm",320,318,22,blue);
      return;
    }
    if (type === "exchange") {
      p.ball(194,165,102,83,"#c6e8ed",teal);
      p.box(363,87,186,155,paleRose,24,rose);
      p.label("Alveolar air",196,61); p.label("Capillary blood",452,61);
      const x1=271,x2=390;
      const colour=stage===0?teal:rose;
      p.arrow(stage===0?[x1,165]:[x2,165],stage===0?[x2,165]:[x1,165],colour);
      p.ball(stage===0?x1+(x2-x1)*pulse:x2-(x2-x1)*pulse,165,8,8,colour);
      p.label(stage===0?"Oxygen → blood":"Carbon dioxide → air",320,291,25,colour);
      return;
    }
    if (type === "gills") {
      p.box(48,85,548,145,"#c3e8f1",27);
      for(let i=0;i<6;i++) p.curve([252+i*22,114],[227+i*22,162],[252+i*22,204],rose,6);
      p.arrow([74,70],[559,70],blue);
      p.label("Water through gills",320,54,21);
      if(stage===0) p.ball(92+448*pulse,164,9,9,blue);
      else {
        const from=stage===1?179:360,to=stage===1?360:179;
        p.arrow([from,234],[to,234],stage===1?teal:rose);
        p.ball(from+(to-from)*pulse,234,7,7,stage===1?teal:rose);
      }
      p.label(["Water passes between the gill surfaces","Oxygen: water → blood","Carbon dioxide: blood → water"][stage],320,294,24);
    }
  }

  function download(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type:"text/plain" }));
    const link=document.createElement("a");link.download=name;link.href=url;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function init(panel) {
    const id=panel.id.slice(5), [, ,type,rows]=window.AnimalPhysiologyTools[id];
    const form=$("form",panel), live=$(".ground-live",panel), status=$("[role=status]",panel);
    const canvas=$("canvas",panel), work=$(".discovery-work",panel);
    const inputs=form.elements, stageInput=inputs.namedItem("stage");
    let stage=0, phase=type==="breath"||type==="bottle"?0:1, request=0, last=0;
    const say=message=>{ if(status.textContent!==message)status.textContent=message; };
    const draw=()=>{ if(panel.open&&canvas)frame(type,surface(canvas),rows,stage,phase); };
    function stop(){cancelAnimationFrame(request);request=0;last=0;}
    function render(){
      if(type==="quiz"||type==="notebook")return;
      if(type==="rate"){
        if(!form.checkValidity()){say("Use whole-number counts and a duration from 5 to 120 seconds.");return;}
        const seconds=inputs.namedItem("seconds").valueAsNumber;
        const rest=inputs.namedItem("rest").valueAsNumber*60/seconds;
        const active=inputs.namedItem("active").valueAsNumber*60/seconds;
        say("Rest: "+fmt(rest,1)+" breaths/min. After activity: "+fmt(active,1)+" breaths/min.");
        work.textContent="Rate = count × 60 ÷ "+seconds+" s. Use similar counting conditions when comparing.";
        return;
      }
      if(type==="compare"){
        const [title,info]=rows[stage];
        const [other,explanation]=rows[Number(inputs.namedItem("other").value)];
        say(title+" compared with "+other+".");
        work.replaceChildren(...[[title,info],[other,explanation]].map(([name,description])=>{
          const p=document.createElement("p");p.textContent=name+" · "+description;return p;
        }));
        return;
      }
      const [title,explanation,image,x,y]=rows[stage];
      say(title+". "+explanation);
      if(type==="atlas") photo(panel,image,x,y);
      if(type==="villus") photo(panel,"villi");
      if(type==="path"||type==="integrated") work.textContent="Stage "+(stage+1)+" of "+rows.length+".";
      if(type==="starch"&&phase>.25) work.textContent=stage===1?"A is blue-black. B is lighter.":"A and B are blue-black.";
      else if(type==="starch") work.textContent="Observe the starting sample and then its iodine reaction.";
      if(type==="carbon") work.textContent=stage===1&&phase>.28?"B, exhaled air, clouds before A.":"Both tubes are visually clear at this model time.";
      draw();
    }
    function animate(now){
      if(!last)last=now;
      phase=Math.min(1,phase+(now-last)/1600);last=now;draw();
      if(phase<1){request=requestAnimationFrame(animate);return;}
      stop(); render();
      if((type==="path"||type==="integrated")&&stage<stateCount(type,rows)){
        stage++;stageInput.value=stage;phase=0;render();request=requestAnimationFrame(animate);
      }
    }
    function advance(){
      stop();
      if(type==="path"||type==="integrated"){stage=(stage+1)%rows.length;stageInput.value=stage;phase=1;}
      else {
        if(phase===1 && ["breath","bottle"].includes(type)){stage=(stage+1)%rows.length;stageInput.value=stage;phase=0;}
        phase=Math.min(1,(phase===1?0:phase)+.5);
      }
      render();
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
    const bookKey="vyasa-class7-animal-notebook";
    const notes=$$("textarea",form);
    function notebook(action){
      const data=notes.map(field=>field.value);
      if(!data.some(line=>line.trim())){say("Enter an observation first.");return;}
      const text=data.map((line,i)=>notes[i].parentElement.firstChild.textContent+"\n"+line).join("\n\n");
      if(action==="save"){
        try{localStorage.setItem(bookKey,JSON.stringify(data));say("Record saved in this browser.");}
        catch{say("Browser storage is unavailable. Download your record.");}
      }
      if(action==="export")download("life-processes-observation.txt",text);
      if(action==="print"){
        const pre=document.createElement("pre");pre.className="time-print-record";pre.textContent=text;
        document.body.append(pre);document.body.classList.add("time-printing");
        try{window.print();}finally{pre.remove();document.body.classList.remove("time-printing");}
      }
    }
    function action(name){
      if(type==="quiz"){quiz(name);return;}
      if(type==="notebook"){notebook(name);return;}
      if(name==="pause"){stop();render();return;}
      if(name==="reset"){stop();stage=0; if(stageInput)stageInput.value=0;phase=0;render();return;}
      if(name==="step"){advance();return;}
      if(name==="start"){
        if(reducedMotion.matches){say("Reduced motion is enabled. Choose Advance to step through the model.");return;}
        if(!request){if(phase>=1)phase=0;request=requestAnimationFrame(animate);}
        return;
      }
      render();
    }
    form.addEventListener("submit",event=>{event.preventDefault();action("calculate");});
    form.addEventListener("input",()=>{
      if(type==="notebook"||type==="quiz")return;
      stop();stage=stageInput?Number(stageInput.value):0;
      phase=["breath","bottle"].includes(type)?0:1;render();
    });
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
