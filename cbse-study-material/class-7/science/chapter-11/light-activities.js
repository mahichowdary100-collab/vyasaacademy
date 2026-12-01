(() => {
  "use strict";
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const ink = "#152a4b", teal = "#08756e", gold = "#936019", blue = "#285bb0", green="#11764b";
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

  const progressKey = "vyasa-class7-light-progress";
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
  const optics=window.OpticsGeometry;
  const amber="#a96114", violet="#654390", shade="#233656";
  const fmt=value=>Number(value.toFixed(2)).toLocaleString("en-IN");
  const rad=degrees=>degrees*Math.PI/180;
  function observe(id,type,form,rows,stage) {
    const n=name=>Number(form.elements.namedItem(name).value);
    const variant=rows[stage]||[];
    if(type==="aperture"||type==="tube"){
      const centres=type==="tube"?[0,stage*59,0]:[0,n("offset"),0];
      const cards=centres.map((center,index)=>({x:160+index*130,center,half:5}));
      const result=optics.apertures([36,0],[1,0],cards);
      return { text:result.clear?"The straight ray reaches the viewer.":"The direct path is blocked at an opaque card or tube wall.", paint:p=>{
        if(type==="tube"){
          p.line([[100,124],[238,124],[288,124+centres[1]],[356,124+centres[1]],[410,124],[540,124]],blue,5);
          p.line([[100,176],[238,176],[288,176+centres[1]],[356,176+centres[1]],[410,176],[540,176]],blue,5);
        } else cards.forEach(({x,center,half})=>{
          p.line([[x,66],[x,150+center-half]],ink,14);p.line([[x,150+center+half],[x,240]],ink,14);
        });
        p.ball(37,150,12,12,amber);p.arrow([53,150],[result.blockedAt?.[0]??570,150],amber);
        p.label("Source",55,275,18);p.label("Viewer",575,275,18);
      }};
    }
    if(["shadow","multi","soft"].includes(type)){
      const object=n("object"), screen=n("screen"), half=n("height")/2;
      if(screen<object)return {text:"Set the screen distance at or beyond the object distance."};
      const offsets=["multi","soft"].includes(type)?[-n("spacing")/2,n("spacing")/2]:[0];
      const projections=offsets.map(y=>optics.shadow(y,object,screen,-half,half));
      const extended=type==="soft"?optics.extendedShadow(n("spacing")/2,object,screen,-half,half):null;
      const extents=extended?[...extended.outer]:projections.flat();
      const scale=Math.min(4,115/Math.max(1,half,...extents.map(Math.abs),...offsets.map(Math.abs),type==="soft"?n("spacing")/2:0));
      const x=value=>48+value/screen*495, y=value=>164+value*scale;
      const magnification=screen/object;
      const overlap=type==="multi"?[Math.max(...projections.map(span=>span[0])),Math.min(...projections.map(span=>span[1]))]:null;
      const both=overlap?Math.max(0,overlap[1]-overlap[0]):0;
      const result=type==="soft"?
        "Full shadow "+(extended.full?fmt(extended.full[1]-extended.full[0])+" cm.":"has no positive width.")+
          " Outer span "+fmt(extended.outer[1]-extended.outer[0])+" cm.":
        "Each point-source projection is "+fmt(n("height")*magnification)+" cm tall. Scale ×"+fmt(magnification)+"."+
        (overlap?" Region blocked from both lights: "+fmt(both)+" cm.":"");
      return {text:result,paint:p=>{
        p.line([[x(screen),45],[x(screen),285]],blue,7);p.line([[x(object),y(-half)],[x(object),y(half)]],ink,10);
        if(extended){
          p.line([[x(screen),y(extended.outer[0])],[x(screen),y(extended.outer[1])]],"#859ab3",18);
          if(extended.full)p.line([[x(screen),y(extended.full[0])],[x(screen),y(extended.full[1])]],shade,18);
        }
        offsets.forEach((offset,i)=>{
          const color=i?violet:amber;
          p.ball(x(0),y(offset),7,7,color);
          p.arrow([x(0),y(offset)],[x(screen),y(projections[i][0])],color);
          p.arrow([x(0),y(offset)],[x(screen),y(projections[i][1])],color);
          if(!extended)p.line([[x(screen)+i*9,y(projections[i][0])],[x(screen)+i*9,y(projections[i][1])]],shade,7);
        });
        if(extended)p.line([[x(0),y(-n("spacing")/2)],[x(0),y(n("spacing")/2)]],amber,9);
        if(both>0)p.line([[x(screen)+18,y(overlap[0])],[x(screen)+18,y(overlap[1])]],ink,7);
        p.label("Source",66,312,18);p.label("Opaque object",x(object),39,18);p.label("Screen",550,312,18);
      }};
    }
    if(type==="sun"){
      const elevation=n("elevation"), length=100/Math.tan(rad(elevation));
      const scale=Math.min(1.55,320/length);
      return {text:"For a 1 m pole, shadow ≈ "+fmt(length/100)+" m at "+elevation+"° solar elevation.",paint:p=>{
        const base=[211,271], tip=[base[0],base[1]-100*scale], end=[base[0]+length*scale,base[1]];
        p.line([[48,271],[597,271]],blue,4);p.line([base,tip],ink,7);
        const direction=[Math.cos(rad(elevation)),Math.sin(rad(elevation))];
        p.arrow([tip[0]-38*direction[0],tip[1]-38*direction[1]],end,amber);
        p.line([base,end],shade,9);
        p.label("Ground projection",382,312,23);
      }};
    }
    if(type==="shape"){
      const rotation=n("turn"), perspective=rad(rotation), width=78, height=132*Math.cos(perspective)+width*Math.sin(perspective);
      return {text:"At "+rotation+"°, the bounding height is "+fmt(height)+" model units. A 90° end view is circular.",paint:p=>{
        p.box(225,52,190,235,"#e3e9ee");
        const end=Math.sin(perspective), cap=width/2*end, cy=168;
        p.box(320-width/2,cy-height/2,width,height,shade,Math.max(.1,cap));
        p.label(rotation===90?"End-on circle":rotation===0?"Side-on outline":"Oblique silhouette",320,320,23);
      }};
    }
    if(["reflection","target","surfaces"].includes(type)){
      const angle=type==="surfaces"?35:n("angle"), a=rad(angle), incoming=[Math.sin(a),Math.cos(a)];
      const normals=type==="surfaces"&&stage===1?[-32,0,32].map(t=>[Math.sin(rad(t)),-Math.cos(rad(t))]):[[0,-1]];
      const base=[320,255], mirror=[[80,255],[560,255]];
      const edge=[320-incoming[0]*180,255-incoming[1]*180];
      const at=optics.raySegment(edge,incoming,...mirror);
      const result=optics.vectorReflection(incoming,normals[0]);
      const target=at&&optics.raySegment(at.point,result,[0,112],[640,112]);
      const hit=Boolean(target&&Math.abs(target.point[0]-463)<=18);
      return {text:type==="surfaces"?variant[0]+". "+variant[1]:
        (type==="target"?(hit?"Target reached. ":"Adjust the angle to reach the target. "):"")+"Incidence "+angle+"°. Reflection "+angle+"° from the normal.",paint:p=>{
        p.line(mirror,blue,7);p.line([base,[320,62]],"#657988",2);
        if(at) {
          p.arrow(edge,at.point,amber);
          normals.forEach(normal=>{const d=optics.vectorReflection(incoming,normal);p.arrow(base,[320+172*d[0],255+172*d[1]],teal);});
        }
        if(type==="target"){p.ball(463,112,18,18,"#f0bd77",amber); if(hit)p.arrow(base,target.point,teal);}
        p.label("Normal",320,44,19);p.label("Mirror",320,294,22);
      }};
    }
    if(type==="mirror"){
      const distance=n("distance"), eyeY=n("eye"), mirror=320;
      const object=[mirror-distance*2.25,123], eye=[82,eyeY], virtual=optics.imagePoint(object,mirror);
      const hit=optics.mirrorView(object,eye,mirror,110,219);
      return {text:"Image distance "+distance+" cm behind the mirror. "+(hit?"Reflected light reaches the eye.":"The ray would miss the finite mirror from this eye position."),paint:p=>{
        p.line([[mirror,109],[mirror,219]],blue,9);
        p.arrow([object[0],216],object,green);
        p.arrow([virtual[0],216],virtual,"#8495a9");
        p.ball(...eye,7,7,amber);
        if(hit){p.arrow(object,hit.point,amber);p.arrow(hit.point,eye,teal);
          for(let i=0;i<6;i++){
            const t=i/6,u=(i+.55)/6;
            p.line([[mirror+(virtual[0]-mirror)*t,hit.point[1]+(virtual[1]-hit.point[1])*t],[mirror+(virtual[0]-mirror)*u,hit.point[1]+(virtual[1]-hit.point[1])*u]],"#75879d",2);
          }
        }
        p.label("Object",object[0],251,18);p.label("Virtual image",virtual[0],251,18);
        p.label("Eye",82,303,18);p.label("Object and image are "+distance+" cm from the mirror",320,325,18);
      }};
    }
    if(type==="camera"){
      const distance=n("distance"), screen=n("screen"), aperture=n("aperture"), image=optics.pinhole(12,distance,screen);
      const scale=Math.min(4,120/Math.max(12,Math.abs(image)));
      const lx=62, centre=lx+distance/(distance+screen)*480, end=542, mid=153;
      const offset=12*scale, imageOffset=image*scale;
      return {text:"Inverted image of a 12 cm target: "+fmt(Math.abs(image))+" cm tall. "+(aperture>3?"Larger openings may blur.":"A small opening admits less light."),paint:p=>{
        p.line([[centre,38],[centre,mid-5]],ink,8);p.line([[centre,mid+5],[centre,271]],ink,8);
        p.line([[end,37],[end,270]],blue,8);
        p.arrow([lx,mid],[lx,mid-offset],teal);p.arrow([end,mid],[end,mid-imageOffset],violet);
        p.arrow([lx,mid-offset],[centre,mid],amber);p.arrow([centre,mid],[end,mid-imageOffset],amber);
        p.label("Object",lx,299,17);p.label("Hole",centre,303,17);p.label("Screen",end,299,17);
      }};
    }
    if(type==="periscope"){
      const upper=n("upper"), lower=n("lower"), side=n("side");
      const result=optics.periscope(upper,lower,side);
      return {text:result.reached?"Two reflections reach the "+(side===1?"right":"left")+" viewing opening.":"The ray misses the viewing opening. Reflections before stopping: "+result.reflections+".",paint:p=>{
        const point=([x,y])=>[320+x*107,82+y*47];
        [upper,lower].forEach((angle,i)=>{
          const a=rad(angle),dx=Math.cos(a)*.65,dy=Math.sin(a)*.65;
          p.line([point([-dx,i*4-dy]),point([dx,i*4+dy])],blue,10);
        });
        p.box(side===1?520:100,252,22,37,"#acd2de",4);
        result.points.slice(1).forEach((end,i)=>p.arrow(point(result.points[i]),point(end),amber));
        p.label("Entrance",105,52,18);p.label("Viewing opening",side===1?527:107,318,18);
      }};
    }
    if(type==="wedge"){
      const angle=n("wedge"), amount=n("turn");
      const turn=rad(angle)*amount/100;
      const copies=optics.wedgeCopies([Math.cos(turn),Math.sin(turn)],angle);
      return {text:copies.length+" plotted positions before coincident copies are counted once. At a boundary some copies overlap.",paint:p=>{
        p.ball(320,163,119,119,"#d8ebef",blue);
        p.line([[320,163],[428,163]],teal,2);
        p.line([[320,163],[320+108*Math.cos(rad(angle)),163+108*Math.sin(rad(angle))]],teal,2);
        copies.forEach(([x,y],i)=>p.ball(320+x*91,163+y*91,8,8,i===0?amber:violet));
        p.label("Actual piece in amber · reflected copies in violet",320,315,20);
      }};
    }
    if(type==="letters")return {text:"Plane-mirror counterpart of "+variant[0]+". Symmetric letters can keep their individual shapes.",word:variant[0]};
    if(type==="visibility"||type==="lighting"){
      return {text:variant[0]+". "+variant[1],paint:p=>{
        const visible=type==="visibility"?(id==="dark"?stage===0:stage!==2):true;
        p.ball(90,150,19,19,visible?amber:"#78909c");p.ball(525,150,22,22,blue);
        if(visible) p.arrow([117,150],[493,150],amber);
        if(id==="materials"){
          p.box(300,91,26,117,["#b4e3ef","#aae0d6",shade][stage],3);
          if(stage===1)for(const offset of [-35,-17,17,35])p.arrow([327,150],[475,150+offset],blue);
          if(stage===2)p.arrow([114,150],[295,150],amber);
        }
        if(type==="lighting"){
          p.arrow([94,173],[282,264],amber);p.arrow([116,168],[469,264],amber);
          if(stage===1)p.arrow([115,133],[445,39],amber);
          p.line([[77,273],[575,273]],ink,4);
        }
        p.label(variant[0],320,322,22);
      }};
    }
    return {text:variant[0]+". "+variant[1]};
  }


  function download(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type:"text/plain" }));
    const link=document.createElement("a");link.download=name;link.href=url;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function init(panel) {
    const id=panel.id.slice(5), [, ,type,rows]=window.LightOpticsTools[id];
    const form=$("form",panel), live=$(".ground-live",panel), status=$("[role=status]",panel);
    const canvas=$("canvas",panel), work=$(".discovery-work",panel);
    const inputs=form.elements, stageInput=inputs.namedItem("stage");
    const atlas=$(".animal-atlas",panel);
    let painting, request=0, started=0, phase=null;
    const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
    function stop(){cancelAnimationFrame(request);request=0;phase=null;}
    const say=message=>{ if(status.textContent!==message)status.textContent=message; };
    const draw=()=>{
      if(!panel.open||!canvas)return;
      const p=surface(canvas);
      if(painting){
        if(phase===null){painting(p);return;}
        const segments=[], arrow=p.arrow;
        p.arrow=(a,b,color)=>{arrow(a,b,color);segments.push([a,b,color,Math.hypot(b[0]-a[0],b[1]-a[1])]);};
        painting(p);
        let travel=phase*segments.reduce((total,segment)=>total+segment[3],0);
        for(const [a,b,color,length] of segments){
          if(length>0 && travel<=length){
            const t=travel/length;
            p.ball(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),6,6,"#fff",color);
            break;
          }
          travel-=length;
        }
      }
      else p.label("Adjust the setup to trace the rays.",320,174);
    };
    function render(){
      if(type==="quiz"||type==="notebook")return;
      if(!form.checkValidity()){painting=null;say("Enter whole numbers within the ranges shown.");draw();return;}
      const stage=stageInput?Number(stageInput.value):0;
      if(type==="atlas"){
        const [name,meaning,file]=rows[stage], img=$("img",atlas), link=$("a",atlas);
        say(name+". "+meaning);
        const url="/cbse-study-material/class-7/images/science/chapter-11-optics-diagrams/"+file+".webp";
        atlas.hidden=false;
        if(link.getAttribute("href")!==url){link.href=url;img.src=url;img.alt="Optics illustration for "+name;}
        return;
      }
      const result=observe(id,type,form,rows,stage);
      painting=result.paint;
      say(result.text);
      if(type==="letters"){
        const label=document.createElement("span");
        label.textContent=result.word;label.className="optics-reversed";
        label.setAttribute("aria-label","Horizontally reflected example of "+result.word);
        work.replaceChildren(label);
      }
      draw();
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
    const bookKey="vyasa-class7-light-notebook";
    const notes=$$("textarea",form);
    function notebook(action){
      const data=notes.map(field=>field.value);
      if(!data.some(line=>line.trim())){say("Enter an observation first.");return;}
      const text=data.map((line,i)=>notes[i].parentElement.firstChild.textContent+"\n"+line).join("\n\n");
      if(action==="save"){
        try{localStorage.setItem(bookKey,JSON.stringify(data));say("Record saved in this browser.");}
        catch{say("Browser storage is unavailable. Download your record.");}
      }
      if(action==="export")download("optics-observation.txt",text);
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
        if(reducedMotion.matches){say("Reduced motion is enabled. The diagram shows the ray directions.");return;}
        if(!painting||request)return;
        started=performance.now();
        const animate=now=>{phase=((now-started)%1850)/1850;draw();request=requestAnimationFrame(animate);};
        request=requestAnimationFrame(animate);
        return;
      }
      stop();
      if(name==="reset")form.reset();
      render();
    }
    form.addEventListener("submit",event=>{event.preventDefault();render();});
    form.addEventListener("input",render);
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
