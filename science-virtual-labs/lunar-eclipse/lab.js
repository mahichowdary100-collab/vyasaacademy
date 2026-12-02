(() => {
  "use strict";
  const $=selector=>document.querySelector(selector), all=selector=>[...document.querySelectorAll(selector)];
  const G=window.LunarLabGeometry;
  const calcKeys=["travel","incline","node","bearing","solarDistance","lunarDistance"];
  const cameraDefault={view:"space",zoom:.81,yaw:-.12,pitch:.13,pan:[0,0]};
  const state={...G.defaults,...cameraDefault,pan:[0,0],labels:true,shadow:true,path:false,planes:false,air:0};
  const canvas=$("#scene"), chart=$("#chart");
  const fmt=(value,decimals=0)=>value.toLocaleString("en-IN",{maximumFractionDigits:decimals});
  const percent=value=>fmt(Math.min(1,value)*100,1)+"%";
  const typeLabels={none:"No eclipse",penumbral:"Penumbral lunar eclipse",partial:"Partial lunar eclipse",total:"Total lunar eclipse"};
  const explanations={
    none:"The Moon’s disc misses Earth’s shadow in this setup.",
    penumbral:"The Moon has entered the region where Earth blocks only part of the Sun.",
    partial:"Only part of the Moon’s disc is inside Earth’s dark inner shadow.",
    total:"The full Moon disc is inside Earth’s umbra. Filtered light can give it a copper tint."
  };
  const notes={
    space:"Planet sizes, distances and vertical offsets are exaggerated to make the geometry visible.",
    observer:"The north-up simulated view shows the illuminated lunar surface and shadow. Atmospheric colour is illustrative.",
    moon:"Simulated viewpoint from the Moon. Earth covers some or all of the Sun during alignment. The atmospheric rim is illustrative.",
    top:"Top view looks down on Earth’s orbital plane. The out-of-plane height is clearest in Side view.",
    side:"Side view shows orbital inclination. Sizes and offsets are exaggerated.",
    scale:"Relative body diameters are shown with independent spacing. Earth and Moon are tiny on the Sun’s scale."
  };
  const chartLabels={
    coverage:"Gold shows umbra coverage. Blue shows penumbra-only coverage. Select a point on the chart or use the Moon position slider.",
    distance:"Distance in kilometres between the lunar centre and the shadow axis. Select a point or use the Moon position slider.",
    brightness:"Illustrative brightness index, combining phase and geometric shadow coverage. It is not measured brightness."
  };
  const time=value=>(Math.abs(value)<.05?"0":(value<0?"−":"+")+fmt(Math.abs(value),1))+" min";
  let scan=[], contacts=[], latest=G.observe(state), animation=0, last=0, visible=true, intro=false;
  let render;
  const requestDraw=()=>{if(render)drawScene();};
  render=window.LunarLabRender(canvas,requestDraw);
  function assign(next) {
    Object.assign(state,next);
    calcKeys.forEach(key=>{ $("#"+key).value=state[key]; });
    for(const key of ["labels","shadow","path","planes"])$("#"+key).checked=state[key];
    all("[data-view]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.view===state.view)));
    rebuild();
  }
  function drawScene(){
    render(latest,state);
    $("#renderer").textContent=canvas.dataset.renderer||"Canvas";
  }
  function stageText(){
    const near=contacts.find(c=>Math.abs(c.travel-state.travel)<=1.1);
    return near?.name??contacts.filter(c=>c.travel<state.travel).at(-1)?.name??"Before first contact";
  }
  function show(){
    latest=G.observe(state);
    if($("#type").textContent!==typeLabels[latest.type])$("#type").textContent=typeLabels[latest.type];
    $("#explanation").textContent=explanations[latest.type];
    $("#umbra").textContent=percent(latest.inUmbra);
    $("#penumbra").textContent=percent(latest.inPenumbra);
    $("#axis").textContent=fmt(latest.offset)+" km";
    $("#phase").textContent=latest.phase+" · "+percent(latest.lit)+" lit";
    $("#magnitude").textContent=fmt(latest.magnitude,3);
    $("#time").textContent=time(latest.minutes);
    $("#angle").textContent=fmt(state.incline,2)+"°";
    $("#contact").textContent=contacts.length?stageText():"No contacts in interval";
    $("#travel-out").value=Math.round(state.travel);
    for(const key of ["incline","node","bearing"])$("#"+key+"-out").value=fmt(state[key],2)+"°";
    $("#solarDistance-out").value=fmt(state.solarDistance/1e6,3)+" million km";
    $("#lunarDistance-out").value=fmt(state.lunarDistance)+" km";
    $("#scene-description").textContent=notes[state.view];
    for(const b of all("#contacts button"))b.setAttribute("aria-current",String(Math.abs(Number(b.dataset.contact)-state.travel)<=1.1));
    drawScene();drawChart();
  }
  function rebuild(){
    scan=Array.from({length:101},(_,i)=>G.observe({...state,travel:i*2-100}));
    contacts=G.contacts(state);
    const holder=$("#contacts");holder.replaceChildren();
    if(!contacts.length){
      const p=document.createElement("span");p.textContent="This interval contains no eclipse contacts. Try another preset or change alignment.";holder.append(p);
    }else for(const event of contacts){
      const b=document.createElement("button");
      b.type="button";b.dataset.contact=event.travel;
      b.setAttribute("aria-label",event.name+" at "+time(event.minutes));
      const image=document.createElement("img");image.src="assets/"+(event.type==="none"?"normal":event.type)+".webp";image.alt="";image.loading="lazy";
      b.append(image,document.createTextNode(event.name+" · "+time(event.minutes)));
      b.addEventListener("click",()=>{stop();move(event.travel);});
      holder.append(b);
    }
    show();
  }
  function move(travel) {
    state.travel=Math.max(-100,Math.min(100,travel));
    $("#travel").value=Math.round(state.travel);
    show();
  }
  function stop(){
    cancelAnimationFrame(animation);animation=0;last=0;intro=false;
    $("#play").disabled=false;$("#pause").disabled=true;
  }
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  function start(roll=false){
    if(animation)return;
    if(state.travel>=100)move(-100);
    intro=roll;
    $("#play").disabled=true;$("#pause").disabled=false;
    animation=requestAnimationFrame(tick);
  }
  function tick(now){
    if(!visible||document.hidden){last=0;animation=requestAnimationFrame(tick);return;}
    const delta=last?Math.min(.07,(now-last)/1000):0;last=now;
    if(intro&&!reduced.matches&&state.travel>-28&&state.travel<32&&state.view==="space"){
      state.view="observer";all("[data-view]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.view===state.view)));
    }
    move(state.travel+delta*17*Number($("#speed").value));
    if(state.travel<100)animation=requestAnimationFrame(tick);
    else stop();
  }

  function drawChart(){
    const w=chart.clientWidth,h=chart.clientHeight;
    if(!w||!h||!scan.length)return;
    const d=Math.min(2,devicePixelRatio||1),mode=$("#chart-mode").value;
    if(chart.width!==Math.round(w*d)||chart.height!==Math.round(h*d)){chart.width=Math.round(w*d);chart.height=Math.round(h*d);}
    const ctx=chart.getContext("2d");ctx.setTransform(chart.width/w,0,0,chart.height/h,0,0);ctx.clearRect(0,0,w,h);
    const max=mode==="distance"?Math.max(1000,Math.ceil(Math.max(...scan.map(s=>s.offset))/1000)*1000):100;
    const x=i=>54+(w-69)*i/100, y=value=>h-29-(h-49)*value/max;
    ctx.font="12px system-ui";ctx.fillStyle="#d3def2";ctx.textAlign="right";
    for(let i=0;i<=4;i++){
      const p=y(max*i/4);ctx.strokeStyle="#2e4768";ctx.beginPath();ctx.moveTo(54,p);ctx.lineTo(w-15,p);ctx.stroke();
      ctx.fillText(fmt(max*i/4),47,p+4);
    }
    ctx.textAlign="center";
    for(const i of [0,25,50,75,100])ctx.fillText(time(scan[i].minutes),x(i),h-7);
    const metrics=mode==="coverage"?[["#f7bb72",s=>s.inUmbra*100],["#83b9ff",s=>s.inPenumbra*100]]:
      mode==="distance"?[["#83b9ff",s=>s.offset]]:[["#eaa079",s=>100*s.lit*(1-.85*s.inUmbra-.18*s.inPenumbra)]];
    for(const [color,calc] of metrics){
      ctx.strokeStyle=color;ctx.lineWidth=2.6;ctx.beginPath();
      scan.forEach((s,i)=>i?ctx.lineTo(x(i),y(calc(s))):ctx.moveTo(x(i),y(calc(s))));ctx.stroke();
    }
    ctx.strokeStyle="#f5f2f0";ctx.lineWidth=1;ctx.beginPath();
    const current=x((state.travel+100)/2);ctx.moveTo(current,18);ctx.lineTo(current,h-29);ctx.stroke();
    $("#chart-caption").textContent=chartLabels[mode]+" Current: "+time(latest.minutes)+", "+
      (mode==="distance"?fmt(latest.offset)+" km":mode==="brightness"?percent(latest.lit*(1-.85*latest.inUmbra-.18*latest.inPenumbra)):"umbra "+percent(latest.inUmbra)+", penumbra "+percent(latest.inPenumbra))+".";
  }
  const setView=view=>{
    Object.assign(state,cameraDefault,{view,pan:[0,0]});
    all("[data-view]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.view===view)));
    show();
  };
  const playPreset=(preset,view)=>{
    stop();if(view)setView(view);assign(G.preset(preset));if(preset==="sequence"&&!reduced.matches)start();
  };
  all("[data-preset]").forEach(button=>button.addEventListener("click",()=>playPreset(button.dataset.preset)));
  all("[data-view]").forEach(button=>button.addEventListener("click",()=>{intro=false;setView(button.dataset.view);}));
  all("[data-tilt]").forEach(button=>button.addEventListener("click",()=>{stop();assign({incline:Number(button.dataset.tilt)});}));
  calcKeys.forEach(key=>$("#"+key).addEventListener("input",()=>{
    stop();const v=Number($("#"+key).value);
    if(key==="travel")move(v);else assign({[key]:v});
  }));
  for(const key of ["labels","shadow","path","planes"])$("#"+key).addEventListener("change",()=>{state[key]=$("#"+key).checked;show();});
  const atmosphereSteps=[
    "Sunlight arrives at the edge of Earth’s atmosphere.",
    "Shorter wavelengths scatter more strongly. Blue marks show a few directions.",
    "Some remaining light refracts through the atmosphere and bends into Earth’s shadow.",
    "Filtered red and orange light can travel along the bent paths toward the Moon.",
    "Light reaching the rocky lunar surface is reflected.",
    "From Earth, much of the lunar disc may appear copper-red during totality."
  ];
  function drawAtmosphere(){
    const stage=Number($("#light-step").value), target=$("#atmosphere-diagram"), ctx=target.getContext("2d");
    $("#light-step-out").value=stage;$("#light-note").textContent=atmosphereSteps[stage-1];
    ctx.fillStyle="#091427";ctx.fillRect(0,0,560,210);
    function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
    function path(color,width,segments){ctx.beginPath();segments.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();}
    dot(55,102,33,"#f7bf65");
    dot(279,102,50,"#437b9c");dot(279,102,43,"#1c4e6e");
    dot(500,102,25,stage>=6?["#c37148","#974332","#66312d"][state.air]:"#646e7f");
    for(const sign of [-1,1]){
      const y=102+sign*47;
      path("#f5d891",3,[[87,102+sign*16],[250,y]]);
      if(stage>=2)path("#90bfff",2,[[249,y],[231,y+sign*24],[214,y+sign*31]]);
      if(stage>=3)path(stage>=4?["#f2a05b","#c56f48","#9e5040"][state.air]:"#e2b587",3,[[250,y],[272,y+sign*2],[296,y],[471,stage>=4?102+sign*6:y*.8+21]]);
      if(stage>=5)path("#cb8e75",2,[[477,102+sign*5],[439,102+sign*19]]);
    }
    ctx.font="600 15px system-ui";ctx.textAlign="center";ctx.fillStyle="#f0f4ff";
    ctx.fillText("Sun",55,183);ctx.fillText("Earth’s atmosphere",280,183);ctx.fillText("Moon",500,183);
  }
  $("#light-step").addEventListener("input",drawAtmosphere);
  $("#realistic").addEventListener("click",()=>{setView("space");assign({labels:false,shadow:false,path:false,planes:false});});
  $("#scientific").addEventListener("click",()=>{setView("side");assign({labels:true,shadow:true,path:true,planes:true});});
  $("#air").addEventListener("change",()=>{
    state.air=Number($("#air").value);
    $("#air-note").textContent=["The approximate total eclipse is brighter and more orange.","The example is dimmer with a deeper red tint.","Extra aerosols can make some eclipses markedly darker."][state.air];
    show();drawAtmosphere();
  });
  $("#air-note").textContent="The selected atmosphere changes the simulated Moon’s tint during totality.";
  $("#blood-view").addEventListener("click",()=>{playPreset("central","observer");$("#experiment").scrollIntoView();});
  $("[data-intro]").addEventListener("click",()=>{
    stop();setView("space");assign(G.preset("sequence"));
    $("#experiment").scrollIntoView();if(!reduced.matches)start(true);
  });
  $("#play").addEventListener("click",()=>start());$("#pause").addEventListener("click",stop);
  $("#back").addEventListener("click",()=>{stop();move(Math.round(state.travel)-1);});
  $("#next").addEventListener("click",()=>{stop();move(Math.round(state.travel)+1);});
  $("#restart").addEventListener("click",()=>{stop();move(-100);});
  $("#chart-mode").addEventListener("change",drawChart);
  chart.addEventListener("click",event=>{stop();move((event.offsetX-54)/(chart.clientWidth-69)*200-100);});
  $("#full").addEventListener("click",async ()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await $("#stage").requestFullscreen();}
    catch{$("#renderer").textContent="Fullscreen unavailable in this browser";}
  });
  function download(name,blob){
    const url=URL.createObjectURL(blob),link=document.createElement("a");
    link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  $("#snapshot").addEventListener("click",()=>canvas.toBlob(blob=>{if(blob)download("vyasa-lunar-eclipse.png",blob);}));
  function zoom(factor){state.zoom=Math.min(1.8,Math.max(.45,state.zoom*factor));drawScene();}
  all("[data-camera]").forEach(button=>button.addEventListener("click",()=>{
    if(button.dataset.camera==="reset")setView(state.view);
    else zoom(button.dataset.camera==="plus"?1.12:1/1.12);
  }));
  canvas.addEventListener("keydown",event=>{
    if(event.key==="+"||event.key==="="){event.preventDefault();zoom(1.12);return;}
    if(event.key==="-"){event.preventDefault();zoom(1/1.12);return;}
    const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if(!direction||state.view!=="space")return;
    event.preventDefault();
    if(event.shiftKey){state.pan[0]+=direction[0]*.03;state.pan[1]-=direction[1]*.03;}
    else {state.yaw+=direction[0]*.07;state.pitch=Math.max(-1.45,Math.min(1.45,state.pitch+direction[1]*.07));}
    drawScene();
  });
  let drag;
  canvas.addEventListener("pointerdown",event=>{
    if(state.view!=="space")return;
    drag=[event.clientX,event.clientY,event.shiftKey||event.button===1];canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove",event=>{
    if(!drag)return;
    const dx=event.clientX-drag[0],dy=event.clientY-drag[1];
    if(drag[2]){state.pan[0]+=dx/canvas.clientHeight;state.pan[1]-=dy/canvas.clientHeight;}
    else {state.yaw+=dx*.008;state.pitch=Math.max(-1.45,Math.min(1.45,state.pitch-dy*.008));}
    drag=[event.clientX,event.clientY,drag[2]];drawScene();
  });
  ["pointerup","pointercancel","lostpointercapture"].forEach(type=>canvas.addEventListener(type,()=>{drag=null;}));
  if("ResizeObserver" in window)new ResizeObserver(()=>{drawScene();drawChart();}).observe($("#stage"));
  if("IntersectionObserver" in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible&&animation)stop();}).observe($("#experiment"));
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
  if(matchMedia("(max-width: 600px)").matches)$(".advanced").open=false;
  drawAtmosphere();stop();assign({});window.installLunarLearning?.({get:()=>({...state,...latest}),apply:playPreset,download});
})();
