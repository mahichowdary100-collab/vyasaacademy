(() => {
  "use strict";
  const M=window.ChangesLessons;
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
  const key="vyasa-class7-changes-progress-v1";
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

  const D=M, L={quizzes:D.quiz};
  const work=id=>$(id+"-work");
  const choose=id=>Number(value(id));
  const note=(id,text)=>{work(id).textContent=text;};
  const light="#afe1f4", grey="#677e96", ochre="#c47b35", wax="#e7c794", rustColor="#a55931";

  function showDownloads(name,url){
    const a=document.createElement("a");a.href=url;a.download=name;a.click();
  }
  function visual(id,render){
    const view=surface(id,render);
    click(id+"-export",()=>{
      const canvas=document.createElement("canvas");canvas.width=1800;canvas.height=1110;
      const ctx=canvas.getContext("2d");ctx.scale(3,3);ctx.fillStyle=wash;ctx.fillRect(0,0,600,370);
      render(pen(ctx),1);showDownloads("vyasa-changes-"+id+".png",canvas.toDataURL("image/png"));say(id,"PNG export requested.");
    });
    return view;
  }
  function arrow(g,x,y,width=68){
    g.line([x,y],[x+width-9,y],teal,4);g.poly([[x+width-12,y-7],[x+width,y],[x+width-12,y+7]],teal,teal);
  }
  function beaker(g,x,y,liquid=light,particles=false,level=1){
    g.box(x-65,y-68,130,145,"#edf5f9",grey);
    const height=68*Math.max(0,Math.min(1,level));
    g.box(x-61,y+73-height,122,height,liquid);
    if(particles)for(let i=0;i<5;i++)g.dot(x-32+(i*31)%69,y+45-i*18,4+i%2,null,blue);
    g.line([x-74,y-67],[x+74,y-67],ink,3);
  }
  function lamp(g,x,y,burning=true,t=1){
    g.box(x-53,y-36,106,117,wax,ink);
    g.line([x,y-58],[x,y-33],ink,5);
    if(burning){
      g.poly([[x,y-112-(t%1)*8],[x-21,y-80],[x-15,y-55],[x+16,y-55],[x+22,y-79]],"#e8a04c",ochre);
      g.dot(x,y-65,8,"#fff1b8");
    }
  }
  function nail(g,x,y,amount,capped=false){
    g.box(x-67,y-82,134,166,"#e9f3f9",ink);
    if(capped)g.box(x-72,y-87,144,9,grey,ink);
    if(amount>=0)g.box(x-62,y+4,124,75,light);
    g.line([x,y-61],[x,y-37],grey,3);
    g.line([x,y-38],[x,y+57],"#aab9c9",14);g.line([x-17,y-38],[x+17,y-38],grey,4);
    for(let i=0;i<Math.round(Math.max(0,amount)*13);i++)g.dot(x+i%3*4-4,y-3+i*4,3.5,rustColor);
  }
  function iceBlock(g,x,y,t){
    const w=45*(1-.27*t);
    g.poly([[x-w,y-43],[x-12,y-62],[x+w,y-48],[x+w,y+27],[x+14,y+48],[x-w,y+29]],light,blue);
    g.line([x-w,y-42],[x+14,y-17],blue,2);g.line([x+w,y-48],[x+14,y-17],blue,2);
    g.line([x+14,y-17],[x+14,y+48],blue,2);
  }
  function paper(g,x,y,changed){
    if(changed){g.poly([[x-62,y+47],[x,y-55],[x+64,y+47]],"#ece7cc",ink);g.line([x,y-55],[x,y+47],grey,2);}
    else g.box(x-47,y-62,94,124,"#ece7cc",ink);
  }
  function apple(g,x,y,colour){
    g.dot(x-18,y,44,colour,green);g.dot(x+18,y,44,colour,green);g.dot(x,y+12,46,colour);
    g.line([x,y-40],[x+9,y-66],ochre,6);g.dot(x,y+5,9,ochre);
  }
  const green="#498463";
  function depict(g,mode,x,y,changed,t){
    if(mode==="ice"){if(changed)beaker(g,x,y,light,false,.44);else iceBlock(g,x,y,t);return;}
    if(mode==="water"){beaker(g,x,y,light,false,changed?.33:.8);return;}
    if(mode==="paper"){paper(g,x,y,changed);return;}
    if(mode==="torn"){
      if(!changed)paper(g,x,y,false);
      else{
        g.poly([[x-57,y-47],[x-3,y-53],[x-12,y+8],[x-58,y+21]],"#ece7cc",ink);
        g.poly([[x+11,y-12],[x+66,y-20],[x+56,y+51],[x+4,y+45]],"#ece7cc",ink);
      }
      return;
    }
    if(mode==="curd"||mode==="batter"){
      beaker(g,x,y,mode==="curd"?"#f7f1db":wax);
      if(changed)for(let i=0;i<6;i++)g.dot(x+(i*23)%81-39,y+22+(i%3)*12,4+(i%2),"#d7b977");
      return;
    }
    if(mode==="candle"){lamp(g,x,y,changed,t);return;}
    if(mode==="rust"){nail(g,x,y,changed?t:-1);return;}
    if(mode==="gas"){beaker(g,x,y,changed?"#edf0df":light,changed);return;}
    if(mode==="food"){apple(g,x,y,changed?"#ce9970":"#eed7a5");return;}
    for(let i=0;i<(changed?6:1);i++){
      const X=x+(changed?(i%3-1)*44:0),Y=y+(changed?(Math.floor(i/3)-.5)*70:0),r=changed?22:66;
      g.poly([[X-r,Y+r*.56],[X-r*.66,Y-r*.62],[X+r*.55,Y-r*.75],[X+r,Y+r*.55]],"#7490a5",ink);
    }
  }
  function compare(g,mode,t,labels=["Before","After"],allow=true){
    depict(g,mode,150,153,false,t);depict(g,mode,450,153,allow&&t>.36,t);arrow(g,270,158,61);
    g.text(labels[0],150,285,ink,19);g.text(labels[1],450,285,ink,19);g.text("Virtual illustration",300,338,teal,16);
  }
  function preset(id,draw,perform,explain){
    const view=visual(id,draw);
    const run=()=>{const msg=perform();say(id,msg);view.animate();};
    click(id+"-run",run);
    click(id+"-why",()=>say(id,explain()));
    click(id+"-reset",()=>{
      const controls=$("tool-"+id).querySelectorAll("select,input[type=checkbox]");
      controls.forEach(el=>{if(el.tagName==="SELECT")el.selectedIndex=0;else el.checked=el.defaultChecked;});
      say(id,perform());view.redraw();
    });
    return view;
  }
  let example=D.scenarios[0];
  preset("lab",(g,t)=>compare(g,example[0]==="Tearing paper"?"torn":example[0]==="Making curd"?"curd":example[3],t,["Starting example",D.categories[example[1]]]),()=>{
    example=D.scenarios[choose("lab-case")];
    const mode=choose("lab-mode"),correct=choose("lab-prediction")===example[1];
    note("lab",mode===2?example[2]:D.categories[example[1]]+". "+example[2]);
    return mode===2?"Give a classification based on the written evidence.":(correct?"Prediction matches. ":"Reconsider your prediction. ")+D.categories[example[1]]+".";
  },()=>example[2]);

  function particleSet(g,x,y,state){
    g.box(x-88,y-65,176,130,"#e7f3fa",grey);
    const points=state==="solid"?Array.from({length:15},(_,i)=>[(i%5-2)*23,(Math.floor(i/5)-1)*21]):
      state==="liquid"?Array.from({length:15},(_,i)=>[(i%5-2)*24+(i%2)*5,12+Math.floor(i/5)*12+(i%3)*3]):
      [[-65,-40],[-28,-14],[0,-35],[22,-2],[64,-43],[-70,31],[-36,40],[3,31],[46,42],[69,17],[-20,-38],[15,-49],[44,-29],[-51,4],[20,47]];
    points.forEach(([dx,dy])=>g.dot(x+dx,y+dy,4.8,blue));
    g.text(state[0].toUpperCase()+state.slice(1),x,y+101,ink,20);
  }
  let phase=D.phases[0];
  preset("states",(g,t)=>{
    particleSet(g,150,143,phase[3]);particleSet(g,450,143,t>.5?phase[4]:phase[3]);arrow(g,272,142,56);
    g.text(phase[1],300,322,teal,23);
  },()=>{phase=D.phases[choose("states-case")];note("states",phase[2]);return phase[0]+". "+phase[1]+". The substance remains water.";},()=>phase[2]);

  function timeline(id,render,report,reason,onChange=[]){
    let timer=0;
    const slider=$(id+"-time"),max=Number(slider.max);
    const scene=visual(id,g=>render(g,Number(slider.value)/max));
    const visible=()=>{const r=scene.canvas.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;};
    const pause=()=>{clearTimeout(timer);timer=0;};
    const update=()=>{
      $(id+"-time-reading").value=slider.value;
      say(id,report(Number(slider.value),max));scene.redraw();
    };
    function advance(){
      if(!visible()||!$("tool-"+id).open||Number(slider.value)>=max){pause();return;}
      timer=setTimeout(()=>{slider.valueAsNumber++;update();advance();},550);
    }
    click(id+"-run",()=>{
      pause();
      if(Number(slider.value)>=max)slider.value=0;
      update();
      if(visible())advance();
      else{scene.canvas.scrollIntoView({block:"center",behavior:motion.matches?"instant":"smooth"});timer=setTimeout(advance,400);}
    });
    click(id+"-pause",pause);
    click(id+"-reset",()=>{pause();slider.value=0;update();});
    click(id+"-why",()=>say(id,reason));
    on(id+"-time","input",()=>{pause();update();});
    on("tool-"+id,"toggle",()=>{if(!$("tool-"+id).open)pause();else update();});
    onChange.forEach(control=>on(control,"change",()=>{pause();slider.value=0;update();}));
    update();
  }
  timeline("ice",(g,t)=>{
    const warm=choose("ice-case")===0;
    const solid=warm?1-t:t;
    if(solid>.12)iceBlock(g,300,154,1-solid);
    if(solid<.93)beaker(g,300,203,light,false,.81*(1-solid));
    g.text(warm?"Melting when energy enters":"Freezing as energy leaves",300,330,teal,18);
  },(step,max)=>{
    const warm=choose("ice-case")===0;
    const condition=step===0?(warm?"Solid water":"Liquid water"):step===max?(warm?"Liquid water":"Solid water"):"A mixture of ice and liquid water";
    note("ice","Water keeps its chemical identity throughout this model.");
    return "Step "+step+". "+condition+".";
  },"Melting and freezing are opposite changes of state for water.",["ice-case"]);

  let reversal=D.reversible[0];
  preset("reverse",(g,t)=>{
    let kind=reversal[4];
    if(reversal[0]==="Tearing paper")kind="torn";
    if(reversal[0]==="Cooking batter")kind="batter";
    depict(g,kind,150,153,true,t);
    depict(g,kind,450,153,!reversal[3]||t<.37,t);
    arrow(g,270,158,61);
    g.text("After the first change",150,285,ink,17);
    g.text(reversal[3]?"Original state recoverable":"Starting form not recovered",450,285,ink,17);
  },()=>{
    reversal=D.reversible[choose("reverse-case")];
    note("reverse",reversal[1]+". "+reversal[2]);
    return (choose("reverse-prediction")===Number(!reversal[3])?"Prediction matches. ":"Revisit your prediction. ")+(reversal[3]?"Reversible in this comparison.":"Irreversible in this comparison.");
  },()=>reversal[2]);

  const candleStages=[
    ["Wax melts","Solid wax becomes liquid. This is a physical change."],
    ["Liquid wax travels up the wick","Capillary action carries liquid wax. It is the same material, and can vapourise near the flame."],
    ["Wax vapour burns","Wax vapour reacts with oxygen. The products of complete combustion include carbon dioxide and water."],
    ["Liquid wax freezes","The wax can solidify as it cools. This is a physical change."],
    ["Covered-candle comparison","The flame goes out when available oxygen can no longer sustain it."],
    ["Fire triangle","Combustion requires fuel, available oxygen and enough heat to reach ignition."]
  ];
  let candleStage=0,burning=true;
  preset("candle",(g,t)=>{
    const covered=candleStage===4;
    if(covered){g.box(198,48,207,227,"#e9f4f8",grey);}
    lamp(g,300,192,burning&&candleStage!==3&&(!covered||t<.37),t);
    if(candleStage===1)g.line([300,158],[300,133],ochre,6);
    if(candleStage===5){
      g.text("Fuel",135,87,teal,21);g.text("Oxygen",465,87,teal,21);g.text("Ignition",300,40,teal,21);
    }
    g.text(candleStages[candleStage][0],300,326,ink,20);
  },()=>{
    candleStage=choose("candle-case");
    burning=["fuel","oxygen","heat"].every(input=>$("candle-"+input).checked);
    note("candle",candleStages[candleStage][1]);
    if(candleStage===5)return burning?"All three requirements are present in the virtual model.":"The model flame cannot continue when a requirement is missing.";
    return candleStages[candleStage][0]+". "+candleStages[candleStage][1];
  },()=>candleStages[candleStage][1]+" This comparison is virtual.");

  let observed=D.evidence[0];
  preset("evidence",(g,t)=>{
    const index=D.evidence.indexOf(observed);
    if(index===3)compare(g,"rust",t,["Clean iron","Brown deposit"]);
    else if(index===4){
      beaker(g,150,150,"#dce2f3");arrow(g,269,145);beaker(g,453,150,t>.42?"#cda3d0":"#dce2f3");
      g.text("Mixed colours",300,310,teal,19);
    }else{
      beaker(g,300,152,index===1&&t>.45?"#edf0df":light,index!==1||t<.55);
      g.text(observed[1],300,305,teal,19);
    }
  },()=>{
    observed=D.evidence[choose("evidence-case")];
    note("evidence",observed[2]);
    return observed[1]+". "+(choose("evidence-prediction")===Number(!observed[3])?"Prediction matches.":"Read the evidence and try again.");
  },()=>observed[2]);

  let gasTrial=D.gas[0];
  preset("gas",(g,t)=>{
    beaker(g,150,156,light,gasTrial[3]&&t>.16);
    beaker(g,450,156,gasTrial[3]&&t>.47?"#eff2e4":light);
    arrow(g,270,149,62);
    g.text("Starting mixture",150,292,ink,18);g.text(gasTrial[3]?"Cloudy limewater":"Clear limewater",450,292,ink,18);
    g.text("Separate virtual test",300,334,teal,16);
  },()=>{
    gasTrial=D.gas[choose("gas-case")];note("gas",gasTrial[2]);
    return gasTrial[1]+" "+(choose("gas-prediction")===Number(!gasTrial[3])?"Prediction matches.":"Compare the result with your prediction.");
  },()=>gasTrial[2]);

  timeline("rust",(g,t)=>{
    const c=choose("rust-case"),strength=D.conditions[c][2]*Math.max(0,t-.18);
    nail(g,150,160,c===0?-1:strength,c!==2);nail(g,450,160,-1,true);
    g.text(D.conditions[c][0],150,285,ink,16);g.text("Dry-air control",450,285,ink,17);
    g.text(strength>.08?"Visible rust in exposed sample":"No visible deposit in the sample",300,333,teal,17);
  },(step,max)=>{
    const c=D.conditions[choose("rust-case")],rust=c[2]*Math.max(0,step/max-.18)>.08;
    note("rust",c[1]+". These are model days and do not predict actual corrosion rates.");
    return "Day "+step+". "+(rust?"A brown deposit appears.":"No visible rust yet.");
  },"Iron needs both water and available oxygen to form ordinary rust. This is a qualitative model.",["rust-case"]);

  function crystal(g,x,y,r){
    g.poly([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],"#eefbff",blue);
    g.line([x,y-r],[x,y+r],grey,1.5);
  }
  timeline("crystals",(g,t)=>{
    const grows=choose("crystals-case")===0;
    beaker(g,300,161,light,false,grows?1-t*.88:1);
    if(grows)for(let i=0;i<Math.floor(t*7);i++)crystal(g,256+(i%4)*26,223+Math.floor(i/4)*12,8+i%3);
    g.text(grows?"Water leaves the model solution":"Water retained in this model",300,310,teal,18);
  },(step,max)=>{
    const grows=choose("crystals-case")===0;
    note("crystals","This comparison shows qualitative crystal growth, not crystal size or a real growth rate.");
    return "Step "+step+". "+(!grows?"The model solution stays covered and gives no visible crystals.":step/max>.34?"Solid crystals appear in the model.":"Water leaves and the solution becomes more concentrated.");
  },"As water leaves, a suitable salt solution can deposit solid crystals.",["crystals-case"]);
  const recovery=[
    ["Salt dissolves","Salt disperses in the water. It has not vanished."],
    ["Solid salt is recovered","Water leaves the solution and solid salt remains in this example."],
    ["Water can be recovered","Cooling the collected water vapour can produce liquid water again."]
  ];
  let recoveryStage=0;
  preset("dissolve",(g,t)=>{
    beaker(g,150,159,light,false,1);
    beaker(g,450,159,light,false,recoveryStage===1?.1:.72);
    arrow(g,270,156,61);
    if(recoveryStage!==2)for(let i=0;i<6;i++)crystal(g,recoveryStage===1&&t>.44?420+i*12:120+i*12,recoveryStage===0&&t>.44?215-i*5:225,4);
    g.text(recovery[recoveryStage][0],300,317,teal,20);
  },()=>{
    recoveryStage=choose("dissolve-case");note("dissolve",recovery[recoveryStage][1]);return recovery[recoveryStage][0]+".";
  },()=>recovery[recoveryStage][1]);

  let food=D.kitchen[0];
  preset("kitchen",(g,t)=>compare(g,food[0]==="Curd forming"?"curd":food[0]==="Cooking batter"?"batter":food[3],t,["Starting ingredients","After the selected change"]),()=>{
    food=D.kitchen[choose("kitchen-case")];note("kitchen",food[2]);
    return D.categories[food[1]]+". "+(choose("kitchen-prediction")===food[1]?"Prediction matches.":"Review which part of the process is being classified.");
  },()=>food[2]);

  timeline("fruit",(g,t)=>{
    const treated=choose("fruit-case")===1;
    apple(g,155,154,"#f1d9a9");apple(g,448,154,"#f1d9a9");
    const spots=Math.floor(t*(treated?5:15));
    for(let i=0;i<spots;i++)g.dot(414+(i*19)%71,129+(i*31)%43,3+i%4,ochre);
    g.text("Fresh reference",155,278,ink,18);g.text(treated?"Lemon-treated example":"Untreated example",445,278,ink,18);
  },step=>{
    const treated=choose("fruit-case")===1;
    note("fruit","Compare like slices with the same exposure time. Real results vary by fruit and treatment.");
    return "Step "+step+". "+(step===0?"Both slices start with a light surface.":treated?"Lemon treatment can slow the model browning.":"Browning develops in the untreated model.");
  },"Enzymatic browning can occur in cut fruit exposed to oxygen. Lemon juice can slow it in some cases.",["fruit-case"]);

  function world(){
    const [name,short,reason]=D.world[choose("world-case")];say("world",name+". "+short);note("world",reason);
  }
  click("world-show",world);on("world-case","change",world);world();

  Object.entries(L.quizzes).forEach(([id,[,,questions]])=>{
    let index=0,completed=false;
    const correct=new Set();
    const escapeKey="vyasa-class7-changes-escape-v1";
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
        const text="VYASA ACADEMY\nYoung Science Explorer\nClass 7 CBSE Science · Changes Around Us: Physical and Chemical\nAll six Science Transformation Escape Room challenges completed.\n";
        const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
        showDownloads("vyasa-young-science-explorer-certificate.txt",url);
        setTimeout(()=>URL.revokeObjectURL(url),1000);
      });
    }
    function renderQuestion(){
      const [prompt,choices]=questions[index];
      work(id).textContent=id==="escape"&&completed?"Young Science Explorer achievement earned.":prompt;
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
  const bookKey="vyasa-class7-changes-notebook-v1";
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
    showDownloads("changes-observation.txt",url);
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    say("notebook","Text export requested.");
  });
  click("notebook-print",()=>{
    if(!draft().some(Boolean)){say("notebook","Enter an investigation before printing.");return;}
    const record=document.createElement("section"),heading=document.createElement("h1"),fields=document.createElement("p");
    record.className="discovery-print-record";heading.textContent="Vyasa Academy · Changes investigation";fields.textContent=toText();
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
