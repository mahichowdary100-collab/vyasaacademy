(() => {
  "use strict";
  const E=window.VyasaElectric, C=window.ElectricCircuit;
  if (!E || !C) return;
  const one=(root,selector)=>root.querySelector(selector);
  const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
  const fmt=n=>Number(n.toFixed(2)).toString();
  const row=(label,value)=>[label,String(value)];
  const result=(text,rows,scene={})=>({text,rows,scene});
  const colour={ink:"#11304a",blue:"#167a99",amber:"#a6571c",bg:"#edf6fc",light:"#e3aa45",teal:"#126b61"};
  const $=sel=>document.querySelector(sel);
  const storage="vyasa:class8:electric:observations";
  let saved=[];
  try {
    const raw=JSON.parse(localStorage.getItem(storage)||"[]");
    if(Array.isArray(raw))saved=raw.filter(x=>Array.isArray(x)&&x.length===2&&x.every(v=>typeof v==="string"));
  } catch {}
  function displaySaved(message) {
    const list=$("[data-electric-notebook]");
    list.replaceChildren(...saved.map(([title,text],i)=>{
      const li=make("li",title+" · "+text+" ");
      const button=make("button","Remove");
      button.type="button";
      button.setAttribute("aria-label","Remove observation "+(i+1));
      button.onclick=()=>{saved.splice(i,1);displaySaved("Observation removed.");};
      li.append(button);
      return li;
    }));
    $("[data-electric-export]").disabled=!saved.length;
    $("[data-electric-clear]").disabled=!saved.length;
    if(!message)return;
    try{localStorage.setItem(storage,JSON.stringify(saved));}
    catch {message+=" This browser could not persist the record.";}
    $("[data-electric-notebook-status]").textContent=message;
  }
  function save(title,text) {
    if(!saved.some(([a,b])=>a===title&&b===text))saved.push([title,text]);
    if(saved.length>40)saved.shift();
    displaySaved("Observation saved.");
  }
  $("[data-electric-clear]").onclick=()=>{
    if(window.confirm("Clear local electrical observations?")) {saved=[];displaySaved("Notebook cleared.");}
  };
  $("[data-electric-export]").onclick=()=>{
    const csv=[["Experiment","Observation"],...saved].map(r=>r.map(s=>'"'+s.replaceAll('"','""')+'"').join(",")).join("\r\n");
    const href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const link=document.createElement("a");
    link.href=href;link.download="vyasa-electricity-observations.csv";link.click();
    setTimeout(()=>URL.revokeObjectURL(href),1000);
  };
  displaySaved();
  function path(ctx,points,stroke=colour.ink,width=4) {
    ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));
    ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
  }
  function dot(ctx,x,y,r,fill) {
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  }
  function label(ctx,text,x,y,size=23) {
    ctx.font=size+"px system-ui";ctx.fillStyle=colour.ink;ctx.textAlign="center";ctx.fillText(text,x,y);
  }
  function needle(ctx,x,y,angle,r=55) {
    dot(ctx,x,y,r+9,"#c5e5ee");
    dot(ctx,x,y,r,"white");
    ctx.save();ctx.translate(x,y);ctx.rotate(angle*Math.PI/180);
    path(ctx,[[0,35],[0,0]],colour.blue,5);
    path(ctx,[[0,0],[0,-36]],colour.amber,5);
    path(ctx,[[-5,-29],[0,-36],[5,-29]],colour.amber,4);
    ctx.restore();
    label(ctx,"N",x,y-r+14,14);
  }
  function symbol(ctx,kind,length,on,live=false) {
    const a=length/2, s=Math.min(14,length/4);
    path(ctx,[[-a,0],[-s,0]],live?colour.amber:colour.ink,3);
    path(ctx,[[s,0],[a,0]],live?colour.amber:colour.ink,3);
    if(kind==="cell"||kind==="battery"){
      path(ctx,[[-s,0],[-7,0]],colour.ink,3);path(ctx,[[7,0],[s,0]],colour.ink,3);
      path(ctx,[[-7,-18],[-7,18]],colour.ink,4);path(ctx,[[7,-10],[7,10]],colour.ink,3);
      label(ctx,"+",-15,-19,12);
      if(kind==="battery")label(ctx,"2 cells",0,30,12);
    } else if(kind==="lamp"){
      dot(ctx,0,0,s,live?"#ffda62":"#d5e8f0");
      path(ctx,[[-s*.65,-s*.65],[s*.65,s*.65]],colour.ink,2);
      path(ctx,[[-s*.65,s*.65],[s*.65,-s*.65]],colour.ink,2);
    } else if(kind==="led"){
      path(ctx,[[-s,-9],[-s,9],[s-1,0],[-s,-9]],colour.ink,2);
      path(ctx,[[s,-11],[s,11]],live?colour.amber:colour.ink,3);
      path(ctx,[[0,-13],[8,-21],[3,-21]],colour.amber,2);
      path(ctx,[[7,-12],[15,-20],[10,-20]],colour.amber,2);
    } else if(kind==="switch") {
      path(ctx,[[-s,0],[s,on?0:-12]],colour.ink,3);
      dot(ctx,-s,0,3,colour.teal);dot(ctx,s,0,3,colour.teal);
    } else if(kind==="insulator"){
      path(ctx,[[-s,-8],[-s,8]],colour.ink,3);path(ctx,[[s,-8],[s,8]],colour.ink,3);
    } else path(ctx,[[-s,0],[s,0]],colour.ink,3);
  }
  function table(host,rows) {
    const t=document.createElement("table");
    const h=t.createTHead().insertRow();
    ["Observation","Value or status"].forEach(title=>{const th=make("th",title);th.scope="col";h.append(th);});
    const b=t.createTBody();
    rows.forEach(([name,value])=>{const tr=b.insertRow();tr.append(make("td",name),make("td",value));});
    host.replaceChildren(t);
  }
  function draw(canvas,scene) {
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    ctx.fillStyle=colour.bg;ctx.fillRect(0,0,canvas.width,canvas.height);
    label(ctx,scene.title||"Virtual observation",360,42,24);
    if(scene.type==="symbol"){
      ctx.save();ctx.translate(360,164);ctx.scale(2.5,2.5);symbol(ctx,scene.kind,150,scene.reveal);ctx.restore();
      label(ctx,scene.reveal?scene.name:"Name the selected symbol",360,280,19);
    } else if(scene.type==="field"){
      path(ctx,[[99,112],[621,112]],colour.ink,7);
      label(ctx,scene.current===0?"No wire current":scene.current>0?"Current →":"← Current",360,94,20);
      needle(ctx,360,209,scene.angle);
      label(ctx,fmt(scene.angle)+"° signed deflection",360,300,18);
    } else if(scene.type==="coil"){
      ctx.fillStyle=scene.core==="iron"?"#536f85":"#9dc1cc";
      ctx.fillRect(160,137,400,44);
      for(let i=0;i<Math.min(20,Math.ceil(scene.turns/5));i++){
        ctx.beginPath();ctx.ellipse(215+i*15,158,17,54,0,0,Math.PI*2);
        ctx.lineWidth=4;ctx.strokeStyle=scene.relative?colour.amber:"#866e61";ctx.stroke();
      }
      label(ctx,"A · "+scene.endA,132,253,18);
      label(ctx,"B · "+scene.endB,590,253,18);
    } else if(scene.type==="crane"){
      path(ctx,[[70,107],[648,107]],colour.ink,7);
      const x=90+scene.position*53;
      path(ctx,[[x,109],[x,179]],colour.ink,4);
      ctx.fillStyle=scene.power?colour.amber:colour.blue;ctx.fillRect(x-55,178,110,34);
      label(ctx,"Pickup",195,302,18);label(ctx,"Collection",565,302,18);
      if(scene.held)ctx.fillRect(x-26,216,52,22);
      else {const spot=scene.delivered?565:195;ctx.fillRect(spot-26,246,52,22);}
    } else if(scene.type==="bell"){
      ctx.strokeStyle=colour.ink;ctx.lineWidth=6;ctx.beginPath();ctx.arc(500,167,56,0,Math.PI*2);ctx.stroke();
      path(ctx,[[176,220],[345,157],[scene.state.strikes?447:420,151]],colour.amber,8);
      dot(ctx,scene.state.strikes?447:420,151,10,colour.amber);
      ctx.fillStyle=scene.state.field?colour.blue:"#9baeb9";ctx.fillRect(260,219,150,38);
      label(ctx,scene.state.contact?"Contact made":"Contact open",245,100,19);
      label(ctx,scene.state.field?"Coil energised":"Coil off",330,286,17);
    } else {
      const values=scene.values||[];
      if(values.length){
        const dx=570/values.length, max=Math.max(...values.map(x=>x[1]),1);
        values.forEach(([name,n],i)=>{
          const x=75+dx*(i+.5), h=133*n/max;
          ctx.fillStyle=i%2?colour.amber:colour.blue;ctx.fillRect(x-27,237-h,54,h);
          label(ctx,fmt(n),x,226-h,17);label(ctx,name,x,275,16);
        });
      } else {
        (scene.steps||[]).forEach((step,i,all)=>{
          const x=720*(i+.5)/all.length;
          dot(ctx,x,146,34,i%2?colour.blue:colour.teal);
          ctx.fillStyle="white";ctx.font="22px system-ui";ctx.fillText(String(i+1),x,154);
          label(ctx,step,x,223,17);
          if(i<all.length-1)path(ctx,[[x+49,145],[x+720/all.length-49,145]],colour.amber,4);
        });
      }
    }
  }
  const names={cell:"Cell",lamp:"Filament lamp",switch:"Switch",led:"Light-emitting diode",wire:"Connecting wire"};
  const appliances={
    kettle:["The element transfers heat to the water.","Element → water"],
    iron:["The element warms a plate that transfers heat to cloth.","Element → plate"],
    heater:["The element warms its surroundings.","Element → room"],
    dryer:["The element warms air moved past it by a fan.","Element → air"],
    lamp:["A very hot filament emits light and transfers heat.","Filament → light and heat"],
    socket:["Heating at a socket is unwanted. Report damaged equipment.","Fault → heat"]
  };
  function compute(id,v,state,command) {
    const n=key=>Number(v(key));
    const on=v("on");
    if (id==="field" || id==="oersted") {
      const i=on?n("current"):0, distance=n("distance"), angle=E.compassAngle(i,distance);
      return result(i===0?"The compass follows the background field.":"The needle settles along the combined wire and background field.",[
        row("Signed deflection",fmt(angle)+"°"),row("Relative wire field",fmt(E.straightField(i,distance)))],{type:"field",title:"Compass and wire",angle,current:i});
    }
    if (["coil","construct","strength"].includes(id)) {
      const turns=n("turns"), core=v("core")||"air", i=on?n("current"):0;
      const field=E.coilField(turns,i,core);
      const values=[turns,i,core];
      if(command==="baseline")state.baseline={values,field};
      const compared=state.baseline?.values.filter((x,j)=>x!==values[j]).length;
      const observation=id==="coil"&&i ? " At end "+v("end").toUpperCase()+", the compass north tip is "+((v("end")==="a"?field.endA:field.endB)==="South"?"attracted toward the coil.":"directed away from the nearest coil pole in this model."):"";
      return result((i===0?"No current-generated field.":"The coil has opposite poles.")+observation+
        (compared===undefined?"":compared===1?" One setting differs from the pinned record.":compared===0?" Baseline matches this configuration.":" Several settings differ from the baseline."),[
        row("End A",field.endA),row("End B",field.endB),row("Relative signed field",fmt(field.relative)),
        ...(state.baseline?[row("Pinned field",fmt(state.baseline.field.relative))]:[])],{type:"coil",title:"Coil and core",turns,core,...field});
    }
    if(id==="symbols"){
      const kind=v("case"), reveal=v("reveal");
      return result(reveal?names[kind]+". The longer plate of a cell symbol indicates positive polarity.":"Predict the name, then reveal it.",[
        row("Symbol",reveal?names[kind]:"Hidden until revealed")],{type:"symbol",title:"Circuit symbol",kind,reveal,name:names[kind]});
    }
    if(id==="crane"){
      if(command==="drop")one(state.host,'input[name="on"]').checked=false;
      const powered=Boolean(on&&command!=="drop"), position=n("position"), atPickup=position===2;
      const data=E.crane(powered,v("item"),command==="pick"&&atPickup,state.held);
      if(data.released)state.delivered=position>=8;
      if(command==="pick")state.delivered=false;
      state.held=data.held;
      const text=data.released?(state.delivered?"Released in the collection bay.":"Released outside the collection bay."):state.held?"Magnetic item held. Move the trolley towards the collection bay.":command==="pick"?"The item could not be collected. Check the power, material and pickup position.":"Move to position 2 to pick up and to position 8 or higher to release in the bay.";
      return result(text,[row("Trolley",position),row("Held",state.held?"Yes":"No"),row("Delivered",state.delivered?"Yes":"No")],{type:"crane",title:"Virtual lifting crane",position,held:state.held,delivered:state.delivered,power:powered});
    }
    if(id==="bell"){
      const stage=n("stage"), data=E.bell(stage,on);
      return result(data.name+". The switch contact and coil state are linked in this model.",[
        row("Contacts",data.contact?"Closed":"Open"),row("Coil",data.field?"Energised":"Off"),row("Striker",data.strikes?"Hits gong":"Away from gong")],{type:"bell",title:"Make-and-break bell",state:data});
    }
    if(id==="relay"){
      const load=on&&v("load");
      return result(load?"The coil closes the relay contact and the separate load circuit works.":"The load remains off until its supply is present and the relay contact closes.",[
        row("Input coil",on?"Powered":"Off"),row("Load supply",v("load")?"Present":"Off"),row("Load",load?"On":"Off")],{title:"Electromagnetic relay",steps:["Input coil","Moving contact","Separate load"]});
    }
    if(id==="heating"){
      const mode=v("mode"), resistance=E.resistanceFor(v("material"),n("length"),n("area"));
      const model=E.heating(mode,on?(mode==="current"?1:4):0,resistance,n("time"));
      if(command==="baseline")state.baseline=model.energy;
      return result("The resistor transfers "+fmt(model.energy)+" J in the ideal circuit. This is energy, not temperature.",[
        row("Resistance (Ω)",fmt(resistance)),row("Current (A)",fmt(model.current)),row("Power (W)",fmt(model.power)),row("Energy (J)",fmt(model.energy)),...(state.baseline===undefined?[]:[row("Pinned baseline (J)",fmt(state.baseline))])],{title:"Ideal heating energy (J)",values:state.baseline===undefined?[["Energy",model.energy]]:[["Current trial",model.energy],["Baseline",state.baseline]]});
    }
    if(id==="appliances"){
      const [text,steps]=appliances[v("case")];
      return result(text,[row("Transfer",steps)],{title:"Appliance energy path",steps:steps.split(" → ")});
    }
    if(id==="fuse" || id==="breaker"){
      const kind=id;
      const data=E.protection({kind,open:state.open},v("fault"),command);
      state.open=data.open;
      return result(data.open?"The model device opened the circuit. Clear the virtual fault before replacing the fuse or resetting the breaker.":"The model circuit can conduct in the normal state.",[
        row("Selected state",data.fault),row("Protection circuit",data.open?"Open":"Closed"),row("Supply to load",data.conducting?"On":"Off")],{title:"Virtual protection device",steps:["Source",data.open?"Protection open":"Protection closed",data.conducting?"Load on":"Load off"]});
    }
    if(id==="cells"){
      const pair={lemon:["Copper and iron","Lemon juice","Indicator may glow with sufficient output."],water:["Copper and iron","Pure water","Indicator remains off in this comparison."],dry:["Carbon-rod cap and zinc can","Moist paste","The textbook zinc–carbon cell uses a paste."],recharge:["Rechargeable type","Depends on the chemistry","Charge can restore usable capacity within the battery’s rated life."]}[v("case")];
      return result(on?pair[2]:"The external indicator path is open.",[row("Electrodes",pair[0]),row("Electrolyte",pair[1])],{title:"Electric cell comparison",steps:["Electrode","Electrolyte","Electrode"]});
    }
    const stages={
      magnet:["Coil turns","Core",E.coilField(40,1,"air").relative,"relative units"],
      heat:["Duration","Wire material",E.heating("current",1,4,20).energy,"J"],
      cell:["Electrolyte","Electrode metals",1,"indicator observation"],
      loading:["Topology","Source",E.resistiveNetwork(4,[4,4],"parallel").current,"A"]
    };
    const [target,second,value,unit]=stages[v("scenario")];
    const comparison=window.VyasaInquiry.fair([0,0],[1,v("extra")?1:0],0,[[target,"Baseline","Changed"],[second,"Same","Changed"]]);
    if(command==="baseline")state.baseline=target+": "+fmt(value)+" "+unit;
    return result(comparison.fair?"One factor changes. Compare records under matching controls.":"Several factors changed. The effect of the first change cannot be isolated.",[
      row("Changed factors",comparison.changed.join(", ")),row("Comparison record",fmt(value)+" "+unit),...(state.baseline?[row("Saved reference",state.baseline)]:[])],{title:"Investigation variables",steps:[target,second,"Conclusion"]});
  }
  document.querySelectorAll("[data-electric-lab]").forEach(host=>{
    const form=one(host,"form"), id=host.dataset.electricLab, state={host};
    const v=name=>{
      const el=form.elements.namedItem(name);
      return el?.type==="checkbox"?el.checked:el?.value;
    };
    let observed, clock;
    const stop=()=>{clearInterval(clock);clock=null;};
    function update(command) {
      if(command==="bell-step")form.elements.stage.value=String((Number(v("stage"))+1)%4);
      observed=compute(id,v,state,command);
      one(host,"[data-electric-result]").textContent=observed.text;
      form.querySelectorAll("[data-value]").forEach(el=>{el.value=v(el.dataset.value);});
      table(one(host,"[data-electric-table]"),observed.rows);
      draw(one(host,"[data-electric-scene]"),observed.scene);
    }
    form.addEventListener("submit",event=>event.preventDefault());
    form.addEventListener("input",()=>update());
    form.addEventListener("reset",()=>{stop();delete state.baseline;state.open=false;state.held=false;state.delivered=false;setTimeout(update,0);});
    host.addEventListener("click",event=>{
      const command=event.target.closest("[data-electric-action]")?.dataset.electricAction;
      if(command==="bell-play"&&!clock)clock=setInterval(()=>update("bell-step"),900);
      else if(command==="bell-pause")stop();
      else if(command)update(command);
    });
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
    one(host,"[data-electric-save]").onclick=()=>save(host.closest("section").querySelector("h2").textContent,observed.text+" "+observed.rows.map(x=>x.join(": ")).join("; "));
    update();
  });

  const builder=$("[data-electric-builder]");
  if (!builder) return;
  const canvas=one(builder,"canvas"), ctx=canvas.getContext("2d");
  const control=name=>one(builder,"[name="+name+"]");
  const at=(x,y)=>[45+x*56,43+y*55];
  let board=C.preset("closed"), undo=[], pending=null, selected=null;
  const status=one(builder,"[data-electric-builder-result]");
  function redraw(message) {
    const analysis=C.analyse(board);
    if(ctx){
      ctx.fillStyle=colour.bg;ctx.fillRect(0,0,canvas.width,canvas.height);
      for(let y=0;y<C.rows;y++)for(let x=0;x<C.columns;x++)dot(ctx,...at(x,y),3,"#7094a8");
      const point=i=>at(...C.point(i));
      board.wires.forEach(([a,b])=>{
        const powered=analysis.segments.some(([x,y])=>x===a&&y===b||x===b&&y===a);
        path(ctx,[point(a),point(b)],powered?colour.amber:colour.blue,powered?5:3);
      });
      board.parts.forEach((part,index)=>{
        const [a,b]=C.terminals(part).map(point), [x,y]=[(a[0]+b[0])/2,(a[1]+b[1])/2];
        if(index===selected) dot(ctx,x,y,24,"#f9d994");
        ctx.save();ctx.translate(x,y);ctx.rotate(part.turn*Math.PI/2);
        symbol(ctx,part.kind,Math.hypot(a[0]-b[0],a[1]-b[1]),part.on,analysis.lit.includes(index));ctx.restore();
      });
      if(pending!==null)dot(ctx,...point(pending),8,colour.amber);
      label(ctx,analysis.short?"Virtual short · stop":analysis.lit.length?"Powered load":"No powered load",330,404,17);
    }
    status.textContent=(message?message+" ":"")+analysis.reason;
    const describe=point=>{const [x,y]=C.point(point);return "column "+(x+1)+", row "+(y+1);};
    const parts=board.parts.map((p,i)=>{
      const [a,b]=C.terminals(p);
      return C.types[p.kind]+(p.kind==="switch"?(p.on?" (closed)":" (open)"):"")+" from "+describe(a)+" to "+describe(b)+(i===selected?" (selected)":"");
    });
    const wires=board.wires.map(([a,b])=>describe(a)+" to "+describe(b));
    one(builder,"[data-electric-builder-summary]").textContent="Components: "+(parts.join("; ")||"none")+". Wires: "+(wires.join("; ")||"none")+".";
  }
  function updateBoard(next,message) {
    if(!C.valid(next)){redraw("That connection or placement is not valid.");return false;}
    undo.push(C.clone(board));if(undo.length>25)undo.shift();
    board=next;redraw(message);return true;
  }
  function apply(node,kind=control("tool").value) {
    const next=C.clone(board);
    if(kind==="wire"){
      if(pending===null){pending=node;redraw("Choose the other wire endpoint.");return;}
      const from=pending;pending=null;
      next.wires.push([from,node]);updateBoard(next,"Wire connected.");return;
    }
    pending=null;
    if(kind==="select"){
      selected=board.parts.findIndex(part=>C.terminals(part).includes(node));
      if(selected<0){
        const i=board.wires.findIndex(wire=>wire.includes(node));
        if(i>=0){selected=null;next.wires.splice(i,1);updateBoard(next,"Wire removed from the selected endpoint.");return;}
      }
      redraw(selected<0?"No part at that point.":"Part selected.");return;
    }
    const part={kind,at:node,turn:Number(control("turn").value),on:true};
    if(!C.position(next,part)){redraw("Choose two free terminals on the grid.");return;}
    next.parts.push(part);selected=next.parts.length-1;updateBoard(next,"Component placed.");
  }
  const readCoordinate=e=>{
    const box=canvas.getBoundingClientRect();
    const x=Math.round(((e.clientX-box.left)*canvas.width/box.width-45)/56);
    const y=Math.round(((e.clientY-box.top)*canvas.height/box.height-43)/55);
    if(x>=0&&x<C.columns&&y>=0&&y<C.rows)return C.key(x,y);
    return null;
  };
  canvas.addEventListener("dragover",e=>e.preventDefault());
  canvas.addEventListener("drop",e=>{
    e.preventDefault();
    const kind=e.dataTransfer.getData("text/plain"), node=readCoordinate(e);
    if(node!==null&&(Object.hasOwn(C.types,kind)||kind==="wire"))apply(node,kind);
  });
  canvas.addEventListener("click",e=>{const node=readCoordinate(e);if(node!==null)apply(node);});
  builder.querySelectorAll("[data-electric-part]").forEach(button=>{
    const kind=button.dataset.electricPart;
    button.addEventListener("click",()=>{control("tool").value=kind;pending=null;redraw("Tool selected.");});
    button.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",kind));
  });
  control("tool").addEventListener("change",()=>{pending=null;redraw("Tool selected.");});
  builder.addEventListener("click",e=>{
    const a=e.target.closest("[data-electric-action]")?.dataset.electricAction;
    if(a==="apply")apply(C.key(Number(control("column").value)-1,Number(control("row").value)-1));
    if(a==="load"||a==="clear"){pending=null;selected=null;updateBoard(C.preset(a==="load"?control("preset").value:"blank"),"Workspace updated.");}
    if(a==="undo"&&undo.length){board=undo.pop();selected=null;pending=null;redraw("Previous state restored.");}
    if(["remove","rotate","toggle"].includes(a)&&board.parts[selected]){
      const next=C.clone(board), part=next.parts[selected];
      if(a==="remove"){next.parts.splice(selected,1);selected=null;updateBoard(next,"Part removed.");}
      if(a==="rotate"){part.turn=(part.turn+1)%4;updateBoard(next,"Part rotated.");}
      if(a==="toggle"&&part.kind==="switch"){part.on=!part.on;updateBoard(next,"Switch toggled.");}
    }
  });
  one(builder,"[data-electric-save]").onclick=()=>save("Circuit builder",status.textContent+" "+one(builder,"[data-electric-builder-summary]").textContent);
  redraw();
})();
