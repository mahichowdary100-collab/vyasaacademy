(() => {
  "use strict";
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const ink = "#152a4b", teal = "#08756e", gold = "#936019", blue = "#285bb0";
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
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

  const progressKey = "vyasa-class7-plant-progress";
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
  const assets = "/cbse-study-material/class-7/images/science/chapter-10-plant-diagrams/";
  const stateCount = (type, rows) => type === "path" ? Math.max(1, rows.length - 1) : 1;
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
      pots:"Bean seedlings in a set of matched pots",
      leaf:"A teaching cutaway of a leaf with several tissue layers",
      stoma:"A simulated microscope view of two guard cells and a pore",
      seeds:"Germinating seeds sending white roots into damp cotton"
    }[filename];
    const link = $("a", frame), url = assets + filename + ".webp";
    if (link.getAttribute("href") !== url) { link.href = url; image.src = url; image.alt = alt; }
    marker.hidden = !x || !y;
    if (!marker.hidden) {
      marker.style.left = x + "%"; marker.style.top = y + "%";
    }
  }
  function plant(p,x,y,scale,colour) {
    p.box(x-44,y,88,59,"#a86946",12);
    p.box(x-50,y-5,100,14,"#7d5036",6);
    const h=85*scale;
    p.line([[x,y],[x,y-h]],leaf,5);
    for(let i=0;i<3;i++){
      const sign=i%2?1:-1, lx=x+sign*(19+scale*17), ly=y-h*(.45+i*.19);
      p.line([[x,ly+13],[lx,ly]],leaf,3);p.ball(lx,ly,15+scale*9,8+scale*4,colour);
    }
  }
  function indexFrom(form,type) {
    const value=name=>Number(form.elements.namedItem(name).value);
    const light=value("light"), water=value("water"), temp=value("temp");
    const warmth=Math.max(0,100-Math.abs(temp-24)*6);
    return Math.round(type==="photo"?Math.min(light,water,warmth,value("co2level")):Math.min(light,water,warmth));
  }
  function frame(type,p,rows,stage,phase,index) {
    if(type==="path") { pathway(p,rows,stage,phase);return; }
    if(type==="photo"){
      p.ball(320,176,83,49,"#207552",leaf);
      p.line([[259,192],[375,153]],"#bee8ce",3);
      p.label("Leaf",320,184,20,"#fff");
      p.arrow([320,59],[320,121],gold); p.label("Light energy",320,38,19,gold);
      const paths=[
        [[64,126],[239,154],"Carbon dioxide",148,103,teal],
        [[64,238],[239,200],"Water",145,264,blue],
        [[404,151],[576,123],"Oxygen",497,104,teal],
        [[403,201],[576,239],"Sugars",491,267,gold]
      ];
      for(const [a,b,label,x,y,color] of paths){
        const active=index>0||a[0]<320;
        p.label(label,x,y,18,active?color:"#52677a");
        if(active)p.arrow(a,b,color);
        if(index>0){
          const t=phase*index/100;
          p.ball(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,6,6,color);
        }
      }
      p.label("Photosynthesis model index: "+index,320,316,20);
      return;
    }
    if(type==="growth"||type==="growth-pots"||type==="garden"){
      const strength=type==="growth"?index/100:[1,.42,.58][stage];
      if(type==="garden")p.box(235,53,170,244,"#caebe3",25,ink);
      if(type==="growth-pots"){
        plant(p,125,230,1,"#228355");plant(p,320,230,.65,"#9d8141");plant(p,515,230,1.05,"#9a893c");
        ["A · Light + water","B · Light + dry","C · Dark + water"].forEach((s,i)=>p.label(s,125+i*195,314,17,i===stage?teal:ink));
        p.arrow([125+195*stage,73],[125+195*stage,111],gold);
      }else{
        plant(p,320,229,.52+strength*(.4+.8*phase),strength>.5?"#248358":"#908649");
        p.label(type==="growth"?"Growth conditions index: "+index:rows[stage][0],320,319,21);
      }
      return;
    }
    if(type==="starch"||type==="cloud"||type==="bubbles"){
      const change=stage===0&&phase>.28, label=type==="starch"?(change?"Blue-black":"Yellow-brown"):type==="cloud"?(change?"Cloudy":"Clear"):(change?"Gas accumulates":"No model bubbles");
      if(type==="starch"){
        p.ball(321,167,132,78,change?"#233b60":"#b0833d",ink);
        p.line([[205,185],[430,147]],"#e8ecba",3);
        p.label(phase<=.28?"Before the virtual test":label,320,295);
      }else{
        p.box(229,64,182,199,"#f5fdff",22,blue);
        p.box(238,113,164,143,type==="cloud"&&change?"#e3e5df":"#a9dde9",18);
        if(type==="bubbles"){
          p.line([[320,241],[320,192],[293,172]],leaf,7);p.line([[320,206],[354,180]],leaf,7);
          if(change)for(let i=0;i<5;i++)p.ball(311+(i%2)*21,181-(phase*105+i*24)%84,7,7,"#f7fdff",blue);
        }
        p.label(label,320,300);
      }
      return;
    }
    if(type==="stoma"){
      const spacing=stage===0?35+phase*10:23;
      p.ball(320-spacing-32,168,61,97,"#4c9d6c",leaf);p.ball(320+spacing+32,168,61,97,"#4c9d6c",leaf);
      p.ball(320,168,Math.max(8,spacing-13),57,"#183c49");
      p.label("Guard cells",320,46);
      p.label(stage===0?"Wider pore":"Narrower pore",320,302,25);
      return;
    }
    if(type==="transport"){
      const upward=rows[stage][0]!=="Storage root", hidden=rows[stage][0]==="Plain water";
      p.box(268,46,105,236,"#b1daca",20,leaf);
      const a=[307,upward?253:69],b=[307,upward?69:253],color=hidden?"#809b9f":rows[stage][0]==="Dyed water"?rose:teal;
      p.arrow(a,b,color);
      if(!hidden)p.ball(307,a[1]+(b[1]-a[1])*phase,10,10,color);
      p.label(upward?"Move toward shoot":"Move toward storage root",320,318,22);
      return;
    }
    if(type==="gas"){
      plant(p,320,224,1.35,"#248358");
      const a=[70,140],b=[251,140],c=[391,140],d=[570,140];
      p.label("CO₂",157,108);p.label("O₂",480,108);
      p.arrow(stage===0?a:b,stage===0?b:a,rose);
      p.arrow(stage===0?c:d,stage===0?d:c,blue);
      p.ball(stage===0?70+181*phase:251-181*phase,140,7,7,rose);
      p.ball(stage===0?391+179*phase:570-179*phase,140,7,7,blue);
      p.label("Net exchange · "+rows[stage][0],320,315,22);
    }
  }



  function download(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type:"text/plain" }));
    const link=document.createElement("a");link.download=name;link.href=url;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function init(panel) {
    const id=panel.id.slice(5), [, ,type,rows]=window.PlantBiologyTools[id];
    const form=$("form",panel), live=$(".ground-live",panel), status=$("[role=status]",panel);
    const canvas=$("canvas",panel), work=$(".discovery-work",panel);
    const inputs=form.elements, stageInput=inputs.namedItem("stage");
    let stage=0, phase=1, request=0, last=0;
    const say=message=>{ if(status.textContent!==message)status.textContent=message; };
    const draw=()=>{ if(panel.open&&canvas&&form.checkValidity())frame(type,surface(canvas),rows,stage,phase,["growth","photo"].includes(type)?indexFrom(form,type):0); };
    function stop(){cancelAnimationFrame(request);request=0;last=0;}
    function render(){
      if(type==="quiz"||type==="notebook")return;
      if(type==="growth"||type==="photo"){
        if(!form.checkValidity()){say("Enter whole numbers within the ranges shown.");return;}
        const index=indexFrom(form,type);
        say((type==="photo"?"Photosynthesis":"Growth conditions")+" model index: "+index+" / 100.");
        work.textContent="The model uses the lowest condition index to illustrate a limiting factor. It does not predict a measured rate or crop yield.";
        draw();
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
      if(type==="path") work.textContent="Stage "+(stage+1)+" of "+rows.length+".";
      if(type==="starch")work.textContent=phase<=.28?"Before the virtual iodine test.":stage===0?"Expected observation: blue-black.":"Expected observation: yellow-brown.";
      if(type==="cloud")work.textContent=stage===0&&phase>.28?"The model sample turns cloudy.":"The model sample remains clear.";
      draw();
    }
    function animate(now){
      if(!last)last=now;
      phase=Math.min(1,phase+(now-last)/1600);last=now;draw();
      if(phase<1){request=requestAnimationFrame(animate);return;}
      stop(); render();
      if((type==="path")&&stage<stateCount(type,rows)){
        stage++;stageInput.value=stage;phase=0;render();request=requestAnimationFrame(animate);
      }
    }
    function advance(){
      stop();
      if(type==="path"){stage=(stage+1)%rows.length;stageInput.value=stage;phase=1;}
      else {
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
    const bookKey="vyasa-class7-plant-notebook";
    const notes=$$("textarea",form);
    function notebook(action){
      const data=notes.map(field=>field.value);
      if(!data.some(line=>line.trim())){say("Enter an observation first.");return;}
      const text=data.map((line,i)=>notes[i].parentElement.firstChild.textContent+"\n"+line).join("\n\n");
      if(action==="save"){
        try{localStorage.setItem(bookKey,JSON.stringify(data));say("Record saved in this browser.");}
        catch{say("Browser storage is unavailable. Download your record.");}
      }
      if(action==="export")download("plant-observation.txt",text);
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
      if(name==="reset"){stop();stage=0; if(stageInput)stageInput.value=0; form.reset(); phase=0;render();return;}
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
      phase=1;render();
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
