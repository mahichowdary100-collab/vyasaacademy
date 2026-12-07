(() => {
  "use strict";
  const S=window.VyasaSolutions, M=window.VyasaMatter, C=window.VyasaChemistry;
  if(!S||!M||!C)return;
  const noteKey="vyasa:class8:solutions:observations";
  const fmt=(n,p=2)=>Number(n.toFixed(p)).toString();
  const initialNote=()=>{
    try {const value=JSON.parse(localStorage.getItem(noteKey)||"[]");return Array.isArray(value)?value:[];}
    catch {return [];}
  };
  function persist(notes) {
    try {localStorage.setItem(noteKey,JSON.stringify(notes));return true;}
    catch {return false;}
  }
  function download(records){
    const url=URL.createObjectURL(new Blob([JSON.stringify(records,null,2)],{type:"application/json"}));
    const link=document.createElement("a");link.href=url;link.download="solution-lab-observations.json";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function painter(canvas,draw) {
    if(!canvas.clientWidth||canvas.hidden)return;
    const w=canvas.clientWidth,h=Math.min(310,Math.max(190,Math.round(w*.43))),ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);canvas.style.height=h+"px";
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    ctx.scale(ratio,ratio);ctx.fillStyle="#edf6fc";ctx.fillRect(0,0,w,h);draw(ctx,w,h);
  }
  function text(ctx,x,y,value,size=12) {
    ctx.font="600 "+size+"px system-ui";ctx.textAlign="center";ctx.fillStyle="#173752";ctx.fillText(value,x,y);
  }
  function circle(ctx,x,y,r,fill) {
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle="#294765";ctx.stroke();
  }
  function beaker(ctx,w,h,{fraction=.66,ratio=0,color="#8addf3",symbols=false,phase="liquid",frame=0,object=null,layers=null}={}){
    const left=w*.22,right=w*.78,top=28,bottom=h-32,surface=bottom-(bottom-top)*fraction;
    ctx.fillStyle=color;ctx.fillRect(left,surface,right-left,bottom-surface);
    if(layers){
      layers.forEach(([colour,label],i)=>{
        const row=(bottom-surface)/layers.length;
        ctx.fillStyle=colour;ctx.fillRect(left,surface+i*row,right-left,row);
        text(ctx,(left+right)/2,surface+(i+.55)*row,label,11);
      });
    }
    ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left,bottom);ctx.lineTo(right,bottom);ctx.lineTo(right,top);ctx.lineWidth=2;ctx.strokeStyle="#355e82";ctx.stroke();
    if(symbols){
      const points=M.positions(phase,20,frame);
      points.forEach(([x,y],i)=>{
        const insoluble=i>=24-Math.round(24*ratio);
        const px=left+6+(right-left-12)*x;
        const py=insoluble?bottom-4-y*15:surface+6+y*Math.max(bottom-surface-15,2);
        circle(ctx,px,py,Math.min(w/85,6),insoluble?"#a66621":"#2164a5");
      });
    }
    if(object){
      const radius=Math.min(20,w/20);
      const y=object.outcome==="Sinks"?bottom-radius:object.outcome==="Suspended"?(surface+bottom)/2:surface+radius*(2*object.immersed-1);
      ctx.beginPath();ctx.ellipse((left+right)/2,y,radius,radius*1.15,0,0,Math.PI*2);ctx.fillStyle="#f9da9a";ctx.fill();ctx.strokeStyle="#78531d";ctx.stroke();
    }
  }
  function chart(ctx,w,h,points,xLabel,yLabel,seriesMax){
    const left=42,right=w-16,top=29,bottom=h-43;
    ctx.strokeStyle="#5f85a2";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left,bottom);ctx.lineTo(right,bottom);ctx.stroke();
    const max=Math.max(1,seriesMax??Math.max(...points.map(p=>p[1])));
    const end=points.at(-1)[0]||1;
    function coords([x,y]){return [left+(right-left)*x/end,bottom-(bottom-top)*y/max];}
    for(const p of [[0,0],[end,0]])text(ctx,coords(p)[0],bottom+16,fmt(p[0]),11);
    text(ctx,left-19,top+5,fmt(max),10);text(ctx,(left+right)/2,h-7,xLabel);
    text(ctx,(left+right)/2,14,yLabel);
    ctx.beginPath();points.forEach((point,i)=>i?ctx.lineTo(...coords(point)):ctx.moveTo(...coords(point)));
    ctx.strokeStyle="#125c88";ctx.lineWidth=3;ctx.stroke();
    for(const point of points)circle(ctx,...coords(point),2.1,"#e8ae43");
  }
  function buildWebGL(panel,update){
    const wrapper=panel.querySelector("[data-webgl]");
    const script=document.createElement("script");
    script.src="/maths-games/3d-snakes-and-ladders/vendor/three.min.js";
    script.onload=()=>{
      const T=window.THREE;
      if(!T)return;
      let renderer;
      try {renderer=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}
      catch {return;}
      const scene=new T.Scene(),group=new T.Group(),camera=new T.PerspectiveCamera(38,1,.1,70);
      camera.position.set(6,4.9,8.2);camera.lookAt(0,.25,0);
      scene.background=new T.Color(0xeaf6ff);
      scene.add(group,new T.HemisphereLight(0xffffff,0x4f6c87,2.2));
      const light=new T.DirectionalLight(0xffffff,2);
      light.position.set(4,7,3);scene.add(light);
      const tint=new T.MeshStandardMaterial({color:0x2e96ca,transparent:true,opacity:.21,depthWrite:false});
      const liquid=new T.Mesh(new T.CylinderGeometry(1.55,1.55,2,64),tint);liquid.position.y=-.45;liquid.renderOrder=3;group.add(liquid);
      const wall=new T.Mesh(new T.CylinderGeometry(1.62,1.62,2.95,64,1,true),new T.MeshStandardMaterial({color:0x87c9e6,side:T.DoubleSide,transparent:true,opacity:.17,depthWrite:false}));
      wall.renderOrder=4;group.add(wall);
      const rim=new T.Mesh(new T.TorusGeometry(1.62,.035,12,64),new T.MeshStandardMaterial({color:0x30779c}));
      rim.rotation.x=Math.PI*.5;rim.position.y=1.475;group.add(rim);
      const dots=new T.InstancedMesh(new T.SphereGeometry(.11,18,16),new T.MeshStandardMaterial({roughness:.35}),24);
      const dummy=new T.Object3D();dots.frustumCulled=false;group.add(dots);
      const canvas=renderer.domElement;
      canvas.setAttribute("role","img");canvas.setAttribute("aria-label","3D beaker with dissolved and settled particles. Quantities are shown in the result.");
      wrapper.append(canvas);
      const dispose=()=>{group.children.forEach(child=>{child.geometry.dispose();child.material.dispose();});renderer.dispose();};
      window.addEventListener("pagehide",event=>{if(!event.persisted)dispose();},{once:true});
      canvas.addEventListener("webglcontextlost",()=>{canvas.hidden=true;update(null);},{once:true});
      update(({water,added,result,yaw,frame})=>{
        const w=wrapper.clientWidth,h=Math.min(350,Math.max(210,w*.55));
        if(!w)return false;
        const level=.50+.93*water/180;
        liquid.scale.y=level;liquid.position.y=-1.45+level;
        group.rotation.y=yaw;
        const count=Math.min(24,Math.ceil(added/2));
        const left=added?Math.round(count*result.residue/added):0;
        dots.count=count;
        M.positions("liquid",20,frame).slice(0,count).forEach(([x,y,z],i)=>{
          const radius=1.34*Math.sqrt(x),angle=z*Math.PI*2;
          dummy.position.set(radius*Math.cos(angle),i<left?-1.35+y*.17:-1.34+y*(2*level-.22),radius*Math.sin(angle));
          dummy.updateMatrix();dots.setMatrixAt(i,dummy.matrix);
          dots.setColorAt(i,new T.Color(i<left?0xc18a21:0x114b8a));
        });
        dots.instanceMatrix.needsUpdate=true;
        if(dots.instanceColor)dots.instanceColor.needsUpdate=true;
        camera.aspect=w/h;camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(w,h);
        renderer.render(scene,camera);
        return true;
      });
    };
    document.head.append(script);
  }
  for(const panel of document.querySelectorAll("[data-sol-lab]")){
    const type=panel.dataset.solLab,form=panel.querySelector("form"),output=panel.querySelector("[data-reading]"),canvas=panel.querySelector("canvas");
    const val=name=>form.elements.namedItem(name)?.value;
    const n=name=>Number(val(name));
    let yaw=.28,webgl=null,prepared=false,predicted=false,frame=0,observer;
    const show=(...lines)=>{
      output.replaceChildren(...lines.map(x=>Object.assign(document.createElement("p"),{textContent:x})));
    };
    const draw=options=>painter(canvas,(ctx,w,h)=>beaker(ctx,w,h,options));
    const recipe=()=>({water:n("water"),added:n("added"),temp:n("temp"),solute:val("solute")});
    const resultLine=result=>result.status+" · "+fmt(result.dissolved)+" g dissolved · "+fmt(result.residue)+" g undissolved.";
    function render(action=""){
      if(type==="museum"){
        const key=val("sample"), sample=key==="saltwater"?{components:[["Water",["H","O"],21],["Dissolved salt",["Na","Cl"],3]],distribution:"Uniform"}:
          key==="sandy"?{components:[["Water",["H","O"],19],["Sand",["Si","O"],5]],distribution:"Non-uniform"}:C.samples[key];
        const result=C.classify(sample);
        if(action==="check")predicted=true;
        show(sample.components.map(item=>item[0]).join(" + "),predicted?(val("prediction")===result?"Correct. ":"Check the number of phases. ")+result+".":"Choose a prediction before revealing the classification.");
        draw({symbols:true,ratio:result==="Non-uniform mixture"?.25:0,layers:key==="oil"?[["#e8cd6e","Oil"],["#90d9f0","Water"]]:null});
        return;
      }
      if(type==="miscible"){
        const oil=val("pair")==="oil",stirred=val("motion")==="stirred";
        show(oil?"Immiscible · oil forms a separate phase.":"Miscible · a single liquid phase.",oil&&stirred?"Temporary oil droplets are shown. They can reunite into the upper layer.":"Condition: "+val("motion")+".");
        draw({layers:oil&&!stirred?[["#e4c35c","Oil"],["#8addf3","Water"]]:null,symbols:stirred});
        return;
      }
      if(type==="gas"){
        const temperature=n("temp"),pressure=n("pressure")/100,index=S.gasIndex(temperature,pressure);
        show("Relative index "+fmt(index,3)+" at "+temperature+" °C and "+n("pressure")+"% of baseline pressure.",val("scene")==="soda"?"For a carbonated drink use this as a qualitative pressure analogy for dissolved carbon dioxide.":"Cooler water at fixed oxygen pressure generally holds more dissolved oxygen at equilibrium.");
        painter(canvas,(ctx,w,h)=>chart(ctx,w,h,Array.from({length:11},(_,i)=>[5*i,S.gasIndex(5*i,pressure)]),"Temperature (°C)","Relative index"));
        return;
      }
      if(type==="density"){
        const mass=n("mass"),start=n("initial"),end=start+n("rise"),volume=S.displacement(start,end);
        const result=S.density(mass,volume);
        show("Tared mass "+mass+" g. Initial "+start+" mL · After immersion "+end+" mL.","Volume "+end+" − "+start+" = "+volume+" mL = "+volume+" cm³. Density "+mass+" ÷ "+volume+" = "+fmt(result)+" g/cm³.",S.floatState(result,.998).outcome+" in the water model.");
        painter(canvas,(ctx,w,h)=>{
          beaker(ctx,w/2,h,{fraction:start/120});
          text(ctx,w/4,h-9,"Before: "+start+" mL");
          ctx.save();ctx.translate(w/2,0);beaker(ctx,w/2,h,{fraction:end/120,object:{outcome:"Sinks"}});ctx.restore();
          text(ctx,w*.75,h-9,"After: "+end+" mL");
        });
        return;
      }
      if(type==="egg"){
        const added=n("added"),result=S.equilibrium("salt",100,added,20),liquid=S.saltDensity(100,result.dissolved),object=S.floatState(n("egg"),liquid);
        show(resultLine(result),"Egg "+fmt(n("egg"),3)+" g/mL · Model liquid "+fmt(liquid,3)+" g/mL · "+object.outcome+".");
        draw({object,symbols:result.residue>0,ratio:result.residue/Math.max(added,1)});
        return;
      }
      if(type==="tower"){
        const value=n("object"),layers=[["#edcf78","Oil · 0.85",.85],["#91d9f6","Water-based model layer · 1.00",1],["#94b8d5","Dense immiscible model layer · 1.18",1.18]];
        const found=layers.findIndex(row=>value<=row[2]);
        show("Object density "+fmt(value)+" g/mL. "+(found<0?"Sinks below all three layers.":found===0?"Floats or suspends in the top layer.":"Meets a sufficiently dense layer at boundary "+found+"."),"All three layers are idealised as immiscible. Water and salt water alone would mix.");
        painter(canvas,(ctx,w,h)=>{
          beaker(ctx,w,h,{layers, fraction:.82});
          const bottom=h-32,surface=bottom-(bottom-28)*.82;
          circle(ctx,w*.71,found<0?bottom-14:surface+(bottom-surface)*found/3+11,10,"#e7a34a");
        });
        return;
      }
      const settings=recipe(),{solute,water,added,temp}=settings;
      const result=S.equilibrium(solute,water,added,temp);
      const drawing={symbols:added>0,ratio:added?result.residue/added:0,fraction:.36+water/430};
      if(type==="preparation"){
        if(action==="prepare"){prepared=true;frame=0;}
        if(action==="rotate")yaw+=.4;
        if(action==="stir"&&prepared)frame+=.9;
        const goal=val("mode")==="challenge"?(prepared&&Math.abs(result.residue-5)<.01?"Challenge achieved: 5 g residue.":"Adjust the recipe to leave 5 g residue.") :
          val("mode")==="guided"?"Start with a measured recipe. Prepare it, then compare the residue with the dissolved mass.":"Choose any recipe and compare the observation across two trials.";
        show(water+" g water · "+added+" g "+S.solutes[solute].label+" · "+temp+" °C.",
          prepared?resultLine(result):"Choose Prepare sample to observe this recipe.",goal,
          ...prepared?["Initial and final mass "+(water+added)+" g · "+fmt(result.per100Water)+" g dissolved per 100 g water.",
            action==="stir"?"Stirring moves symbols and helps reach the same equilibrium amount.":"Dissolved mass and solid residue account for the added solute."]:[]);
        panel.querySelector("[data-webgl]").hidden=!prepared;
        if(!prepared){canvas.hidden=false;draw({fraction:drawing.fraction});return;}
        canvas.hidden=webgl?webgl({water,added,result,yaw,frame}):false;
        if(!canvas.hidden)draw({...drawing,frame});
      }else if(type==="molecular"||type==="rate"){
        const time=n("time"),stir=val("stir")==="yes",grain=val("grain"),sim=S.timed(solute,water,added,temp,time,stir,grain);
        const formula=S.solutes[solute].formula;
        const identity=formula?Object.entries(C.parseFormula(formula).atoms).map(([element,count])=>element+" "+count).join(", "):"No single formula for this classroom sand sample";
        show(fmt(sim.dissolved)+" g in solution at "+time+" model seconds · eventual dissolved mass "+fmt(sim.eventual)+" g.",type==="molecular"?S.solutes[solute].label+": "+identity+(solute==="salt"?". The dissolved salt is represented by dispersed ions.":"."):"Stirring and grain size change the rate in the model. The equilibrium amount is unchanged.");
        if(type==="molecular"){
          painter(canvas,(ctx,w,h)=>{
            beaker(ctx,w,h,{fraction:drawing.fraction});
            const left=w*.22,right=w*.78,bottom=h-32,surface=bottom-(bottom-28)*drawing.fraction;
            const points=M.positions("liquid",temp,time*.16);
            const waterModel=C.molecules.find(model=>model.formula==="H₂O");
            const unit=Math.min(4.5,w/65);
            for(const [x,y] of points.slice(0,12)){
              const cx=left+unit*3+x*(right-left-unit*6),cy=surface+unit*3+y*(bottom-surface-unit*6);
              const atomPositions=waterModel.points.map(([px,py])=>[cx+px*unit,cy-py*unit]);
              ctx.lineWidth=1;
              for(const [from,to] of waterModel.bonds){
                ctx.beginPath();ctx.moveTo(...atomPositions[from]);ctx.lineTo(...atomPositions[to]);ctx.strokeStyle="#486885";ctx.stroke();
              }
              atomPositions.forEach(([ax,ay],index)=>circle(ctx,ax,ay,index===0?unit*.66:unit*.43,index===0?"#af2b51":"#f3f6fc"));
            }
            const dissolved=added?Math.min(8,Math.round(8*sim.dissolved/added)):0;
            const label=solute==="sugar"?"S":solute==="soda"?"B":"·";
            const count=solute==="salt"?2*Math.round(dissolved/2):dissolved;
            const radius=Math.min(10,w/30);
            for(let i=0;i<count;i++){
              const [x,y]=points[12+i],cx=left+radius+x*(right-left-2*radius),cy=surface+radius+y*(bottom-surface-2*radius);
              const ion=solute==="salt"?(i%2?"Cl⁻":"Na⁺"):label;
              circle(ctx,cx,cy,radius,i%2?"#b3d6b1":"#f4d08d");
              text(ctx,cx,cy+3,ion,Math.max(8,radius));
            }
            if(sim.residue>0)text(ctx,w/2,bottom-5,"Undissolved residue",11);
            text(ctx,w/2,h-9,solute==="salt"?"Na⁺ and Cl⁻ are dissolved ion labels.":solute==="sugar"?"S represents a whole sucrose molecule.":solute==="soda"?"B represents dissolved bicarbonate solute units.":"Water model. The sand stays separate.",10);
          });
        }
        else painter(canvas,(ctx,w,h)=>chart(ctx,w,h,Array.from({length:19},(_,i)=>[i*5,S.timed(solute,water,added,temp,i*5,stir,grain).dissolved]),"Model time (s)","Dissolved solute (g)",sim.eventual));
      }else if(type==="dilution"){
        const end=water+n("extra"),next=S.equilibrium(solute,end,added,temp);
        show("Before: "+resultLine(result)+" After: "+resultLine(next),"Dissolved grams per 100 g water: "+fmt(result.per100Water)+" → "+fmt(next.per100Water)+".","Mass percent of the liquid solution: "+fmt(result.massPercent)+"% → "+fmt(next.massPercent)+"%. If residue was present, more of it may dissolve.");
        draw({...drawing,ratio:added?next.residue/added:0,fraction:.45+Math.min(end,325)/850});
      }else if(type==="temperature"||type==="research"){
        const other=n("other"),trial=S.equilibrium(solute,water,added,other);
        show(temp+" °C: "+resultLine(result),other+" °C: "+resultLine(trial),"Illustrative capacity, g per 100 g water: "+fmt(result.per100)+" and "+fmt(trial.per100)+". Only temperature differs in this pair.");
        painter(canvas,(ctx,w,h)=>chart(ctx,w,h,S.temperatures.map(t=>[t,S.capacityPer100(solute,t)]),"Temperature (°C)","Capacity (g per 100 g water)"));
        if(type==="research"){
          const notebook=panel.querySelector("[data-notebook]");
          if(action==="save"){
            const note=val("note").trim();
            const ok=note&&persist([...initialNote(),{note,...settings,other,capacity:result.capacity,comparison:trial.capacity}].slice(-50));
            output.append(Object.assign(document.createElement("p"),{textContent:ok?"Observation saved in this browser.":"Enter an observation and allow local storage."}));
            if(ok)form.elements.namedItem("note").value="";
          }
          if(action==="clear")persist([]);
          if(action==="export")download(initialNote());
          notebook.replaceChildren(...initialNote().map(row=>Object.assign(document.createElement("li"),{textContent:row.solute+" · "+row.temp+" °C vs "+row.other+" °C · "+row.note})));
        }
      }else if(type==="crystals"){
        const remaining=water*n("remaining")/100,cool=n("cool"),value=S.crystallise(solute,water,added,temp,remaining,cool);
        show("Water removed: "+fmt(value.removedWater)+" g. Final water mass: "+fmt(remaining)+" g.","Crystals recovered from liquid: "+fmt(value.crystals)+" g. Still dissolved: "+fmt(value.remainingDissolved)+" g.","Original undissolved residue: "+fmt(value.initialResidue)+" g. Total solute accounted for: "+fmt(value.crystals+value.remainingDissolved+value.initialResidue)+" g.");
        draw({...drawing,fraction:.4+remaining/520,ratio:added?(value.crystals+value.initialResidue)/added:0});
      }else{
        show(resultLine(result),"Capacity: "+fmt(result.capacity)+" g in "+water+" g water at "+temp+" °C.",result.per100===0?"This is the classroom insoluble model.":fmt(result.per100)+" g per 100 g water in the illustrative curve.");
        if(type==="saturation")painter(canvas,(ctx,w,h)=>chart(ctx,w,h,Array.from({length:11},(_,i)=>[i*10,Math.min(i*10,result.capacity)]),"Solute added (g)","Dissolved solute (g)"));
        else draw(drawing);
      }
    }
    form.addEventListener("submit",event=>event.preventDefault());
    form.addEventListener("input",event=>{
      if(event.target.type==="textarea")return;
      if(type==="museum")predicted=false;
      if(type==="preparation")prepared=false;
      render();
    });
    form.addEventListener("click",event=>{
      const button=event.target.closest("button[data-action]");
      if(button)render(button.dataset.action);
    });
    if("ResizeObserver" in window){
      observer=new ResizeObserver(()=>render());observer.observe(panel);
      window.addEventListener("pagehide",event=>{if(!event.persisted)observer.disconnect();},{once:true});
    }
    if(type==="preparation"){
      const start=()=>buildWebGL(panel,model=>{webgl=model;render();});
      if("IntersectionObserver" in window){
        const io=new IntersectionObserver(items=>{if(items.some(x=>x.isIntersecting)){io.disconnect();start();}});
        io.observe(panel);
      }else start();
    }
    render();
  }
})();
