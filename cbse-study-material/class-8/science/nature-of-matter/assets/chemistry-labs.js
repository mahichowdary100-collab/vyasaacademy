(() => {
  "use strict";
  const E=window.VyasaChemistry;
  const M=window.VyasaMatter;
  const colours={H:"#edf4ff",C:"#26374b",N:"#265ec8",O:"#c0274c",Fe:"#53657a",S:"#e2a913",water:"#287fb5",oil:"#d28c1f"};
  const notebookKey="vyasa:class8:chemistry:observations";
  const threeURL="/maths-games/3d-snakes-and-ladders/vendor/three.min.js";
  let threeLoading;
  function three() {
    if(window.THREE) return Promise.resolve(window.THREE);
    if(!threeLoading) threeLoading=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src=threeURL;script.onload=()=>resolve(window.THREE);script.onerror=reject;document.head.append(script);
    });
    return threeLoading;
  }
  function paint(canvas,draw) {
    if(!canvas) return;
    const width=canvas.clientWidth;
    if(!width) return;
    const height=Math.round(Math.max(185,Math.min(290,width*.4))),ratio=Math.min(window.devicePixelRatio||1,2);
    canvas.style.height=height+"px";
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    const ctx=canvas.getContext("2d");
    if(!ctx) return;
    ctx.scale(ratio,ratio);ctx.fillStyle="#eef5fc";ctx.fillRect(0,0,width,height);
    draw(ctx,width,height);
  }
  function bead(ctx,x,y,r,fill,label) {
    const glow=ctx.createRadialGradient(x-r*.35,y-r*.38,1,x,y,r);
    glow.addColorStop(0,"#fff");glow.addColorStop(.25,fill);glow.addColorStop(1,fill);
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=glow;ctx.fill();ctx.strokeStyle="#314962";ctx.stroke();
    ctx.font="600 "+Math.max(9,Math.min(15,r))+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillStyle=["#26374b","#265ec8","#c0274c","#53657a","#287fb5"].includes(fill)?"#fff":"#122944";
    ctx.fillText(label,x,y);
  }
  function pairDrawing(ctx,positions,symbols,bonds,scale) {
    ctx.lineCap="round";
    bonds.forEach(([a,b,order])=>{
      ctx.beginPath();ctx.moveTo(...positions[a].slice(0,2));ctx.lineTo(...positions[b].slice(0,2));ctx.strokeStyle="#6384a7";ctx.lineWidth=3+order*2;ctx.stroke();
    });
    symbols.map((s,i)=>[s,i]).sort((a,b)=>positions[a[1]][2]-positions[b[1]][2]).forEach(([s,i])=>{
      const [x,y]=positions[i];bead(ctx,x,y,scale*(s==="H"?.69:1),colours[s]||"#92bbd4",s);
    });
  }
  function recordList() {
    try { const list=JSON.parse(localStorage.getItem(notebookKey)||"[]"); return Array.isArray(list)?list:[]; }
    catch { return []; }
  }
  function writeRecords(entries) {
    try { localStorage.setItem(notebookKey,JSON.stringify(entries)); return true; }
    catch { return false; }
  }
  function exportNotes() {
    const href=URL.createObjectURL(new Blob([JSON.stringify(recordList(),null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.download="chemistry-observations.json";a.href=href;a.click();
    setTimeout(()=>URL.revokeObjectURL(href),1000);
  }
  for(const panel of document.querySelectorAll("[data-chem-lab]")) {
    const kind=panel.dataset.chemLab, form=panel.querySelector("form"), output=panel.querySelector("[data-reading]"), canvas=panel.querySelector("canvas");
    const val=name=>form.elements.namedItem(name)?.value;
    const n=name=>Number(val(name));
    const show=(...lines)=>{output.replaceChildren(...lines.map(text=>{const p=document.createElement("p");p.textContent=text;return p;}));};
    let action="", selected=E.elements[7], separation=null, currentMixture, predicted=false, combined=false, yaw=.4;
    let atomSymbols=[...E.molecules[3].symbols], bonds=E.molecules[3].bonds.map(bond=>[...bond]), webgl=null, observer;
    function periodic() {
      const grid=form.querySelector("[data-periodic]");
      const query=val("search").trim().toLowerCase();
      if(!grid.childElementCount) {
        E.elements.forEach(element=>{
          const button=document.createElement("button");button.type="button";button.dataset.element=element.symbol;
          button.style.gridColumn=element.column;button.style.gridRow=element.row;
          button.textContent=element.number+" "+element.symbol;
          button.title=element.name;button.setAttribute("aria-label",element.number+" "+element.name+" ("+element.symbol+")");
          grid.append(button);
        });
      }
      for(const button of grid.children) {
        const item=E.bySymbol.get(button.dataset.element);
        button.hidden=!([item.name,item.symbol,String(item.number)].some(x=>x.toLowerCase().includes(query)));
        button.setAttribute("aria-pressed",String(item===selected));
      }
    }
    function elementInfo(e) {
      const information=[e.name+" ("+e.symbol+"), atomic number "+e.number+" and "+e.number+" protons.",e.family+" · "+e.state+" (near 20 °C and 1 atm where stated)."];
      if(e.weight!==null) information.push("Abridged standard atomic weight, dimensionless: "+e.weight+".");
      if(e.use) information.push("Example: "+e.use+".");
      return information;
    }
    function rebuildAtoms() {
      for(const key of ["from","to"]) {
        const list=form.elements.namedItem(key), previous=list.value;
        list.replaceChildren(...atomSymbols.map((s,i)=>new Option((i+1)+". "+s,String(i))));
        list.value=atomSymbols[Number(previous)]?previous:String(key==="to"&&atomSymbols.length>1?1:0);
      }
      const holder=form.querySelector("[data-atoms]");
      holder.replaceChildren(...atomSymbols.map((s,i)=>{
        const button=document.createElement("button");
        button.type="button";button.dataset.pick=String(i);button.draggable=true;button.textContent=(i+1)+". "+s;button.setAttribute("aria-label","Select atom "+(i+1)+", "+s);
        return button;
      }));
    }
    function initWebgl() {
      const wrap=panel.querySelector("[data-webgl]");
      three().then(T=>{
        if(!T) return;
        let engine;
        try { engine=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"}); }
        catch { return; }
        const stage=new T.Scene(),group=new T.Group();
        const camera=new T.PerspectiveCamera(39,1,.1,60);camera.position.set(0,2.4,7);camera.lookAt(0,0,0);
        stage.background=new T.Color(0xeaf3fb);stage.add(group,new T.HemisphereLight(0xffffff,0x567899,2.1));
        const sun=new T.DirectionalLight(0xffffff,2.2);sun.position.set(2,5,7);stage.add(sun);
        engine.domElement.setAttribute("role","img");engine.domElement.setAttribute("aria-label","Rotating 3D structure. Atom labels and composition are given in the readout.");
        wrap.append(engine.domElement);
        const dispose=()=>{for(const child of [...group.children]) {child.geometry.dispose();child.material.dispose();group.remove(child);}};
        engine.domElement.addEventListener("webglcontextlost",event=>{event.preventDefault();engine.domElement.hidden=true;canvas.hidden=false;webgl=null;render();},{once:true});
        window.addEventListener("pagehide",event=>{if(!event.persisted){observer?.disconnect();dispose();engine.dispose();}},{once:true});
        webgl=(points)=>{
          if(!wrap.clientWidth) return;
          dispose();
          for(const [a,b,order] of bonds) {
            const p=new T.Vector3(...points[a]),q=new T.Vector3(...points[b]), direction=q.clone().sub(p);
            const rod=new T.Mesh(new T.CylinderGeometry(.055*order,.055*order,direction.length(),12),new T.MeshStandardMaterial({color:0x6384a7}));
            rod.position.copy(p).add(q).multiplyScalar(.5);
            rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());group.add(rod);
          }
          atomSymbols.forEach((s,i)=>{
            const mesh=new T.Mesh(new T.SphereGeometry(s==="H"?.25:.4,25,20),new T.MeshStandardMaterial({color:colours[s],roughness:.38}));
            mesh.position.set(...points[i]);group.add(mesh);
          });
          group.rotation.y=yaw;
          const width=wrap.clientWidth, height=Math.max(185,Math.min(300,width*.5));
          camera.aspect=width/height;camera.updateProjectionMatrix();engine.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));engine.setSize(width,height);engine.render(stage,camera);
          canvas.hidden=true;
        };
        render();
      }).catch(()=>{});
    }
    function builder() {
      const a=n("from"),b=n("to"),order=n("order");
      if(action==="rotate"){yaw+=.45;}
      if(action==="load"||action==="clear"){
        const m=E.molecules[n("model")];atomSymbols=action==="load"?[...m.symbols]:[];bonds=action==="load"?m.bonds.map(bond=>[...bond]):[];
        rebuildAtoms();
      }
      if(action==="add"&&atomSymbols.length<8){atomSymbols.push(val("atom"));rebuildAtoms();}
      if((action==="bond"||action==="unbond")&&a!==b&&atomSymbols[a]&&atomSymbols[b]){
        bonds=bonds.filter(([i,j])=>!((a===i&&b===j)||(a===j&&b===i)));
        if(action==="bond")bonds.push([a,b,order]);
      }
      const model=E.identify(atomSymbols,bonds);
      const counts=atomSymbols.reduce((totals,s)=>(totals[s]=(totals[s]||0)+1,totals),{});
      const formula=Object.entries(counts).sort(([a],[b])=>counts.C?(a==="C"?-1:b==="C"?1:a==="H"?-1:b==="H"?1:a.localeCompare(b)):a.localeCompare(b)).map(([s,count])=>s+(count===1?"":count)).join("");
      const indexed=atomSymbols.map((s,i)=>s===model?.symbols[i]?i:-1);
      const modelOrder=model && indexed.every(i=>i>=0) && bonds.every(([i,j,n])=>model.bonds.some(([a,b,k])=>k===n&&((a===i&&b===j)||(b===i&&a===j))));
      function align(mapping=[]) {
        const i=mapping.length;
        if(i===atomSymbols.length)return mapping;
        for(let j=0;j<model.symbols.length;j++){
          if(mapping.includes(j)||model.symbols[j]!==atomSymbols[i])continue;
          const orderFor=(list,x,y)=>list.find(([u,v])=>(u===x&&v===y)||(v===x&&u===y))?.[2]||0;
          if(!mapping.every((k,m)=>orderFor(bonds,i,m)===orderFor(model.bonds,j,k)))continue;
          const result=align([...mapping,j]);if(result)return result;
        }
        return null;
      }
      const points=model?(modelOrder?model.points:align().map(i=>model.points[i])):atomSymbols.map((_,i)=>[1.5*Math.cos(i*2*Math.PI/atomSymbols.length),1.15*Math.sin(i*2*Math.PI/atomSymbols.length),0]);
      show(atomSymbols.length?(model?model.name+" · "+model.formula+" · "+model.shape:"Unverified structure · composition count "+formula):"Add atoms or load a model.",atomSymbols.length+" atoms · "+bonds.length+" bond connections. A matching formula alone does not establish identity.");
      if(webgl) webgl(points);
      else paint(canvas,(ctx,w,h)=>{
        const k=Math.min(w,h)*.23;
        const tr=points.map(([x,y,z])=>[w/2+k*(x*Math.cos(yaw)+z*Math.sin(yaw)),h/2-k*y,z*Math.cos(yaw)-x*Math.sin(yaw)]);
        pairDrawing(ctx,tr,atomSymbols,bonds,k*.31);
      });
    }
    function sampleDrawing(sample,dots) {
      paint(canvas,(ctx,w,h)=>{
        const radius=Math.min(15,w/25), outer=radius+8;
        const keys=sample.components.map(component=>component[2]);
        const ordered=sample.distribution==="Non-uniform"?[...dots].sort((a,b)=>a[1]-b[1]):dots;
        ordered.forEach(([x,y],i)=>{
          const index=Number(i%24>=keys[0]);
          const name=sample.components[index]?.[0]||sample.components[0][0];
          const colour=[colours.O,colours.N][Math.min(index,1)];
          bead(ctx,outer+(w-2*outer)*x,outer+(h-2*outer)*y,radius,colour,name.length>5?name.slice(0,3):name);
        });
      });
    }
    function separationView() {
      if(currentMixture!==val("mixture")||action==="reset"){
        currentMixture=val("mixture");
        separation={components:E.mixtures[currentMixture].components,recovered:{},escaped:{},settled:false,step:"Choose a property-based method."};
      }
      if(action==="separate") separation=E.separationStep(separation,val("method"));
      const describe=list=>list.map(([label,amount])=>label+" "+amount).join(", ")||"None";
      const present=separation.components.map(c=>c.slice(0,2)),recovered=Object.entries(separation.recovered),escaped=Object.entries(separation.escaped);
      const accounted=[...present,...recovered,...escaped].reduce((a,x)=>a+x[1],0);
      show(separation.step,"In vessel: "+describe(present)+". Recovered: "+describe(recovered)+". Escaped as vapour: "+describe(escaped)+".","Total accounted for: "+accounted+" model units. This is an idealised accounting model.");
      paint(canvas,(ctx,w,h)=>{
        const entries=[["In vessel",present],["Recovered",recovered],["Escaped",escaped]];
        entries.forEach(([label,list],i)=>{
          const x=w*(i+.5)/3;
          ctx.fillStyle="#153653";ctx.textAlign="center";ctx.font="600 12px system-ui";ctx.fillText(label,x,27);
          ctx.strokeStyle="#809fbb";ctx.strokeRect(x-w/7,45,2*w/7,h-65);
          list.forEach(([name,count],j)=>bead(ctx,x,70+j*(h-85)/Math.max(3,list.length),Math.min(18,w/15),["#287fb5","#e2a913","#c0274c","#265ec8"][j%4],String(count)));
        });
      });
      if(kind!=="research")return;
      const records=recordList();
      if(action==="save") {
        const note=val("note").trim();
        if(note&&writeRecords([...records,{sample:currentMixture,method:val("method"),note,present,recovered,escaped}].slice(-50))) {
          form.elements.namedItem("note").value="";
          output.append(Object.assign(document.createElement("p"),{textContent:"Observation saved in this browser."}));
        } else output.append(Object.assign(document.createElement("p"),{textContent:"Enter a prediction or observation. Saving requires local browser storage."}));
      }
      if(action==="export")exportNotes();
      if(action==="clear-notes")writeRecords([]);
      panel.querySelector("[data-notebook]").replaceChildren(...recordList().map(r=>Object.assign(document.createElement("li"),{textContent:r.sample+" · "+r.method+" · "+r.note})));
    }
    function render() {
      switch(kind){
        case "periodic":
          periodic();show(...elementInfo(selected));break;
        case "gallery":
          show(...elementInfo(E.bySymbol.get(val("element"))));break;
        case "identity":
          show(...elementInfo(E.elements[n("number")-1]));break;
        case "builder":
          builder();break;
        case "formula":
          try {
            const result=E.parseFormula(val("formula"),form.elements.namedItem("advanced").checked);
            show("Coefficient "+result.coefficient+" · Total atoms represented: "+result.total,Object.entries(result.totalByElement).map(([s,c])=>s+": "+c).join(" · "),"This checks formula syntax and atom counts. Chemical existence depends on other evidence.");
          } catch(error) {show(error.message);}
          break;
        case "museum":
        case "particles":{
          const sample=E.samples[val("sample")];
          const classification=E.classify(sample);
          const dots=M.positions(val("phase")||"liquid",20,(n("time")||0)/4);
          sampleDrawing(sample,dots);
          if(action==="predict")predicted=true;
          show((kind==="museum"&&!predicted?"Species model":classification)+" · "+sample.label+".",sample.components.map(c=>c[0]+": "+c[2]+" symbols").join(" · "),
            kind==="museum"&&predicted?(val("prediction")===classification?"Prediction supported.":"Compare species identity and distribution, then try again."):"Each display uses 24 labelled symbols.");
          break;
        }
        case "composition":{
          const model=E.molecules[n("model")], units=n("units"),parsed=E.parseFormula(String(units)+model.formula);
          show(model.formula+" · "+units+" molecules.",Object.entries(parsed.totalByElement).map(([s,c])=>s+": "+c+" atoms").join(" · "),"Ratio per molecule: "+Object.entries(parsed.atoms).map(([s,c])=>s+" "+c).join(" : ")+".");
          break;
        }
        case "combination":{
          if(action==="mix"||action==="combine")combined=action==="combine";
          const iron=n("iron"),sulfur=n("sulfur"),result=combined?E.combine(iron,sulfur):{units:0,iron,sulfur};
          show((combined?"Chemical combination":"Physical blend")+" · FeS units "+result.units+" · free Fe "+result.iron+" · free S "+result.sulfur,"Fe before and after: "+iron+". S before and after: "+sulfur+".");
          const labels=[...Array(result.units).fill("FeS"),...Array(result.iron).fill("Fe"),...Array(result.sulfur).fill("S")];
          paint(canvas,(ctx,w,h)=>labels.forEach((s,i)=>bead(ctx,w*(i%9+.5)/9,h*(Math.floor(i/9)+.5)/4,Math.min(18,w/22),colours[s]||"#9ac8ae",s)));
          break;
        }
        case "uniformity":{
          const oil=n("oil"),uniform=val("distribution")==="uniform";
          const dots=M.positions("liquid",20,0);
          paint(canvas,(ctx,w,h)=>{
            const order=dots.map((d,i)=>[d,i]).sort((a,b)=>a[0][1]-b[0][1]);
            order.forEach(([d,i],index)=>{const isOil=uniform?i<oil:index<oil;bead(ctx,23+(w-46)*d[0],20+(h-40)*d[1],Math.min(15,w/25),isOil?colours.oil:colours.water,isOil?"Oil":"H₂O");});
          });
          show(oil+" oil symbols and "+(24-oil)+" water symbols.",uniform?"Ideal distribution model: symbols may occur throughout. Real oil and water separate at rest.":"Non-uniform arrangement: the less-dense oil is shown above water.");
          break;
        }
        case "air":{
          const vapour=n("humidity"),dry=(100-vapour)/100;
          const fractions=[["N₂",78*dry],["O₂",21*dry],["Other dry gases",dry],["H₂O",vapour]];
          show(fractions.map(([s,f])=>s+" "+f.toFixed(2)+"%").join(" · "),"Volume fractions in the teaching model. Carbon dioxide is among the other dry gases.");
          paint(canvas,(ctx,w,h)=>{
            let x=12;const palette=["#315e93","#3b8a8a","#bc7941","#a43b84"];
            fractions.forEach(([,f],i)=>{const span=(w-24)*f/100;ctx.fillStyle=palette[i];ctx.fillRect(x,h*.37,span,55);x+=span;});
          });
          break;
        }
        default:separationView();
      }
      action="";
    }
    form.addEventListener("submit",event=>event.preventDefault());
    form.addEventListener("input",()=>{
      if(kind==="museum")predicted=false;render();
    });
    form.addEventListener("click",event=>{
      const button=event.target.closest("button");
      if(!button)return;
      if(button.dataset.element)selected=E.bySymbol.get(button.dataset.element);
      if(button.dataset.pick)form.elements.namedItem("from").value=button.dataset.pick;
      action=button.dataset.action||"";render();
    });
    if(kind==="builder"){
      rebuildAtoms();
      form.addEventListener("dragstart",event=>{
        const atom=event.target.closest("[data-pick]");
        if(atom)event.dataTransfer.setData("text/plain",atom.dataset.pick);
      });
      form.addEventListener("dragover",event=>{if(event.target.closest("[data-pick]"))event.preventDefault();});
      form.addEventListener("drop",event=>{
        const target=event.target.closest("[data-pick]"),source=event.dataTransfer.getData("text/plain");
        if(!target||!/^\d$/.test(source)||!atomSymbols[Number(source)]||source===target.dataset.pick)return;
        event.preventDefault();form.elements.namedItem("from").value=source;form.elements.namedItem("to").value=target.dataset.pick;action="bond";render();
      });
      if("IntersectionObserver" in window){
        const visible=new IntersectionObserver(items=>{if(items.some(x=>x.isIntersecting)){visible.disconnect();initWebgl();}});
        visible.observe(panel);
      }else initWebgl();
    }
    if(canvas&&"ResizeObserver" in window){
      observer=new ResizeObserver(render);observer.observe(panel);
    }
    render();
  }
})();
