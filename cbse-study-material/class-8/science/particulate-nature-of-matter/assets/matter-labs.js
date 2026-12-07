(() => {
  "use strict";
  const M=window.VyasaMatter;
  const $=selector=>document.querySelector(selector);
  const notebook=$("[data-matter-notebook]");
  if(!M||!notebook)return;
  const colour={ink:"#122b49",blue:"#1a728f",amber:"#aa521c",green:"#287858",pale:"#edf6fc"};
  const fmt=n=>Number(n.toFixed(2)).toString();
  const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
  const report=(message,rows,scene)=>({message,rows,scene});
  const key="vyasa:class8:matter:observations";
  let records=[];
  try{
    const saved=JSON.parse(localStorage.getItem(key)||"[]");
    if(Array.isArray(saved))records=saved.filter(r=>Array.isArray(r)&&r.length===2&&r.every(x=>typeof x==="string"));
  }catch{}
  function refresh(message){
    notebook.replaceChildren(...records.map(([name,value],i)=>{
      const item=make("li",name+" · "+value+" ");
      const button=make("button","Remove");
      button.type="button";button.setAttribute("aria-label","Remove observation "+(i+1));
      button.onclick=()=>{records.splice(i,1);refresh("Observation removed.");};
      item.append(button);return item;
    }));
    $("[data-matter-export]").disabled=!records.length;
    $("[data-matter-clear]").disabled=!records.length;
    if(!message)return;
    try{localStorage.setItem(key,JSON.stringify(records));}
    catch{message+=" Local storage is unavailable.";}
    $("[data-matter-notebook-status]").textContent=message;
  }
  $("[data-matter-clear]").onclick=()=>{
    if(window.confirm("Clear virtual observations in this browser?")){records=[];refresh("Notebook cleared.");}
  };
  $("[data-matter-export]").onclick=()=>{
    const csv=[["Lab","Observation"],...records].map(r=>r.map(x=>'"'+x.replaceAll('"','""')+'"').join(",")).join("\r\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="vyasa-matter-observations.csv";a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  refresh();
  function table(host,rows){
    const t=document.createElement("table"),head=t.createTHead().insertRow();
    for(const title of ["Reading","Model value"]){const th=make("th",title);th.scope="col";head.append(th);}
    const body=t.createTBody();
    for(const [name,value] of rows)body.insertRow().append(make("td",name),make("td",value));
    host.replaceChildren(t);
  }
  function line(ctx,coords,stroke=colour.ink,width=3){
    ctx.beginPath();ctx.moveTo(...coords[0]);coords.slice(1).forEach(p=>ctx.lineTo(...p));
    ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
  }
  function label(ctx,text,x,y,size=19){
    ctx.fillStyle=colour.ink;ctx.font=size+"px system-ui";ctx.textAlign="center";ctx.fillText(text,x,y,680);
  }
  function dot(ctx,x,y,r,fill){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  }
  function arrow(ctx,x,y,dx,dy,fill=colour.amber){
    if(Math.hypot(dx,dy)<2)return;
    const t=Math.atan2(dy,dx),a=x+dx,b=y+dy;
    line(ctx,[[x,y],[a,b]],fill,5);
    line(ctx,[[a-12*Math.cos(t-.6),b-12*Math.sin(t-.6)],[a,b],[a-12*Math.cos(t+.6),b-12*Math.sin(t+.6)]],fill,4);
  }
  function draw(canvas,s){
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    ctx.fillStyle=colour.pale;ctx.fillRect(0,0,720,310);
    label(ctx,s.title,360,38,24);
    if(s.kind==="particles"){
      const left=130,width=460,top=61,bottom=252;
      ctx.fillStyle="#d4eaf2";ctx.fillRect(left,top,width,bottom-top);
      ctx.strokeStyle=colour.ink;ctx.lineWidth=3;ctx.strokeRect(left,top,width,bottom-top);
      const moment=Math.min(600,s.time);
      const primary=M.positions(s.phase,s.temp,moment,s.volume,s.count);
      const switched=s.secondary?Math.round(s.count*s.fraction):0;
      const points=switched?primary.slice(0,s.count-switched).concat(M.positions(s.secondary,s.temp,moment,s.volume,s.count).slice(-switched)):primary;
      for(const [i,[x,y,z]] of points.entries()){
        const px=left+width*(.92*x+.04*z+.02),py=bottom-(bottom-top)*(.92*y+.04*z+.02);
        dot(ctx,px,py,7,i%4===0?colour.amber:colour.blue);
      }
      label(ctx,s.caption,360,284,17);
    }else if(s.kind==="mixture"){
      const bottom=245,level=bottom-75-s.apparent*.36;
      ctx.fillStyle="#a6d5e6";ctx.fillRect(235,level,250,bottom-level);
      line(ctx,[[235,80],[235,bottom],[485,bottom],[485,80]],colour.ink,4);
      const dissolved=Math.round(s.sugar?18*s.dispersed/s.sugar:0), residue=s.sugar?18-dissolved:0;
      for(let i=0;i<dissolved;i++)dot(ctx,260+(i*73)%210,level+17+(i*61)%Math.max(1,bottom-level-40),5,colour.amber);
      for(let i=0;i<residue;i++)dot(ctx,266+i*11,bottom-10,5,colour.amber);
      label(ctx,"Same total mass · amount dispersed changes",360,284,17);
    }else if(s.kind==="diffusion"){
      const x=108,w=42,max=Math.max(...s.bins,1);
      for(const [i,d] of s.bins.entries()){
        ctx.fillStyle="rgb("+Math.round(220-115*d/max)+","+Math.round(230-145*d/max)+","+Math.round(241-30*d/max)+")";
        ctx.fillRect(x+w*i,90,w-2,75);
        const h=70*d/max;
        ctx.fillStyle=colour.blue;ctx.fillRect(x+w*i+6,244-h,w-14,h);
      }
      label(ctx,"From release region (left) to far end (right)",360,281,17);
    }else if(s.kind==="interaction"){
      const gap=58+s.distance*38, left=360-gap/2, right=360+gap/2;
      dot(ctx,left,151,35,colour.blue);dot(ctx,right,151,35,colour.amber);
      const sign=s.type.startsWith("Attraction")?1:s.type.startsWith("Repulsion")?-1:0;
      arrow(ctx,left,223,sign*55,0);arrow(ctx,right,223,-sign*55,0);
      label(ctx,s.type,360,277,19);
    }else if(s.kind==="curve"){
      const x=n=>101+n*515/3100,y=t=>238-(t+20)*1.13;
      for(const t of [0,50,100]){
        line(ctx,[[101,y(t)],[616,y(t)]],"#b6d1dd",1);label(ctx,t+" °C",66,y(t)+4,15);
      }
      line(ctx,[[101,70],[101,238],[616,238]],colour.ink,3);
      const points=[0,42,376,794,3051,3100].map(n=>[x(n),y(M.stateEnergy(n).temperature)]);
      line(ctx,points,colour.blue,5);
      dot(ctx,x(s.energy),y(s.temperature),9,colour.amber);
      label(ctx,"Added energy (kJ/kg) · ideal pure water",357,281,17);
    }else if(s.values){
      const max=Math.max(1,...s.values.map(v=>v[1])),w=560/s.values.length;
      for(const [i,[name,n]] of s.values.entries()){
        const x=80+w*(i+.5),h=137*n/max;
        ctx.fillStyle=i?colour.amber:colour.blue;ctx.fillRect(x-26,234-h,52,h);
        label(ctx,fmt(n),x,224-h,17);label(ctx,name,x,270,16);
      }
    }else{
      label(ctx,s.main,360,149,34);
      label(ctx,s.caption,360,221,19);
    }
  }
  function run(id,v,state,action){
    const n=k=>Number(v(k)), temp=n("temp"), time=n("time");
    if(id==="museum"){
      const item=v("item"),physical=["air","water","chalk"].includes(item), reveal=v("reveal");
      return report(reveal?(physical?"Matter. It has mass and occupies space.":"A phenomenon that can carry energy. Matter may participate in it."):"Predict whether the selected example is matter.",
        [["Display",item],["Classification",reveal?(physical?"Matter":"Phenomenon"):"Hidden"]],{title:"Matter or phenomenon?",main:item,caption:reveal?(physical?"Mass and space":"Energy and perception"):"Classification hidden"});
    }
    if(id==="scale"){
      const i=n("zoom"), t=["Chalk stick","Visible fragments","Powder grains","Conceptual particle scale"][i];
      return report(t+". The final view is a model, and the drawn dots are greatly enlarged.",
        [["View",t],["Directly visible",i<3?"At suitable magnification":"Symbolic representation"]],i===3?{kind:"particles",title:t,phase:"solid",temp:20,time:0,volume:1,count:24,caption:"Enlarged particle symbols"}:{title:"From bulk object to particle model",main:t,caption:"Display is schematic and has no absolute scale"});
    }
    if(id==="arrangement"||id==="motion"||id==="compression"||id==="pressure"){
      const phase=v("phase")||"gas",volume=Number(v("volume")||1),count=Number(v("count")||24);
      const gas=M.gas(volume,temp,count);
      const description={solid:"Particles vibrate near chosen sites.",liquid:"Particles stay close while moving around neighbours.",gas:"Particles move through the available chamber."}[phase];
      const rows=[["Temperature (°C)",temp],["Relative average speed",fmt(M.thermal(temp))],["Displayed particles",count]];
      if(phase==="gas")rows.push(["Relative volume",volume],["Ideal relative pressure",fmt(gas.pressure)],["Relative spacing",fmt(gas.spacing)]);
      return report(description+(id==="pressure"?" The numerical pressure is an ideal-gas ratio.":""),rows,
        {kind:"particles",title:"Particle motion and arrangement",phase,temp,time:time*.22,volume,count,caption:description});
    }
    if(id==="spacing"){
      const r=M.dissolving(n("water"),n("sugar"),n("progress"));
      return report("The dispersed amount changes; the model keeps "+fmt(r.mass)+" g inside.",
        [["Solid residue (g)",fmt(r.residue)],["Dispersed sugar (g)",fmt(r.dispersed)],["Total mass (g)",fmt(r.mass)],["Illustrative volume index",fmt(r.apparent)]],{kind:"mixture",title:"Virtual sugar-water mixture",...r});
    }
    if(id==="interaction"){
      const distance=n("distance"),r=M.interaction(distance);
      return report(r.type+". This is a generic relative-force model.",[["Separation",distance],["Signed relative force",fmt(r.force)]],
        {kind:"interaction",title:"Interparticle interactions",type:r.type,distance});
    }
    if(id==="liquid-diffusion"||id==="gas-diffusion"){
      const r=M.diffusion(id==="gas-diffusion"?"gas":"liquid",temp,time);
      if(action==="pin")state.pinned=r.mixing;
      return report("Model mixing "+fmt(100*r.mixing)+"%. The virtual tracer stays in the closed chamber.",
        [["Simulation step",time],["Tracer total",fmt(r.total)],["Mixing (%)",fmt(100*r.mixing)],...(state.pinned===undefined?[]:[["Pinned mixing (%)",fmt(100*state.pinned)]]),...r.bins.map((x,i)=>["Region "+(i+1),fmt(x)])],
        {kind:"diffusion",title:"Relative tracer concentration",bins:r.bins});
    }
    if(id==="transform"||id==="curve"){
      const energy=n("energy"),r=M.stateEnergy(energy);
      const rows=[["Model energy (kJ/kg)",energy],["Temperature (°C)",fmt(r.temperature)],["Phase",r.phase],["Transition progress (%)",fmt(100*r.fraction)]];
      const phase=r.phase.startsWith("Solid")?"solid":r.phase==="Gas"?"gas":"liquid";
      const secondary=r.phase==="Solid + liquid"?"liquid":r.phase==="Liquid + gas"?"gas":null;
      const scene=id==="curve"?{kind:"curve",title:"Idealised heating and cooling curve",energy,temperature:r.temperature}
        :{kind:"particles",title:"Water in the selected phase",phase,temp:r.temperature,time:time*.18,volume:1,count:24,secondary,fraction:r.fraction,caption:r.phase};
      return report(r.phase+". The same water molecules are represented throughout.",rows,scene);
    }
    if(id==="evaporation"){
      const d=M.evaporation(n("area"),n("humidity"),n("wind"),temp);
      return report("This teaching model compares surface evaporation and relative cooling.",[["Relative evaporation",fmt(d.rate)],["Relative cooling",fmt(d.cooling)]],
        {title:"Surface evaporation trend",values:[["Evaporation",d.rate],["Cooling",d.cooling]]});
    }
    if(id==="conservation"){
      const mass=n("mass"),data=M.conservation(mass,mass*n("evaporated")/100,v("closed"));
      return report(v("closed")?"All material stays within the boundary.":"The chosen vessel loses mass to its surroundings.",
        [["Liquid remaining (g)",fmt(data.liquid)],["Vapour inside (g)",fmt(data.vapour)],["Escaped to surroundings (g)",fmt(data.escaped)],["Inside mass (g)",fmt(data.total)]],
        {title:"Where has the matter gone?",values:[["Liquid",data.liquid],["Vapour inside",data.vapour],["Outside",data.escaped]]});
    }
    const more=v("extra"), examples={
      diffusion:["Temperature","Sample amount",100*M.diffusion("liquid",10,35).mixing,100*M.diffusion("liquid",50,35,more?15:10).mixing,"% mixed"],
      volume:["Gas volume","Temperature",M.gas(1,20).pressure,M.gas(.5,more?45:20).pressure,"relative pressure"],
      mix:["Elapsed mixing","Sugar dose",M.dissolving(100,10,.2).residue,M.dissolving(100,more?15:10,.8).residue,"g residue"]
    };
    const [first,second,a,b,u]=examples[v("case")];
    const d=window.VyasaInquiry.fair([0,0],[1,more?1:0],0,[[first,"A","B"],[second,"Same","Changed"]]);
    if(action==="pin")state.pinned=fmt(b)+" "+u;
    return report(d.fair?"One intended factor changes, so the comparison can test it.":"Two factors change, so this comparison cannot isolate a single cause.",
      [["Changed",d.changed.join(", ")],["Trial A",fmt(a)+" "+u],["Trial B",fmt(b)+" "+u],...(state.pinned===undefined?[]:[["Pinned",state.pinned]])],
      {title:"Matched virtual observation records",values:[["Trial A",a],["Trial B",b]]});
  }
  document.querySelectorAll("[data-matter-lab]").forEach(host=>{
    const form=host.querySelector("form"),id=host.dataset.matterLab,state={};
    const v=name=>{const el=form.elements.namedItem(name);return el?.type==="checkbox"?el.checked:el?.value;};
    let available, timer;
    const stop=()=>{clearInterval(timer);timer=null;};
    function render(action){
      available=run(id,v,state,action);
      form.querySelectorAll("[data-value]").forEach(out=>{out.value=v(out.dataset.value);});
      host.querySelector("[data-matter-result]").textContent=available.message;
      table(host.querySelector("[data-matter-table]"),available.rows);
      draw(host.querySelector("[data-matter-canvas]"),available.scene);
    }
    const cursor=form.elements.namedItem(id==="curve"?"energy":"time");
    const cooling=()=>id==="curve"&&v("direction")==="cool";
    function advance(){
      if(!cursor)return;
      const delta=(id==="curve"?35:2)*(cooling()?-1:1);
      const next=Math.max(Number(cursor.min),Math.min(Number(cursor.max),Number(cursor.value)+delta));
      cursor.value=next;cursor.dispatchEvent(new Event("input",{bubbles:true}));
      if(next===Number(cooling()?cursor.min:cursor.max))stop();
    }
    form.addEventListener("submit",e=>e.preventDefault());
    form.addEventListener("input",()=>render());
    form.addEventListener("reset",()=>{stop();delete state.pinned;setTimeout(render,0);});
    form.addEventListener("click",e=>{
      const action=e.target.closest("[data-matter-action]")?.dataset.matterAction;
      if(action==="play"&&!timer){
        if(!cursor)return;
        if(Number(cursor.value)===Number(cooling()?cursor.min:cursor.max)){cursor.value=cooling()?cursor.max:cursor.min;cursor.dispatchEvent(new Event("input",{bubbles:true}));}
        timer=setInterval(advance,85);
      }
      if(action==="pause")stop();
      if(action==="next")advance();
      if(action==="pin")render(action);
    });
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
    host.querySelector("[data-matter-save]").onclick=()=>{
      const title=host.closest("section").querySelector("h2").textContent;
      const values=[available.message,...available.rows.map(([a,b])=>a+": "+b)].join(" ");
      if(!records.some(([a,b])=>a===title&&b===values))records.push([title,values]);
      if(records.length>50)records.shift();
      refresh("Observation saved.");
    };
    render();
  });
})();
