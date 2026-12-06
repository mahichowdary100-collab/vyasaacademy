(() => {
  "use strict";
  const W=window.VyasaWeather;
  const $=selector=>document.querySelector(selector);
  const notebook=$("[data-weather-notebook]");
  if(!W||!notebook)return;
  const colour={ink:"#122b49",blue:"#1a728f",amber:"#aa521c",green:"#287858",pale:"#edf6fc"};
  const fmt=n=>Number(n.toFixed(2)).toString();
  const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
  const report=(message,rows,scene)=>({message,rows,scene});
  const key="vyasa:class8:weather:observations";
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
    $("[data-weather-export]").disabled=!records.length;
    $("[data-weather-clear]").disabled=!records.length;
    if(!message)return;
    try{localStorage.setItem(key,JSON.stringify(records));}
    catch{message+=" Local storage is unavailable.";}
    $("[data-weather-notebook-status]").textContent=message;
  }
  $("[data-weather-clear]").onclick=()=>{
    if(window.confirm("Clear virtual observations in this browser?")){records=[];refresh("Notebook cleared.");}
  };
  $("[data-weather-export]").onclick=()=>{
    const csv=[["Lab","Observation"],...records].map(r=>r.map(x=>'"'+x.replaceAll('"','""')+'"').join(",")).join("\r\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="vyasa-weather-observations.csv";a.click();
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
    if(s.kind==="solids"){
      const width=115+775*s.area;
      line(ctx,[[100,221],[620,221]],"#708a9d",5);
      ctx.fillStyle="#a15a2b";ctx.fillRect(360-width/2,169,width,50);
      arrow(ctx,360,148-Math.min(66,s.force*.28),0,Math.min(66,s.force*.28));
      label(ctx,fmt(s.area)+" m² footprint",360,263,20);
    }else if(s.kind==="liquid"){
      ctx.fillStyle="#b4d8e8";ctx.fillRect(210,107,230,143);
      line(ctx,[[210,83],[210,252],[440,252],[440,83]],colour.ink,5);
      const y=107+s.depth*30;
      arrow(ctx,258,y,-45,0);arrow(ctx,392,y,45,0);
      line(ctx,[[442,y],[586,y]],colour.blue,2);
      label(ctx,fmt(s.depth)+" m",549,y-9,18);
      label(ctx,"Gauge pressure grows with depth",360,285,18);
    }else if(s.kind==="jets"){
      const floor=252,scale=54;
      ctx.fillStyle="#afd6e8";ctx.fillRect(130,floor-s.level*scale,154,s.level*scale);
      line(ctx,[[130,79],[130,floor],[284,floor],[284,79]],colour.ink,5);
      line(ctx,[[80,floor],[653,floor]],"#7c9cae",3);
      for(const {h,j} of s.jets){
        const y=floor-h*scale;
        dot(ctx,284,y,5,colour.blue);
        if(j.active){
          const coords=Array.from({length:25},(_,i)=>{
            const t=i/24;return [284+j.range*scale*t,y+h*scale*t*t];
          });
          line(ctx,coords,colour.blue,4);
        }
      }
      label(ctx,"Water head sets speed; port height also changes range.",360,286,18);
    }else if(s.kind==="breeze"){
      ctx.fillStyle="#dec899";ctx.fillRect(90,211,270,51);
      ctx.fillStyle="#8ec9e0";ctx.fillRect(360,211,270,51);
      const direction=s.towards==="land"?-1:s.towards==="sea"?1:0;
      if(direction){
        arrow(ctx,360-direction*161,181,direction*318,0);
        arrow(ctx,360+direction*161,98,-direction*318,0,colour.blue);
        arrow(ctx,360+direction*179,181,0,-72);
        arrow(ctx,360-direction*179,107,0,65,colour.blue);
      }
      label(ctx,"Land "+s.land+" °C",224,243,19);label(ctx,"Sea "+s.water+" °C",500,243,19);
      label(ctx,direction?"Surface flow (amber) and return flow (blue)":"No temperature contrast in this model",360,290,17);
    }else if(s.kind==="wind"){
      dot(ctx,160,156,56,"#cbe3ee");dot(ctx,560,156,56,"#c4ddeb");
      label(ctx,s.left+" hPa",160,164,19);label(ctx,s.right+" hPa",560,164,19);
      arrow(ctx,360-116*Math.sign(s.arrow.x),156,232*Math.sign(s.arrow.x),0);
      label(ctx,s.direction,360,266,20);
    }else if(s.kind==="cloud"){
      const phase=s.phase;
      const cloudY=180-phase*21;
      for(const [dx,dy,rad] of [[-92,14,37],[-40,-7,50],[30,-11,55],[92,14,43]]){
        dot(ctx,360+dx,cloudY+dy,rad,phase>=3?"#8ba8bc":"#c8dfea");
      }
      if(phase>=1)arrow(ctx,195,242,0,-104,colour.green);
      if(s.discharge){
        line(ctx,[[349,135],[337,181],[367,176],[344,239]],"#936114",6);
        label(ctx,"Flash and later sound",473,231,20);
      }
      label(ctx,s.caption,360,283,17);
    }else if(s.kind==="cyclone"){
      const sign=s.rotation==="Clockwise"?1:-1;
      const arms=Math.min(5,1+s.effective);
      for(let band=0;band<arms;band++){
        const points=Array.from({length:65},(_,i)=>{
          const u=i/64,r=(s.eye?23:8)+u*106, t=band*2*Math.PI/arms+sign*u*5.4;
          return [360+Math.cos(t)*r,160+Math.sin(t)*r*.81];
        });
        line(ctx,points,band%2?colour.blue:"#588ba5",6);
      }
      if(s.eye){
        dot(ctx,360,159,17,"#f5d9a7");label(ctx,"Eye",360,164,13);
      }
      label(ctx,s.rotation,360,284,17);
    }else if(s.kind==="track"){
      ctx.fillStyle="#a4d2e3";ctx.fillRect(84,64,552,188);
      ctx.fillStyle="#ddd3a5";
      ctx.beginPath();ctx.moveTo(84,64);ctx.lineTo(400,64);ctx.lineTo(470,116);ctx.lineTo(636,152);ctx.lineTo(636,64);ctx.closePath();ctx.fill();
      const coords=s.positions.map(([x,y])=>[84+552*x,64+188*y]);
      line(ctx,coords,"#c07939",3);
      const [x,y]=coords[s.stage];dot(ctx,x,y,s.band*220,"rgba(255,255,255,.67)");dot(ctx,x,y,8,colour.amber);
      label(ctx,"Fictional path and uncertainty band · model hour "+s.hour,360,289,17);
    }else if(s.kind==="surge"){
      const y=230-s.level*24, ground=230-s.ground*24;
      ctx.fillStyle="#e1c799";ctx.fillRect(371,ground,235,95);
      ctx.fillStyle="rgba(117,188,215,.7)";ctx.fillRect(103,y,s.level>s.ground?503:268,230-y);
      line(ctx,[[103,y],[370,y]],colour.blue,5);
      label(ctx,"Sea level "+fmt(s.level)+" m",231,y-11,17);
      label(ctx,"Ground "+fmt(s.ground)+" m",492,ground-13,17);
      label(ctx,"Simplified section · no geographic scale",360,292,17);
    }else if(s.values){
      const max=Math.max(1,...s.values.map(v=>v[1])),dx=600/s.values.length;
      for(const [i,[name,n]] of s.values.entries()){
        const x=60+dx*(i+.5),h=136*n/max;
        ctx.fillStyle=i?colour.amber:colour.blue;ctx.fillRect(x-29,241-h,58,h);
        label(ctx,fmt(n),x,231-h,17);label(ctx,name,x,275,17);
      }
    }
  }
  function run(id,v,state,action){
    const n=name=>Number(v(name));
    if(id==="pressure"||id==="solids"){
      const force=n("force"),area=n(id==="solids"?"base":"area"),p=W.pressure(force,area);
      if(action==="pin")state.pinned=p;
      return report("Average pressure "+fmt(p)+" Pa.",[["Normal force (N)",force],["Area (m²)",area],["Pressure (Pa)",fmt(p)],...(state.pinned===undefined?[]:[["Pinned pressure (Pa)",fmt(state.pinned)]])],{kind:"solids",title:"Pressure and contact area",area,force});
    }
    if(id==="depth"){
      const depth=n("depth"), l=W.liquid(n("density"),depth,n("area"));
      if(action==="pin")state.pinned=l.gauge;
      return report("Gauge pressure "+fmt(l.gauge)+" Pa, measured relative to the surface.",[["Gauge pressure (Pa)",fmt(l.gauge)],["Base force (N)",fmt(l.baseForce)],...(state.pinned===undefined?[]:[["Pinned pressure (Pa)",fmt(state.pinned)]])],{kind:"liquid",title:"Liquid depth and sideways pressure",depth});
    }
    if(id==="jets"){
      const level=n("level"), jets=[.4,1.1,1.8].map(h=>({h,j:W.jet(level,h)}));
      return report("Outlets above the water surface are dry. Compare exit speed and landing range separately.",
        jets.map(({h,j})=>["Port "+h+" m",j.active?fmt(j.speed)+" m/s · range "+fmt(j.range)+" m":"Dry"]),{kind:"jets",title:"Three ideal side jets",level,jets});
    }
    if(id==="air"){
      const d=W.seal(n("area"),n("gap"),v("seal"));
      return report(d.difference?"Outside air holds the sealed cup against the surface.":"The model has no holding pressure difference.",
        [["Difference (kPa)",d.difference],["Holding force (N)",fmt(d.force)]],{title:"Pressure seal comparison",values:[["Current (N)",d.force],["Leaking (N)",0]]});
    }
    if(id==="altitude"){
      const h=n("height"),p=W.airAt(h)/1000;
      return report("Approximate model air pressure is "+fmt(p)+" kPa at this altitude.",[["Altitude (m)",h],["Standard-model pressure (kPa)",fmt(p)]],
        {title:"Air pressure profile (kPa)",values:[["Sea level",101.325],["Selected altitude",p]]});
    }
    if(id==="breeze"||id==="convection"){
      const land=n("land"),water=n("water"),d=W.breeze(land,water);
      return report(d.towards?"The surface flow is toward the warmer "+d.towards+".":"Equal temperatures give no thermal preference in this model.",
        [["Model circulation",d.name],["Land minus sea (°C)",d.difference]],{kind:"breeze",title:"Convection and coastal airflow",land,water,towards:d.towards});
    }
    if(id==="wind"){
      const left=n("left"),right=n("right"),d=W.flow(left,right,n("distance"));
      return report(d.direction+". The arrow represents pressure driving, not predicted wind speed.",
        [["Left minus right (hPa)",d.drop],["Signed gradient (hPa/km)",fmt(d.gradient)]],{kind:"wind",title:"Pressure differences drive airflow",left,right,...d});
    }
    if(id==="storm"){
      const d=W.storm(n("moisture"),n("lift"),n("stage"));
      return report(d.text,[["Reached stage",d.index],["Classroom moisture and lift support",d.supports?"Yes":"No"]],{kind:"cloud",title:"Thunderstorm development",phase:d.index,caption:d.index>=3?"Strong vertical air currents":"Rising air and cooling"});
    }
    if(id==="lightning"){
      const delay=n("delay"),flash=v("discharge");
      return report(flash?"The fictional flash reaches the observer first. The sound follows.":"Discharge is hidden. Sound travel is shown as a separate concept.",
        [["Sound delay (s)",delay],["Illustrative distance (km)",fmt(W.sound(delay))],["Real safety","Seek shelter when you hear thunder."]],{kind:"cloud",title:"Virtual lightning and thunder",phase:3,discharge:flash,caption:"Never wait to count seconds before seeking shelter."});
    }
    if(id==="cyclone"){
      const d=W.cyclone({water:n("water"),moisture:n("moisture"),shear:n("shear"),latitude:n("latitude"),surface:v("surface"),stage:n("stage")});
      return report(d.text,[["Teaching stage",d.effective],["Hemisphere rotation",d.rotation],["Mature eye shown",d.eye?"Yes":"No"]],{kind:"cyclone",title:"Tropical cyclone concept model",...d});
    }
    if(id==="tracking"){
      const d=W.track(v("case"),n("stage"));
      return report("The later region is wider in this fictional path. Hazard coverage can extend beyond a storm track band.",
        [["Relative model hour",d.hour],["Illustrated uncertainty band",fmt(d.band*100)+" relative units"]],{kind:"track",title:"Fictional cyclone research path",...d});
    }
    if(id==="surge"){
      const ground=n("ground"), d=W.coast(n("surge"),n("tide"),ground);
      return report(d.excess?"Model water reaches "+fmt(d.excess)+" m above the selected ground.":"Model water does not overtop the selected ground.",
        [["Tidal level plus added surge (m)",fmt(d.level)],["Excess above selected ground (m)",fmt(d.excess)]],{kind:"surge",title:"Storm surge and coastal height",ground,...d});
    }
    const extra=v("extra");
    const [first,second,before,after,units]={
      force:["Force","Area",W.pressure(40,.02),W.pressure(70,extra?.035:.02),"Pa"],
      water:["Depth","Density",W.liquid(1000,1).gauge,W.liquid(extra?1025:1000,2).gauge,"Pa"],
      wind:["Absolute pressure difference","Separation",W.flow(1020,1000,40).gradient,W.flow(1030,1000,extra?70:40).gradient,"hPa/km"]
    }[v("case")];
    const d=window.VyasaInquiry.fair([0,0],[1,extra?1:0],0,[[first,"Trial A","Trial B"],[second,"Same","Changed"]]);
    if(action==="pin")state.pinned=fmt(after)+" "+units;
    return report(d.fair?"One factor changes in this comparison.":"Two factors change. This comparison cannot isolate one cause.",
      [["Changed",d.changed.join(", ")],["Trial A",fmt(before)+" "+units],["Trial B",fmt(after)+" "+units],...(state.pinned===undefined?[]:[["Pinned",state.pinned]])],{title:"Model research comparison",values:[["Trial A",before],["Trial B",after]]});
  }
  document.querySelectorAll("[data-weather-lab]").forEach(host=>{
    const form=host.querySelector("form"),id=host.dataset.weatherLab,state={};
    const v=name=>{const el=form.elements.namedItem(name);return el?.type==="checkbox"?el.checked:el?.value;};
    let available, timer;
    const stop=()=>{clearInterval(timer);timer=null;};
    function render(action){
      available=run(id,v,state,action);
      form.querySelectorAll("[data-value]").forEach(out=>{out.value=v(out.dataset.value);});
      host.querySelector("[data-weather-result]").textContent=available.message;
      table(host.querySelector("[data-weather-table]"),available.rows);
      draw(host.querySelector("[data-weather-canvas]"),available.scene);
    }
    function advance(){
      const s=form.elements.stage;
      const next=Math.min(4,Number(s.value)+1);
      s.value=next;s.dispatchEvent(new Event("input",{bubbles:true}));
      if(next===4)stop();
    }
    form.addEventListener("submit",e=>e.preventDefault());
    form.addEventListener("input",e=>{
      if(id==="breeze"&&e.target.name==="period"){
        const [land,water]={day:[34,24],night:[18,25],equal:[25,25]}[v("period")];
        form.elements.land.value=land;form.elements.water.value=water;
      }
      render();
    });
    form.addEventListener("reset",()=>{stop();delete state.pinned;setTimeout(render,0);});
    form.addEventListener("click",e=>{
      const action=e.target.closest("[data-weather-action]")?.dataset.weatherAction;
      if(action==="play"&&!timer){
        if(Number(form.elements.stage.value)===4){form.elements.stage.value=0;form.elements.stage.dispatchEvent(new Event("input",{bubbles:true}));}
        timer=setInterval(advance,850);
      }
      if(action==="pause")stop();
      if(action==="next")advance();
      if(action==="pin")render(action);
    });
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
    host.querySelector("[data-weather-save]").onclick=()=>{
      const title=host.closest("section").querySelector("h2").textContent;
      const values=[available.message,...available.rows.map(([a,b])=>a+": "+b)].join(" ");
      if(!records.some(([a,b])=>a===title&&b===values))records.push([title,values]);
      if(records.length>50)records.shift();
      refresh("Observation saved.");
    };
    render();
  });
})();
