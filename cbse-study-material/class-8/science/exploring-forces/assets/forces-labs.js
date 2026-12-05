(() => {
  "use strict";
  const F=window.VyasaForces;
  if(!F)return;
  const $=selector=>document.querySelector(selector);
  const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
  const fmt=n=>Number(n.toFixed(2)).toString();
  const record=(message,rows,scene)=>({message,rows,scene});
  const palette={ink:"#112c4b",blue:"#176981",orange:"#a64e16",green:"#155f50",pale:"#eff7fc"};
  const coefficients={tile:.20,wood:.35,rubber:.62,ice:.06};
  const gravity={earth:9.8,moon:1.6,mars:3.8};
  const key="vyasa:class8:forces:observations";
  const list=$("[data-forces-notebook]");
  let saved=[];
  try{
    const raw=JSON.parse(localStorage.getItem(key)||"[]");
    if(Array.isArray(raw))saved=raw.filter(r=>Array.isArray(r)&&r.length===2&&r.every(v=>typeof v==="string"));
  }catch{}
  function showSaved(message){
    list.replaceChildren(...saved.map(([name,text],index)=>{
      const li=make("li",name+" · "+text+" ");
      const button=make("button","Remove");
      button.type="button";button.setAttribute("aria-label","Remove observation "+(index+1));
      button.onclick=()=>{saved.splice(index,1);showSaved("Observation removed.");};
      li.append(button);return li;
    }));
    $("[data-forces-export]").disabled=!saved.length;
    $("[data-forces-clear]").disabled=!saved.length;
    if(!message)return;
    try{localStorage.setItem(key,JSON.stringify(saved));}
    catch{message+=" Local storage is unavailable.";}
    $("[data-forces-notebook-status]").textContent=message;
  }
  $("[data-forces-clear]").onclick=()=>{
    if(window.confirm("Clear the saved virtual observations?")){saved=[];showSaved("Notebook cleared.");}
  };
  $("[data-forces-export]").onclick=()=>{
    const csv=[["Investigation","Observation"],...saved].map(r=>r.map(s=>'"'+s.replaceAll('"','""')+'"').join(",")).join("\r\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="vyasa-force-observations.csv";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  showSaved();
  function drawTable(host,rows){
    const table=document.createElement("table"), head=table.createTHead().insertRow();
    for(const title of ["Observation","Model result"]){const th=make("th",title);th.scope="col";head.append(th);}
    const body=table.createTBody();
    for(const [name,value] of rows)body.insertRow().append(make("td",name),make("td",value));
    host.replaceChildren(table);
  }
  function line(ctx,coords,colour=palette.ink,width=3){
    ctx.beginPath();ctx.moveTo(...coords[0]);coords.slice(1).forEach(p=>ctx.lineTo(...p));
    ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke();
  }
  function label(ctx,string,x,y,size=19){
    ctx.font=size+"px system-ui";ctx.textAlign="center";ctx.fillStyle=palette.ink;ctx.fillText(string,x,y,680);
  }
  function circle(ctx,x,y,r,colour){ctx.fillStyle=colour;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  function arrow(ctx,x,y,dx,dy,colour=palette.orange){
    if(Math.hypot(dx,dy)<2)return;
    const t=Math.atan2(dy,dx),a=x+dx,b=y+dy;
    line(ctx,[[x,y],[a,b]],colour,5);
    line(ctx,[[a-12*Math.cos(t-.55),b-12*Math.sin(t-.55)],[a,b],[a-12*Math.cos(t+.55),b-12*Math.sin(t+.55)]],colour,4);
  }
  function draw(canvas,s){
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    ctx.fillStyle=palette.pale;ctx.fillRect(0,0,720,310);
    label(ctx,s.title,360,36,24);
    if(s.kind==="vectors"){
      line(ctx,[[52,163],[668,163]],"#afc6d1");line(ctx,[[360,57],[360,263]],"#afc6d1");
      for(const [i,v] of s.vectors.entries()){
        arrow(ctx,360,163,(s.scale||3.1)*v.x,-(s.scale||3.1)*v.y,[palette.blue,palette.orange,palette.green][i]);
      }
      circle(ctx,360,163,5,palette.ink);
      label(ctx,s.caption,360,290,17);
    }else if(s.kind==="tug"){
      const x=360+Math.max(-110,Math.min(110,s.net*4));
      line(ctx,[[108,212],[610,212]],"#a2b4c8",5);
      line(ctx,[[150,133],[570,133]],"#9c642e",9);
      circle(ctx,x,133,12,palette.orange);
      arrow(ctx,150,114,-s.left*2.5,0,palette.blue);arrow(ctx,570,114,s.right*2.5,0,palette.orange);
      label(ctx,s.left+" N left",150,245);label(ctx,s.right+" N right",570,245);
    }else if(s.kind==="track"){
      const x=360+190*Math.tanh(s.position/11);
      line(ctx,[[45,221],[675,221]],"#7894a9",5);
      ctx.fillStyle=palette.blue;ctx.fillRect(x-48,154,96,49);
      circle(ctx,x-30,210,11,palette.ink);circle(ctx,x+30,210,11,palette.ink);
      arrow(ctx,x,133,s.force*5,0);
      if(s.friction)arrow(ctx,x,246,s.friction*5,0,palette.green);
      label(ctx,"Position "+fmt(s.position)+" m · view compressed",360,286,18);
    }else if(s.kind==="deform"){
      const start=104,end=280+Math.min(292,s.extension*530);
      line(ctx,[[93,101],[93,219]],palette.ink,8);
      const points=Array.from({length:190},(_,i)=>[start+(end-start)*i/189,156+30*Math.sin(i*Math.PI*16/189)]);
      line(ctx,points,palette.blue,5);circle(ctx,end,156,12,palette.orange);
      label(ctx,"Length change "+fmt(s.extension*100)+" cm · schematic",360,268,18);
    }else if(s.kind==="pair"){
      const x=70+s.gap*13;
      circle(ctx,360-x,150,34,palette.blue);circle(ctx,360+x,150,34,palette.orange);
      ctx.fillStyle="white";ctx.font="18px system-ui";ctx.fillText(s.a,360-x,157);ctx.fillText(s.b,360+x,157);
      const sign=s.type.includes("Repels")?-1:s.type.startsWith("Attracts")?1:0;
      arrow(ctx,360-x,206,sign*39,0);arrow(ctx,360+x,206,-sign*39,0);
      label(ctx,s.type,360,272,19);
    }else if(s.kind==="fall"){
      const y=233-155*Math.min(1,s.height/10);
      line(ctx,[[44,250],[678,250]],"#738ba2",4);
      circle(ctx,350,y,15,palette.blue);
      if(!s.hit){
        arrow(ctx,382,y,0,35);
        if(s.drag)arrow(ctx,320,y,0,-Math.sign(s.drag)*35,palette.green);
      }
      label(ctx,s.hit?"On the model surface":"Weight ↓ · drag arrow shown when present",360,287,17);
    }else if(s.kind==="scale"){
      const x=300,y=78;
      line(ctx,[[x,y],[x,243]],palette.ink,5);
      for(let j=0;j<=50;j++){
        const h=y+j*3.3;
        line(ctx,[[x,h],[x+(j%5===0?24:12),h]],palette.blue,j%5===0?2:1);
        if(j%5===0)label(ctx,String(j/5),x+48,h+5,14);
      }
      if(s.reading!==null)arrow(ctx,480,y+s.reading*16.5,-106,0);
      label(ctx,s.reading===null?"Over range":"Scale reading "+fmt(s.reading)+" N",400,280,18);
    }else if(s.kind==="water"){
      ctx.fillStyle="#b7dded";ctx.fillRect(175,135,370,117);
      line(ctx,[[175,106],[175,252],[545,252],[545,106]],palette.ink,5);
      const top=s.state==="Sinks"?175:135-(1-s.fraction)*65;
      ctx.fillStyle="#b86932";ctx.fillRect(321,top,78,65);
      arrow(ctx,297,top+30,0,-38,palette.blue);arrow(ctx,423,top+30,0,38);
      label(ctx,s.state,360,285,19);
    }else if(s.values){
      const max=Math.max(1,...s.values.map(v=>v[1])),dx=600/s.values.length;
      for(const [i,[title,v]] of s.values.entries()){
        const x=60+dx*(i+.5),h=130*v/max;
        ctx.fillStyle=i?palette.orange:palette.blue;ctx.fillRect(x-30,227-h,60,h);
        label(ctx,fmt(v),x,214-h,17);label(ctx,title,x,267,17);
      }
    }else{
      label(ctx,s.summary,360,174,23);
    }
  }
  const museum={hand:["Contact","Hand pushes the box"],floor:["Contact","Surface grips the shoe"],magnet:["Non-contact","Magnetic poles interact"],earth:["Non-contact","Earth pulls the fruit"],charge:["Non-contact","Charge attracts neutral paper"]};
  function analyse(id,v,state,action){
    const n=k=>Number(v(k)), force=n("force"), mass=n("mass"), time=n("time"), mu=coefficients[v("surface")], g=gravity[v("planet")];
    if(id==="push"){
      const actor=v("actor");
      const actual=actor==="rope"?Math.min(force,0):actor==="cart"?Math.max(force,0):force;
      return record(actual>0?"The object is pushed rightward.":actual<0?"The object is pulled leftward.":"There is no applied horizontal force in this record.",
        [["Source",actor],["Force (N)",fmt(actual)]],{kind:"track",title:"Contact and applied force",position:actual/2,force:actual});
    }
    if(id==="vectors"){
      const vectors=[F.vector(n("a"),n("angleA")),F.vector(n("b"),n("angleB"))];
      const r=F.resultant(vectors);
      const direction=r.direction===null?"No net direction":fmt(r.direction)+"°";
      return record("Net force "+fmt(r.magnitude)+" N. "+direction+".",[["Horizontal (N)",fmt(r.x)],["Vertical (N)",fmt(r.y)],["Direction",direction]],
        {kind:"vectors",title:"Force components and resultant",vectors:[...vectors,{x:r.x,y:r.y}],scale:1.6,caption:"A blue · B orange · resultant green"});
    }
    if(id==="tug"){
      const left=n("left"),right=n("right"), net=right-left;
      return record(net===0?"The opposing pulls balance.":"The marker tends "+(net>0?"right":"left")+".",
        [["Left pull (N)",left],["Right pull (N)",right],["Signed net force (N)",net]],{kind:"tug",title:"Opposing pulls on one rope",left,right,net});
    }
    if(id==="motion"||id==="friction"){
      const m=F.track({force,mass,muStatic:mu?mu*1.2:0,muKinetic:mu||0,initial:id==="motion"?n("initial"):0,time});
      if(action==="pin")state.pinned=m.position;
      return record((id==="motion"?"Ideal track":"Friction state "+m.mode)+". Velocity "+fmt(m.speed)+" m/s.",
        [["Time (s)",fmt(time)],["Position (m)",fmt(m.position)],["Acceleration (m/s²)",fmt(m.acceleration)],["Friction (N)",fmt(m.friction)],...(state.pinned===undefined?[]:[["Pinned position (m)",fmt(state.pinned)]])],
        {kind:"track",title:id==="motion"?"Ideal cart motion":"Model surface friction",position:m.position,force,friction:m.friction});
    }
    if(id==="deform"){
      const softer=v("type")==="soft", data=F.deform(force,softer?65:120,softer?18:38);
      const shown=v("release")?data.permanent:data.extension;
      return record(v("release")?(shown?"A permanent change remains.":"The sample returns to its initial length."):"The applied load changes the sample length.",
        [["Extension shown (cm)",fmt(shown*100)],["Permanent after release (cm)",fmt(data.permanent*100)]],{kind:"deform",title:"Idealised load and deformation",extension:shown});
    }
    if(id==="museum"){
      const [a,b]=museum[v("case")], shown=v("reveal");
      return record(shown?a+". "+b+".":"Predict whether the objects must touch.",[["Exhibit",b],["Classification",shown?a:"Hidden"]],{title:"Force interaction exhibit",summary:b});
    }
    if(id==="rolling"||id==="braking"){
      const speed=n("speed"), stop=F.brake(speed,mu), rolling=id==="rolling"?F.brake(speed,mu*.18):null;
      return record(id==="rolling"?"The rolling model travels farther before stopping.":"Ideal distance "+fmt(stop.distance)+" m at the selected grip. Reaction time is omitted.",
        [["Sliding stop (m)",fmt(stop.distance)],["Sliding time (s)",fmt(stop.time)],...(rolling?[["Rolling stop (m)",fmt(rolling.distance)]]:[])],
        {title:"Virtual stopping distance",values:[["Sliding",stop.distance],...(rolling?[["Rolling",rolling.distance]]:[])]});
    }
    if(id==="magnets"||id==="electrostatic"){
      const gap=n("gap"), mag=id==="magnets", a=v("a"),b=v("b");
      const d=mag?F.magnet(a,b,gap):F.charge(Number(a),Number(b),gap);
      const tag=x=>({iron:"Fe",wood:"Wood","-1":"−","0":"0","1":"+"})[x]||x;
      return record(d.type+". The scale is relative.",[["Gap",gap],["Relative effect",fmt(d.strength)]],{kind:"pair",title:mag?"Magnetic interaction":"Electrostatic interaction",type:d.type,gap,a:tag(a),b:tag(b)});
    }
    if(id==="gravity"){
      const r=F.fall({height:4,initial:n("initial"),mass,g,drag:v("air")?.12:0,time});
      return record(r.hit?"The object has reached the model surface.":"Gravity acts downward while the object is in flight.",
        [["Height (m)",fmt(r.height)],["Vertical velocity (m/s)",fmt(r.velocity)],["Weight down (N)",fmt(r.weight)],["Signed drag (N)",fmt(r.dragForce)]],
        {kind:"fall",title:"Vertical motion and force arrows",height:r.height,drag:r.dragForce,hit:r.hit});
    }
    if(id==="weight"){
      const d=F.spring(mass,g);
      return record(d.reading===null?"Weight exceeds the 10 N measuring range.":"Mass stays fixed when the location changes.",
        [["Mass (kg)",fmt(mass)],["Calculated weight (N)",fmt(d.weight)],["Scale reading (N)",d.reading===null?"Over range":fmt(d.reading)],["Least count (N)",d.least]],
        {kind:"scale",title:"Spring balance · 0 to 10 N",reading:d.reading});
    }
    if(id==="buoyancy"){
      const data=F.float(n("density"),n("fluid"),n("litres")/1000,9.8);
      return record(data.state+". The vertical forces are shown for the resulting immersion in this simple model.",
        [["Submerged (%)",fmt(100*data.fraction)],["Upthrust (N)",fmt(data.buoyancy)],["Weight (N)",fmt(data.weight)]],
        {kind:"water",title:"Weight and upthrust",...data});
    }
    const a={
      surface:["Surface","Launch speed",F.brake(3,.2).distance,F.brake(v("extra")?4:3,.5).distance,"m"],
      mass:["Mass","Location",F.spring(.4,9.8).weight,F.spring(.8,v("extra")?1.6:9.8).weight,"N"],
      buoyancy:["Object density","Fluid density",60,v("extra")?100*F.float(800,850,.002,9.8).fraction:80,"%"]
    }[v("case")];
    const {fair,changed}=window.VyasaInquiry.fair([0,0],[1,v("extra")?1:0],0,[[a[0],"A","B"],[a[1],"A","B"]]);
    if(action==="pin")state.pinned=fmt(a[3])+" "+a[4];
    return record(fair?"One planned variable changed.":"Two changed variables prevent a single-cause conclusion.",
      [["Changed factors",changed.join(", ")],["Trial A",fmt(a[2])+" "+a[4]],["Trial B",fmt(a[3])+" "+a[4]],...(state.pinned===undefined?[]:[["Pinned result",state.pinned]])],
      {title:"Research comparison",values:[["Trial A",a[2]],["Trial B",a[3]]]});
  }
  document.querySelectorAll("[data-forces-lab]").forEach(host=>{
    const form=host.querySelector("form"), id=host.dataset.forcesLab,state={};
    const v=k=>{const el=form.elements.namedItem(k);return el?.type==="checkbox"?el.checked:el?.value;};
    let data, timer;
    const stop=()=>{clearInterval(timer);timer=null;};
    function render(action){
      data=analyse(id,v,state,action);
      form.querySelectorAll("[data-value]").forEach(out=>{out.value=v(out.dataset.value);});
      host.querySelector("[data-forces-result]").textContent=data.message;
      drawTable(host.querySelector("[data-forces-table]"),data.rows);
      draw(host.querySelector("[data-forces-scene]"),data.scene);
    }
    const step=()=>{
      const control=form.elements.time;
      const t=Math.min(Number(control.max),Number(control.value)+.1);
      control.value=t.toFixed(1);render();
      if(t>=Number(control.max))stop();
    };
    form.addEventListener("submit",e=>e.preventDefault());
    form.addEventListener("input",()=>render());
    form.addEventListener("reset",()=>{stop();delete state.pinned;setTimeout(render,0);});
    form.addEventListener("click",e=>{
      const a=e.target.closest("[data-forces-action]")?.dataset.forcesAction;
      if(a==="play"&&!timer)timer=setInterval(step,110);
      if(a==="pause")stop();
      if(a==="step")step();
      if(a==="pin")render(a);
    });
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
    host.querySelector("[data-forces-save]").onclick=()=>{
      const title=host.closest("section").querySelector("h2").textContent;
      const contents=[data.message,...data.rows.map(([k,y])=>k+": "+y)].join(" ");
      if(!saved.some(([a,b])=>a===title&&b===contents))saved.push([title,contents]);
      if(saved.length>50)saved.shift();
      showSaved("Observation saved.");
    };
    render();
  });
})();
