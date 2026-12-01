(() => {
  "use strict";
  const M=window.HeatLessons;
  if(!M)return;
  const $=id=>document.getElementById(id);
  const value=id=>$(id).value;
  const on=(id,event,fn)=>$(id).addEventListener(event,fn);
  const click=(id,fn)=>on(id,"click",fn);


  const feedback=id=>$(id+"-status");
  const say=(id,text)=>{if(feedback(id).textContent!==text)feedback(id).textContent=text;};
  const good="#126443",blue="#2358a7",purple="#6f40a7",teal="#08776d",red="#9f2e43",ink="#1b2e4e",wash="#f8fafc";
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const article=document.querySelector(".ground-notes"),dialog=document.querySelector(".ground-dialog");
  const dialogBox=dialog.querySelector(".ground-dialog-content");
  let redrawZoom=null;
  function openZoom(el,render=null){
    redrawZoom=render;dialogBox.replaceChildren(el);dialog.showModal();
    if(render)render();
  }
  dialog.querySelector("button").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",()=>{redrawZoom=null;dialogBox.replaceChildren();});
  document.querySelector("main").addEventListener("click",event=>{
    const answer=event.target.closest("[data-open-answer]");
    if(answer)document.querySelector(answer.hash).open=true;
    const tool=event.target.closest("[data-open-tool]");
    if(tool)document.querySelector(tool.hash).open=true;
    const link=event.target.closest('a[href$=".png"]');
    if(!link||link.hasAttribute("download")||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!dialog.showModal)return;
    event.preventDefault();
    const image=new Image();image.src=link.href;image.alt=link.querySelector("img").alt;openZoom(image);
  });
  for(const group of document.querySelectorAll(".ground-check,.ground-question")){
    group.addEventListener("click",event=>{
      const choice=event.target.closest("button[data-correct]");
      if(!choice)return;
      const output=group.querySelector("[role=status]"),lesson=group.querySelector("template").content.textContent;
      for(const option of group.querySelectorAll("button[data-correct]"))option.setAttribute("aria-pressed",String(option===choice));
      output.textContent=choice.dataset.correct==="true"?"Correct. "+lesson:"Review the hint, then try again.";
    });
  }
  const key="vyasa-class7-heat-progress-v1";
  let saved={concepts:[],questions:[],best:0};
  try{
    const old=JSON.parse(localStorage.getItem(key));
    if(old&&Array.isArray(old.concepts)&&Array.isArray(old.questions)&&Number.isSafeInteger(old.best))saved=old;
  }catch{/* The chapter works without storage. */}
  function store(){try{localStorage.setItem(key,JSON.stringify(saved));}catch{/* Session progress still works. */}}
  function showProgress(){
    $("ground-completed").textContent=saved.concepts.length+" of 6 studied";
    $("ground-practice-progress").textContent=saved.questions.length+" of 67 questions marked complete.";
  }
  const progressFields=[...article.querySelectorAll("[data-concept],[data-practice]")];
  for(const box of progressFields){
    const type=box.dataset.concept?"concepts":"questions";
    const id=box.dataset.concept||box.dataset.practice;
    box.checked=saved[type].includes(id);box.disabled=false;
    box.addEventListener("change",()=>{
      saved[type]=saved[type].filter(x=>x!==id);
      if(box.checked)saved[type].push(id);
      store();showProgress();
    });
  }
  document.querySelector(".ground-progress").hidden=false;showProgress();
  click("ground-reset",()=>{
    saved={concepts:[],questions:[],best:0};progressFields.forEach(box=>{box.checked=false;});
    store();showProgress();
  });
  const nav=document.querySelector(".ground-navigation");
  const navLinks=[...nav.querySelectorAll('a[href^="#"]')];
  navLinks.forEach(a=>a.addEventListener("click",()=>{nav.querySelector("details").open=false;}));
  let pending=false;
  function scrollUpdate(){
    const rect=article.getBoundingClientRect();
    $("ground-read").value=Math.max(0,Math.min(100,-rect.top*100/Math.max(1,rect.height-innerHeight)));
    let current=navLinks[0];
    for(const a of navLinks){if(document.querySelector(a.hash).getBoundingClientRect().top<=180)current=a;else break;}
    navLinks.forEach(a=>a===current?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current"));
    pending=false;
  }
  addEventListener("scroll",()=>{if(!pending){requestAnimationFrame(scrollUpdate);pending=true;}},{passive:true});
  scrollUpdate();
  if("IntersectionObserver" in window)new IntersectionObserver(([entry])=>entry.target.classList.toggle("is-visible",entry.isIntersecting))
    .observe(document.querySelector(".ground-cover"));

  function pen(ctx){
    function line(a,b,colour=ink,width=3){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke();}
    function text(v,x,y,colour=ink,size=22){ctx.fillStyle=colour;ctx.font="700 "+size+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(v,x,y,555);}
    function box(x,y,w,h,c="#e5edf8",stroke=null){
      if(c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);}
    }
    function dot(x,y,r,c,stroke=null){
      ctx.beginPath();ctx.ellipse(x,y,r,r,0,0,Math.PI*2);
      if(c){ctx.fillStyle=c;ctx.fill();}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
    }
    function poly(points,fill,stroke){ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
    return {line,text,box,dot,poly};
  }
  function drawSurface(canvas,render,t){
    const width=canvas.clientWidth;
    if(!width)return;
    const w=Math.round(width*(devicePixelRatio||1)),h=Math.round(w*370/600);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const ctx=canvas.getContext("2d");
    ctx.setTransform(w/600,0,0,h/370,0,0);ctx.fillStyle=wash;ctx.fillRect(0,0,600,370);
    render(pen(ctx),t);
  }
  function surface(id,render){
    const details=$("tool-"+id),canvas=$(id+"-canvas");
    let t=1,frame=0,zoomDraw;
    const redraw=()=>{
      if(details.open)drawSurface(canvas,render,t);
      if(dialog.open&&redrawZoom===zoomDraw)zoomDraw?.();
    };
    const stop=()=>{cancelAnimationFrame(frame);t=1;redraw();};
    details.addEventListener("toggle",()=>details.open?redraw():stop());
    if("ResizeObserver" in window)new ResizeObserver(redraw).observe(canvas);
    addEventListener("resize",redraw,{passive:true});
    click(id+"-zoom",()=>{
      const el=document.createElement("canvas");el.style.aspectRatio="600 / 370";
      el.setAttribute("role","img");el.setAttribute("aria-label",canvas.getAttribute("aria-label"));el.setAttribute("aria-describedby",id+"-status");
      zoomDraw=()=>drawSurface(el,render,t);openZoom(el,zoomDraw);
    });
    canvas.closest(".ground-live").hidden=false;
    return {redraw,stop,canvas,animate(duration=850,complete=null){
      cancelAnimationFrame(frame);
      if(motion.matches){t=1;redraw();complete?.();return;}
      const started=performance.now();
      const tick=time=>{
        const r=details.getBoundingClientRect();
        if(!details.open||r.top>innerHeight||r.bottom<0){stop();return;}
        t=Math.min(1,(time-started)/duration);redraw();
        if(t<1)frame=requestAnimationFrame(tick);else complete?.();
      };
      t=0;redraw();frame=requestAnimationFrame(tick);
    }};
  }

  const D=M,L={quizzes:D.quiz};
  const work=id=>$(id+"-work");
  const choose=id=>Number(value(id));
  const note=(id,text)=>{work(id).textContent=text;};
  const cold="#266caa",warm="#bf542d",sand="#e8c68e",water="#afdff3",metal="#abbccc",light="#e3f0f7",grey="#5e768c",grass="#467e5d";
  const label=(g,s,x,y,size=17)=>g.text(s,x,y,ink,size);
  function showDownloads(name,url){
    const a=document.createElement("a");a.href=url;a.download=name;a.click();
  }
  function visual(id,render){
    const v=surface(id,render);
    click(id+"-export",()=>{
      const c=document.createElement("canvas");c.width=1800;c.height=1110;
      const ctx=c.getContext("2d");ctx.scale(3,3);ctx.fillStyle=wash;ctx.fillRect(0,0,600,370);
      render(pen(ctx),1);showDownloads("vyasa-heat-"+id+".png",c.toDataURL("image/png"));say(id,"PNG export requested.");
    });
    return v;
  }
  function angle(g,x,y,X,Y,c=teal,t=1){
    const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
    g.line([x,y],[X,Y],c,3);
    g.poly([[X,Y],[X-12*ux+5*uy,Y-12*uy-5*ux],[X-12*ux-5*uy,Y-12*uy+5*ux]],c,c);
    if(t<1)g.dot(x+dx*t,y+dy*t,4,c);
  }
  function sun(g,x,y,r=33){
    g.dot(x,y,r,"#f5cc76",warm);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      g.line([x+(r+5)*Math.cos(a),y+(r+5)*Math.sin(a)],[x+(r+16)*Math.cos(a),y+(r+16)*Math.sin(a)],warm,3);
    }
  }
  function cloud(g,x,y){
    g.dot(x-27,y+7,24,"#f4f7fa",grey);g.dot(x+6,y-5,32,"#f4f7fa",grey);g.dot(x+37,y+7,20,"#f4f7fa",grey);
  }
  function heater(g,x,y){
    g.box(x-38,y-7,76,14,"#edb992",warm);
    for(let i=0;i<3;i++)g.line([x-20+20*i,y+3],[x-20+20*i,y-4],warm,3);
  }
  function coast(g,day,t){
    g.box(63,79,476,188,"#e9f4fa",grey);
    g.box(65,215,235,47,water);g.box(300,209,237,53,sand);
    if(day)sun(g,475,120,20);else g.dot(140,111,21,"#f2e9ba",grey);
    const rise=day?392:210,fall=day?210:392;
    angle(g,fall,191,rise,191,cold,t);angle(g,rise,183,rise,111,warm,t);
    angle(g,rise,106,fall,106,warm,t);angle(g,fall,114,fall,183,cold,t);
    label(g,day?"Cooler sea":"Warmer sea",170,293);label(g,day?"Warmer land":"Cooler land",435,293);
    label(g,day?"Surface flow: sea → land":"Surface flow: land → sea",300,336,21);
  }
  function rod(g,m,speed,step,withPins=true){
    g.box(105,133,383,30,metal,ink);
    for(let i=0;i<41;i++){
      const heat=D.warmth(m,i/13,step,speed);
      const c=heat>.56?"#d87342":heat>.29?"#eda273":heat>.12?"#efd299":metal;
      g.box(106+i*9.2,135,9.3,26,c);
    }
    heater(g,112,246);angle(g,114,233,114,181,warm);
    angle(g,156,100,476,100,warm);
    if(withPins)for(let i=0;i<4;i++){
      const x=184+i*90,drop=D.warmth(m,.65+i*.7,step,speed)>.155;
      if(!drop)g.dot(x,162,6,sand,warm);
      g.line([x,drop?231:171],[x,drop?254:194],grey,4);
      label(g,["I","II","III","IV"][i],x,273,16);
    }
    label(g,withPins?"Wax pins farther from the source respond later":"Qualitative warmer-to-cooler pattern",300,326,17);
  }
  function liquid(g,kind,t){
    g.box(158,78,284,190,"#ebf5f8",grey);g.box(162,119,276,144,water);
    if(kind==="water"){
      heater(g,300,287);angle(g,300,239,300,132,warm,t);
      angle(g,283,127,204,127,warm,t);angle(g,317,127,396,127,warm,t);
      for(const [x,z] of [[201,283],[399,317]]){
        angle(g,x,140,x,237,cold,t);angle(g,x,243,z,243,teal,t);
      }
      label(g,"Warmer water rises; cooler water returns",300,333,18);
    }else if(kind==="top"){
      heater(g,300,100);g.box(163,122,273,35,"#efc3a1");
      label(g,"A warm upper layer; weaker bulk circulation",300,333,18);
    }else label(g,"No heating-driven circulation",300,333,18);
  }
  function airPlume(g,t){
    heater(g,292,262);
    for(let i=0;i<3;i++)angle(g,274+i*20,227,282+i*11,96,warm,t);
    angle(g,135,240,233,240,cold,t);angle(g,451,240,352,240,cold,t);
    label(g,"A warm plume rises",298,333,20);
  }
  function solar(g,t,cloudy=false){
    sun(g,108,152);g.dot(510,152,48,water,grey);
    g.poly([[484,124],[507,110],[533,124],[526,156],[495,173]],grass,grass);
    for(const y of [133,152,172])angle(g,174,y,447,y,warm,t);
    if(cloudy)cloud(g,421,141);
    label(g,cloudy?"Some sunlight redirected by cloud":"Radiation crosses space",300,324,20);
  }
  function flask(g,focus,t){
    g.box(219,72,162,208,metal,ink);g.box(230,89,140,178,light,grey);
    g.box(248,102,104,149,"#eff7fa",grey);g.box(251,165,98,83,water);
    g.box(213,60,174,33,sand,ink);
    const pos={gap:[236,162],reflect:[355,208],lid:[300,78]}[focus];
    if(pos)g.dot(...pos,9+t*5,"#f6a568",warm);
    label(g,focus==="gap"?"Vacuum gap":focus==="reflect"?"Reflective wall":"Insulated lid",300,325,21);
  }
  function cycle(g,i,t){
    const paths=[
      [450,222,424,95],[145,202,231,106],[353,96,405,95],[319,120,282,196],[229,221,404,223],[202,236,195,282]
    ];
    g.box(82,209,436,77,sand,grey);g.box(389,206,128,76,water);
    sun(g,461,62,22);cloud(g,321,92);g.dot(151,184,25,grass);g.line([151,187],[151,220],grey,7);
    paths.forEach(([a,b,c,d],n)=>{if(n===i)angle(g,a,b,c,d,warm,t);});
    label(g,D.water[i][0],300,329,20);
  }
  function sceneDraw(g,key,t){
    switch(key){
      case "rod":rod(g,0,1,t*10,false);break;
      case "water":case "top":case "still":liquid(g,key,t);break;
      case "air":airPlume(g,t);break;
      case "solar":case "cloud":solar(g,t,key==="cloud");break;
      case "roof":{
        g.box(117,178,366,80,light,grey);
        g.poly([[94,180],[299,92],[505,180]],"#ddad90",ink);
        g.poly([[299,92],[505,180],[299,180]],"#839bb8",ink);
        sun(g,105,95,24);angle(g,160,116,218,143,warm,t);
        label(g,"Sun-exposed side",188,311,18);label(g,"Shaded side",403,311,18);
        break;
      }
      case "day":case "night":coast(g,key==="day",t);break;
      case "ground":cycle(g,5,t);break;
      case "gap":case "reflect":case "lid":flask(g,key,t);break;
      default:{
        const gap=key==="layers"?22:key==="compressed"?5:0;
        g.box(124,155,353,36,"#ead0a9",grey);
        if(gap)g.box(124,154-gap,353,gap,light,grey);
        if(gap)g.box(124,119-gap,353,34,"#ead0a9",grey);
        label(g,gap===22?"A larger still-air gap":gap===5?"Compressed air gap":"One layer",300,284,20);
      }
    }
  }
  function staged(id,rows,draw,result,why){
    let index=0;
    const view=visual(id,(g,t)=>draw(g,index,t));
    function show(motionOn){
      index=choose(id+"-case");const current=rows[index];
      say(id,result(current,index));
      note(id,why(current,index));
      $(id+"-prev").disabled=index===0;$(id+"-next").disabled=index===rows.length-1;
      if(motionOn)view.animate(id==="breeze"&&choose("breeze-speed")===1?1600:830);else view.redraw();
    }
    const go=i=>{$(id+"-case").value=i;show(true);};
    click(id+"-show",()=>show(true));on(id+"-case","change",()=>show(true));
    click(id+"-prev",()=>go(index-1));click(id+"-next",()=>go(index+1));click(id+"-reset",()=>go(0));
    click(id+"-why",()=>say(id,why(rows[index],index)));show(false);
  }
  for(const [id,[,,,rows]] of Object.entries(D.scenes)){
    staged(id,rows,(g,i,t)=>sceneDraw(g,rows[i][3],t),(row,index)=>{
      if(id!=="lab")return row[0]+". "+row[1]+".";
      const mode=choose("lab-mode");
      return mode===2?"Use the model to identify the mechanism. "+(index===choose("lab-answer")?"Your prediction fits the evidence.":"Change your prediction after reading the explanation."):
        row[1]+". "+(mode===0?"Guided observation: ":"Your choice: ")+row[0]+". "+(index===choose("lab-answer")?"Prediction matches.":"Review your prediction.");
    },row=>row[2]);
  }
  staged("breeze",D.coast,(g,i,t)=>coast(g,D.coast[i][3],t),row=>row[0]+". Surface wind: "+row[1]+".",row=>row[2]);
  staged("cycle",D.water,(g,i,t)=>cycle(g,i,t),row=>row[0]+".",row=>row[1]);

  function timeline(id,render,report,why,controls=[]){
    let timer=0;const slider=$(id+"-time");
    const drawing=visual(id,(g,t)=>render(g,Number(slider.value)));
    const showing=()=>{const r=drawing.canvas.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;};
    const stop=()=>{clearTimeout(timer);timer=0;};
    const update=()=>{$(id+"-time-reading").value=slider.value;say(id,report(Number(slider.value)));drawing.redraw();};
    function advance(){
      if(!showing()||!$("tool-"+id).open||Number(slider.value)>=10){stop();return;}
      timer=setTimeout(()=>{slider.valueAsNumber++;update();advance();},610);
    }
    click(id+"-run",()=>{
      stop();if(Number(slider.value)>=10)slider.value=0;update();
      if(showing())advance();else{drawing.canvas.scrollIntoView({block:"center",behavior:motion.matches?"instant":"smooth"});timer=setTimeout(advance,425);}
    });
    click(id+"-pause",stop);click(id+"-reset",()=>{stop();slider.value=0;update();});
    click(id+"-why",()=>say(id,why));
    on(id+"-time","input",()=>{stop();update();});
    on("tool-"+id,"toggle",()=>{if(!$("tool-"+id).open)stop();else update();});
    for(const control of controls)on(control,"change",()=>{stop();slider.value=0;update();});
    update();
  }
  const source=()=>choose("conduction-power")===0?1:.58;
  timeline("conduction",(g,n)=>rod(g,choose("conduction-material"),source(),n),n=>{
    const m=choose("conduction-material");
    const count=[.65,1.35,2.05,2.75].filter(p=>D.warmth(m,p,n,source())>.155).length;
    note("conduction",D.materials[m][2]+(n>0&&count>0?(choose("conduction-answer")===0?" The first wax to drop is nearest the source, matching the prediction.":" Compare the closest wax with the others."): " No wax falls in the model yet."));
    return "Model time "+n+". "+count+" of four pins dropped.";
  },"Thermal energy transfers from the warmer end along the strip. Nearby wax generally melts sooner in a matched setup.",["conduction-material","conduction-power"]);
  function graph(g,n,calc){
    const [left,top,right,bottom]=[115,81,516,278];
    g.line([left,top],[left,bottom],grey,2);g.line([left,bottom],[right,bottom],grey,2);
    const columns=["First sample","Comparison sample"];
    const paints=[warm,cold];
    for(let i=0;i<2;i++){
      let prev=[left,bottom-180*calc(0)[i]];
      for(let j=1;j<=n;j++){
        const current=[left+j*39,bottom-180*calc(j)[i]];
        g.line(prev,current,paints[i],4);prev=current;
      }
      g.text(columns[i],182+i*251,50,paints[i],17);g.dot(...prev,5,paints[i]);
    }
    label(g,"Model index over time",300,332,18);
  }
  timeline("landwater",(g,n)=>graph(g,n,p=>D.landWater(p,choose("landwater-phase")===0)),n=>{
    const heating=choose("landwater-phase")===0;
    note("landwater","First sample: soil. Comparison sample: water. The values are illustrative indices.");
    return "Model time "+n+". "+(heating?"Soil warms faster in the model.":"Soil cools faster in the model.");
  },"The samples can warm and cool differently. Mixing, moisture, exposure and depth affect actual results.",["landwater-phase"]);
  timeline("absorption",(g,n)=>graph(g,n,p=>[.084*p,.044*p].map(x=>x*(choose("absorption-source")===0?1:.24))),n=>{
    note("absorption","First sample: dark matte. Comparison sample: light reflective. Exposure is equal for the two samples.");
    return "Model time "+n+". "+(choose("absorption-source")===0?"The dark matte sample gains more energy in this model.":"Both warm less in shade; the dark matte sample gains more under this model’s surface assumptions.");
  },"Absorption varies with finish and wavelength. The curves represent the chosen assumptions.",["absorption-source"]);
  timeline("groundwater",(g,n)=>{
    const row=choose("groundwater-material"),cover=$("groundwater-pave").checked,fraction=D.seep(row,n,cover);
    g.box(99,99,116,190,light,grey);g.box(103,168,108,78,sand);
    for(let i=0;i<21;i++)g.dot(111+i*31%90,178+i*17%61,Math.max(2,9-row*3),grey);
    if(cover)g.box(99,151,113,14,grey,ink);
    g.box(103,259,108,Math.ceil(26*fraction),water);
    g.box(267,172,245,34,light,grey);g.box(268,173,fraction*242,32,water);
    label(g,D.soils[row][0],157,329,19);label(g,"Qualitative seepage index",389,247,18);
  },n=>{
    const row=choose("groundwater-material"),covered=$("groundwater-pave").checked,fraction=D.seep(row,n,covered);
    note("groundwater",D.soils[row][2]+(covered?" Simulated paving restricts entry.":""));
    return "Model time "+n+". "+(fraction>.55?"Higher accumulated seepage in this model.":fraction>.24?"Moderate accumulated seepage in this model.":"Low accumulated seepage in this model.");
  },"Infiltration depends on connected pores, surface cover and previous moisture. Drainage through a model column does not measure field recharge.",["groundwater-material","groundwater-pave"]);

  const design=["roof","shade","insulation","vent"];
  const selected=()=>design.map(key=>$("house-"+key).checked);
  function houseRules(){
    const text=["A reflective roof can limit absorbed sunlight.","Exterior shade blocks some direct solar energy.","Insulation slows heat transfer through the building envelope.","Ventilation can carry heat away when outdoor air is cooler."];
    const checks=selected();
    note("house",checks.some(Boolean)?text.filter((_,i)=>checks[i]).join(" "):"Use the baseline or switch features on to compare.");
    say("house",checks.filter(Boolean).length+" design features selected. The comparison is qualitative.");
  }
  const designView=visual("house",(g,t)=>{
    const [roof,shade,insulation,vent]=selected();
    g.box(165,158,272,124,insulation?"#d4e6ec":"#e8d6b9",grey);
    g.poly([[146,163],[299,81],[454,163]],roof?"#edf5f8":"#a76959",ink);
    g.box(311,187,68,56,water,grey);
    if(shade)g.box(304,174,83,10,sand,grey);
    if(vent)angle(g,394,258,466,258,cold,t);
    sun(g,476,108,21);
    label(g,"Fictional house comparison",300,330,20);
  });
  click("house-show",()=>{houseRules();designView.animate();});
  click("house-reset",()=>{design.forEach(id=>{$("house-"+id).checked=false;});houseRules();designView.redraw();});
  design.forEach(id=>on("house-"+id,"change",()=>{houseRules();designView.redraw();}));houseRules();

  Object.entries(L.quizzes).forEach(([id,[,,questions]])=>{
    let index=0,completed=false;
    const correct=new Set();
    const escapeKey="vyasa-class7-heat-escape-v1";
    function saveEscape(){
      try{localStorage.setItem(escapeKey,String(completed?questions.length:index));}catch{/* Keep progress for this session. */}
    }
    if(id==="escape"){
      try{
        const progress=Number(localStorage.getItem(escapeKey));
        if(Number.isInteger(progress)&&progress>=0&&progress<=questions.length){
          for(let i=0;i<progress;i++)correct.add(i);
          completed=progress===questions.length;index=Math.min(progress,questions.length-1);
        }
      }catch{/* Start a fresh challenge. */}
      click("escape-certificate",()=>{
        const text="VYASA ACADEMY\nYoung Thermal Scientist\nClass 7 CBSE Science · Heat Transfer in Nature\nAll six Heat Transfer Adventure Escape Room challenges completed.\n";
        const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
        showDownloads("vyasa-young-thermal-scientist-certificate.txt",url);
        setTimeout(()=>URL.revokeObjectURL(url),1000);
      });
    }
    function renderQuestion(){
      const [prompt,choices]=questions[index];
      work(id).textContent=id==="escape"&&completed?"Young Thermal Scientist achievement earned.":prompt;
      $(id+"-answer").replaceChildren(...choices.map((c,i)=>new Option(c,String(i))));
      $(id+"-check").disabled=completed;$(id+"-hint").disabled=completed;$(id+"-next").disabled=id==="escape";
      if(id==="escape")$("escape-certificate").hidden=!completed;
    }
    click(id+"-check",()=>{
      const [,,answer,reason]=questions[index];
      if(choose(id+"-answer")!==answer){say(id,"Try again. Read the hint and follow the path or evidence.");return;}
      correct.add(index);
      if(id==="bot"){saved.best=Math.max(saved.best,correct.size);store();}
      say(id,"Correct. "+reason+" Completed "+correct.size+" of "+questions.length+"."+(id==="bot"?" Best: "+saved.best+".":""));
      if(id==="escape"){
        if(index+1<questions.length){index++;renderQuestion();}
        else{completed=true;renderQuestion();}
        if(!motion.matches)work(id).animate?.([{opacity:.45},{opacity:1}],240);
        saveEscape();
      }
    });
    click(id+"-hint",()=>say(id,questions[index][3]));
    click(id+"-next",()=>{index=(index+1)%questions.length;renderQuestion();say(id,"New challenge.");});
    const reset=()=>{index=0;completed=false;correct.clear();renderQuestion();say(id,"Restarted.");if(id==="escape")saveEscape();};
    click(id+"-reset",reset);
    if(id==="escape")click("ground-reset",reset);
    if(id==="bot")click("ground-reset",()=>{correct.clear();index=0;renderQuestion();say(id,"Progress reset.");});
    renderQuestion();
  });

  const notesLabels=["Investigation question","Prediction","Materials and equipment","Procedure and fair conditions","Observation and result","Conclusion and follow-up"];
  const bookKey="vyasa-class7-heat-notebook-v1";
  let records=[],activeRecord=-1;
  try {
    const parsed=JSON.parse(localStorage.getItem(bookKey));
    if(Array.isArray(parsed))records=parsed.filter(row=>Array.isArray(row)&&row.length===notesLabels.length&&row.every(v=>typeof v==="string")).slice(0,12);
  }catch{/* The notebook remains usable within this page. */}
  const bookFields=notesLabels.map((_,i)=>$("notebook-"+i));
  const draft=()=>bookFields.map(field=>field.value.trim());
  const toText=()=>draft().map((value,i)=>notesLabels[i]+"\n"+value).join("\n\n");
  function redrawBook() {
    $("notebook-record").replaceChildren(new Option("New record","-1"),...records.map((row,i)=>new Option((i+1)+". "+(row[0].slice(0,55)||"Untitled record"),String(i))));
    $("notebook-record").value=String(activeRecord);
    $("notebook-delete").disabled=activeRecord<0;
    work("notebook").textContent=records.length+" of 12 records in this notebook.";
  }
  function loadBook(index){
    activeRecord=index;
    bookFields.forEach((field,i)=>field.value=records[index]?.[i]||"");
    redrawBook();
  }
  function writeBook(){
    redrawBook();
    try{localStorage.setItem(bookKey,JSON.stringify(records));return true;}
    catch{return false;}
  }
  click("notebook-save",()=>{
    const text=draft();
    if(!text.some(Boolean)){say("notebook","Enter an observation or investigation before saving.");return;}
    if(activeRecord<0){
      if(records.length>=12){say("notebook","Export or delete an old record before adding another.");return;}
      activeRecord=records.length;
    }
    records[activeRecord]=text;
    say("notebook",writeBook()?"Record saved on this browser.":"Browser storage is unavailable. Export a copy before leaving.");
  });
  on("notebook-record","change",()=>loadBook(choose("notebook-record")));
  click("notebook-new",()=>{loadBook(-1);say("notebook","New blank record.");});
  click("notebook-delete",()=>{
    if(activeRecord<0)return;
    records.splice(activeRecord,1);loadBook(-1);
    say("notebook",writeBook()?"Selected record deleted.":"Record removed for this session only.");
  });
  click("notebook-export",()=>{
    if(!draft().some(Boolean)){say("notebook","Enter an investigation before exporting.");return;}
    const url=URL.createObjectURL(new Blob([toText()],{type:"text/plain;charset=utf-8"}));
    showDownloads("heat-observation.txt",url);
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    say("notebook","Text export requested.");
  });
  click("notebook-print",()=>{
    if(!draft().some(Boolean)){say("notebook","Enter an investigation before printing.");return;}
    const record=document.createElement("section"),heading=document.createElement("h1"),fields=document.createElement("p");
    record.className="discovery-print-record";heading.textContent="Vyasa Academy · Heat transfer investigation";fields.textContent=toText();
    record.append(heading,fields);document.body.append(record);document.body.classList.add("discovery-print");
    addEventListener("afterprint",()=>{record.remove();document.body.classList.remove("discovery-print");},{once:true});
    window.print();
  });
  redrawBook();
  for(const panel of document.querySelectorAll(".ground-tool")){
    const activate=()=>{if(panel.open){panel.querySelector(".ground-live").hidden=false;panel.classList.add("is-ready");}};
    panel.addEventListener("toggle",activate);activate();
  }
})();
