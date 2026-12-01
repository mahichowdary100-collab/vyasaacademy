(() => {
  "use strict";
  const M=window.GrowthLessons;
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
  const key="vyasa-class7-growth-progress-v1";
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
  const steel="#66819e",sand="#e9c985",pink="#e6adca",coral="#bf5274",cream="#f4ebcf",lake="#b6e0e0",faint="#e4eff6";
  const note=(id,text)=>{work(id).textContent=text;};
  function showDownloads(name,url){
    const a=document.createElement("a");a.href=url;a.download=name;a.click();
  }
  function visual(id,render){
    const v=surface(id,render);
    click(id+"-export",()=>{
      const canvas=document.createElement("canvas");
      canvas.width=1800;canvas.height=1110;
      const ctx=canvas.getContext("2d");ctx.scale(3,3);ctx.fillStyle=wash;ctx.fillRect(0,0,600,370);
      render(pen(ctx),1);showDownloads("vyasa-growth-"+id+".png",canvas.toDataURL("image/png"));say(id,"PNG export requested.");
    });
    return v;
  }
  function arrow(g,x,y,target,colour=teal){
    g.line([x,y],[target-8,y],colour,3);g.poly([[target-10,y-5],[target,y],[target-10,y+5]],colour,colour);
  }
  function simpleLabel(g,items,current,t){
    items.forEach((label,i)=>{
      const x=600/items.length*(i+.5),active=i===current;
      g.dot(x,159,active?36+t*14:30,active?lake:faint,steel);
      g.text(String(i+1),x,159,ink,22);
      if(i+1<items.length)arrow(g,x+41,159,x+600/items.length-39,steel);
      g.text(label,x,256,active?teal:ink,items.length<4?19:15);
    });
  }

  function staged(id,rows,draw=null,description=null){
    let index=0;
    const view=draw?visual(id,(g,t)=>draw(g,index,t)):null;
    function show(motionOn){
      index=choose(id+"-case");
      say(id,rows[index][0]+". "+rows[index][1]);
      if(description)note(id,description);
      $(id+"-prev").disabled=index===0;$(id+"-next").disabled=index===rows.length-1;
      if(view){if(motionOn)view.animate();else view.redraw();}
    }
    function move(i){$(id+"-case").value=i;show(true);}
    click(id+"-show",()=>show(true));on(id+"-case","change",()=>show(true));
    click(id+"-prev",()=>move(index-1));click(id+"-next",()=>move(index+1));click(id+"-reset",()=>move(0));
    show(false);
  }
  staged("centre",D.scenes.centre[3],null,"Choose an activity below to continue. The examples never ask you to describe yourself.");
  staged("timeline",D.life,(g,i,t)=>{
    simpleLabel(g,D.life.map(row=>row[0]),i,t);
    g.text("Life stages overlap in experience and timing",300,323,teal,17);
  },"The stages are broad. Individual timing varies.");
  staged("physical",D.scenes.physical[3],(g,i,t)=>{
    simpleLabel(g,["Growth","Voice","Hair","Skin","Shape"],i,t);
    g.text("Common changes · individual timing varies",300,324,teal,17);
  },"These are general examples. No appearance or maturity benchmarks are used.");

  const plot=visual("spurts",g=>{
    const end=choose("spurts-point"),selected=choose("spurts-record");
    const point=(i,y)=>[92+i*70,280-y*1.94];
    for(const y of [0,25,50,75,100]){
      const p=point(0,y);g.line(p,[530,p[1]],"#d5e3ef",2);g.text(String(y),65,p[1],ink,13);
    }
    g.line([91,86],[91,281],steel,2);g.line([91,281],[530,281],steel,2);
    for(let i=0;i<7;i++)g.text(String(i+1),point(i,0)[0],302,ink,13);
    g.box(point(end-2,0)[0],85,70,194,"#dcecf560");
    D.curves.forEach(([label,values],i)=>{
      if(selected&&i!==selected-1)return;
      const c=i?teal:blue;
      values.forEach((v,j)=>{
        const p=point(j,v);g.dot(...p,j===end-1?6:4,c);
        if(j)g.line(point(j-1,values[j-1]),p,c,3);
      });
      g.text(label,139+i*308,48,c,17);
    });
    g.text("Model index · fictional observation points",300,344,teal,15);
  });
  function showInterval(){
    const n=choose("spurts-point"),mode=choose("spurts-record");
    $("spurts-point-reading").value=n;
    const selected=mode?[D.curves[mode-1]]:D.curves;
    const results=selected.map(([label,data])=>label+" changes by "+(data[n-1]-data[n-2])+" index units.").join(" ");
    say("spurts","Between observation points "+(n-1)+" and "+n+". "+results);
    note("spurts","These invented indices illustrate a difference in growth rate. They are not heights, ages or forecasts.");plot.redraw();
  }
  click("spurts-show",showInterval);on("spurts-record","change",showInterval);on("spurts-point","input",showInterval);
  click("spurts-reset",()=>{$("spurts-record").value=0;$("spurts-point").value=4;showInterval();});showInterval();

  let audio=null,tone=null,playToken=0;
  const voice=visual("voice",g=>{
    const h=choose("voice-frequency");
    g.box(86,128,102,109,faint,steel);g.line([113,171],[159,183],coral,7);g.line([113,191],[159,183],coral,7);
    g.text("Vocal folds",138,264,ink,17);g.line([225,181],[543,181],steel,2);
    let point=[225,181];
    for(let i=1;i<=126;i++){
      const p=[225+2.5*i,181+35*Math.sin(i/126*Math.PI*2*h/40)];
      g.line(point,p,teal,2);point=p;
    }
    g.text("Illustrative vibration trace",390,266,ink,17);g.text("A faster rate gives a higher pitch",300,326,teal,17);
  });
  function stop(){
    playToken++;if(!tone)return;
    try{tone.stop();}catch{/* It already ended. */}tone=null;
  }
  function pitch(){
    $("voice-frequency-reading").value=value("voice-frequency");
    $("voice-volume-reading").value=value("voice-volume");
    say("voice","Example frequency "+value("voice-frequency")+" hertz. This is a synthesised tone, without microphone input.");
    note("voice","Higher frequency means higher pitch. Loudness is a separate property.");voice.redraw();
  }
  on("voice-frequency","input",pitch);
  on("voice-volume","input",()=>{if(choose("voice-volume")===0)stop();pitch();});
  click("voice-stop",()=>{stop();say("voice","Example sound stopped.");});
  click("voice-play",async()=>{
    stop();pitch();const started=playToken;
    if(!window.AudioContext||choose("voice-volume")===0)return;
    try{
      audio??=new AudioContext();await audio.resume();
      if(started!==playToken||!$("tool-voice").open)return;
      const src=audio.createOscillator(),gain=audio.createGain();
      src.type="sine";src.frequency.value=choose("voice-frequency");
      gain.gain.setValueAtTime(choose("voice-volume")*.00095,audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.55);
      src.connect(gain);gain.connect(audio.destination);tone=src;
      src.onended=()=>{src.disconnect();gain.disconnect();if(tone===src)tone=null;};
      src.start();src.stop(audio.currentTime+.55);
    }catch{/* Written and visual versions work without sound. */}
  });
  click("voice-reset",()=>{stop();$("voice-frequency").value=180;$("voice-volume").value=25;pitch();});
  on("tool-voice","toggle",()=>{if(!$("tool-voice").open)stop();});pitch();

  staged("skin",D.scenes.skin[3],(g,i,t)=>{
    g.box(99,90,400,157,"#f6e0c3",steel);g.box(99,90,400,25,"#e7ad90",steel);
    g.line([221,62],[259,222],ink,7);
    g.line([260,216],[277,207],plum,4);
    for(let j=0;j<4;j++)g.dot(281+j%2*13,139+Math.floor(j/2)*14,9,i===1?sand:"#ecd6a2",plum);
    g.line([282,157],[244,164],plum,3);
    g.line([388,93],[388,177],teal,4);
    for(let j=0;j<4;j++)g.dot(376+j*8,190+(j%2)*12,7,i===0?lake:"#c1d6d8",teal);
    if(i===2)g.dot(228,110,12,coral,steel);
    if(i===0)g.dot(388,104-30*t,6,blue);
    if(i===1)g.dot(284-30*t,157,5,plum);
    g.text("Oil enters follicle",230,292,ink,17);g.text("Sweat to surface",412,292,ink,17);
  },"Skin cross-section schematic. The note explains the selected structure.");
  staged("hormones",D.scenes.hormones[3],(g,i,t)=>{
    g.box(52,124,121,85,lake,ink);g.box(218,137,164,59,pink,ink);g.dot(484,167,63,faint,ink);
    arrow(g,177,168,215);arrow(g,386,168,422);
    if(i===0)g.dot(148+37*t,166,8,coral);else if(i===1)g.dot(235+126*t,167,8,coral);else g.dot(441+43*t,167,8,coral);
    g.text("Gland",113,261,ink,19);g.text("Blood",301,261,ink,19);g.text("Responsive cell",483,261,ink,17);
  },"This model shows a signal pathway, without measuring or testing hormones.");
  staged("endocrine",D.scenes.endocrine[3],(g,i,t)=>{
    g.dot(300,78,43,faint,steel);g.box(275,106,50,50,faint,steel);g.box(222,151,156,143,faint,steel);
    const points=[[300,93],[300,134],[277,216],[284,271],[300,305]];
    for(const [j,[x,y]] of points.entries()){
      g.dot(x,y,j===i?9+t*5:5,j===i?coral:lake,steel);
      if(j===2)g.dot(323,y,j===i?9+t*5:5,j===i?coral:lake,steel);
      if(j===3)g.dot(316,y,j===i?9+t*5:5,j===i?coral:lake,steel);
    }
    g.text(D.endocrine[i][0],300,342,ink,20);
  },"Positions are schematic. Ovaries and testes represent alternative anatomy examples.");
  staged("cycle",D.phases,(g,i,t)=>{
    g.poly([[201,126],[248,135],[300,129],[352,135],[399,126],[369,230],[320,257],[320,282],[280,282],[280,257],[231,230]],pink,plum);
    const inner=[.83,.73,.64,.52][i]+(1-t)*.07;
    const cavity=(width,top,bottom)=>[[300-78*width,top],[300+78*width,top],[300+40*width,bottom-27],[300,bottom],[300-40*width,bottom-27]];
    g.poly(cavity(1,149,244),coral,plum);
    g.poly(cavity(inner,158,234),"#f9e5ef",null);
    if(i===0)for(let j=0;j<3;j++)g.dot(300,263+j*12,4,red);
    if(i===2){g.dot(443,163,17,pink,plum);g.dot(422-16*t,155,6,sand,plum);}
    g.text(D.phases[i][2],300,332,ink,21);
  },"General sequence only. Cycle length and whether ovulation occurs vary.");
  staged("periodcare",D.scenes.periodcare[3],(g,i,t)=>{
    simpleLabel(g,["Products","Disposal","Facilities","Support"],i,t);
    g.text("Privacy and dignity support participation",300,326,teal,17);
  },"Choose suitable products and follow the school’s disposal arrangements.");
  staged("bone",D.scenes.bone[3],(g,i,t)=>{
    g.dot(182,166,46,cream,steel);g.dot(418,166,46,cream,steel);g.box(181,139,238,53,cream,steel);
    g.dot(300,166,8+t*9,lake,steel);
    g.text(D.scenes.bone[3][i][0],300,260,ink,23);g.text("Parts of a general healthy routine",300,326,teal,17);
  },"Educational diagram only. Growth cannot be estimated from the choices.");

  function planner(id,source,labels,drawPhases){
    let picked=[];
    const view=visual(id,(g,t)=>{
      simpleLabel(g,labels,-1,t);
      g.text(picked.filter(Boolean).length+" of "+source.length+" fictional choices made",300,324,teal,18);
      picked.forEach((item,i)=>{if(item)g.dot(600/source.length*(i+.5),204,15,drawPhases[i],steel);});
    });
    function show(){
      picked=source.map((rows,i)=>rows[choose(id+"-"+i)-1]||null);
      const chosen=picked.filter(Boolean);
      if(!chosen.length){say(id,"Choose one or more examples to begin.");note(id,"Selections stay on this page and are not saved.");view.redraw();return;}
      const text=picked.map((row,i)=>row?labels[i]+": "+row[0]+". "+row[1]:"");
      note(id,text.filter(Boolean).join(" "));
      say(id,chosen.length===source.length?"All fictional choices reviewed. Read the contribution of each choice.":"Choose an example in the remaining groups to complete the fictional comparison.");
      view.animate();
    }
    source.forEach((_,i)=>on(id+"-"+i,"change",show));
    click(id+"-show",show);
    click(id+"-reset",()=>{source.forEach((_,i)=>{$(id+"-"+i).value=0;});show();});show();
  }
  planner("meal",D.foods,["Grain","Protein","Vegetable or fruit","Drink"],[sand,lake,"#c3dfc6",faint]);
  planner("day",D.routines,["Food and water","Accessible movement","Rest and sleep"],[sand,lake,pink]);

  Object.entries(L.quizzes).forEach(([id,[,,questions]])=>{
    let index=0,completed=false;
    const correct=new Set();
    const escapeKey="vyasa-class7-growth-escape-v1";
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
        const text="VYASA ACADEMY\nYoung Biology Explorer\nClass 7 CBSE Science · Adolescence: A Stage of Growth and Change\nAll six Human Development Science Escape Room challenges completed.\n";
        const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
        showDownloads("vyasa-young-biology-explorer-certificate.txt",url);
        setTimeout(()=>URL.revokeObjectURL(url),1000);
      });
    }
    function renderQuestion(){
      const [prompt,choices]=questions[index];
      work(id).textContent=id==="escape"&&completed?"Young Biology Explorer achievement earned.":prompt;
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

  for(const panel of document.querySelectorAll(".ground-tool")){
    const activate=()=>{if(panel.open){panel.querySelector(".ground-live").hidden=false;panel.classList.add("is-ready");}};
    panel.addEventListener("toggle",activate);activate();
  }
})();
