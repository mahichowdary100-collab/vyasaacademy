(() => {
  "use strict";
  const E=window.VyasaInquiry, data=window.VyasaInquiryLabData;
  const persist=(key,value)=>{try{localStorage.setItem("vyasa:science:inquiry:"+key,JSON.stringify(value));}catch{}};
  const saved=(key,fallback)=>{try{return JSON.parse(localStorage.getItem("vyasa:science:inquiry:"+key))??fallback;}catch{return fallback;}};
  const element=(tag,s)=>{const e=document.createElement(tag);e.textContent=s;return e;};
  const button=(s,fn)=>{const b=element("button",s);b.type="button";b.addEventListener("click",fn);return b;};
  function chart(canvas,draw){
    const w=Math.max(260,canvas.clientWidth),h=w*0.45;
    const d=Math.min(window.devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    ctx.setTransform(d,0,0,d,0,0);
    ctx.fillStyle="#eef7fb";ctx.fillRect(0,0,w,h);
    ctx.font="13px system-ui";ctx.fillStyle="#162e49";draw(ctx,w,h);
  }
  for(const host of document.querySelectorAll("[data-case]")){
    const id=host.closest("[data-inquiry-lab]").id,items=data.cases[id];
    let index=0;
    const msg=host.querySelector("[data-case-feedback]"),options=host.querySelector("[data-case-options]");
    function show(){
      const q=items[index];
      host.querySelector("[data-case-prompt]").textContent=q.prompt;
      msg.textContent="";
      options.replaceChildren(...q.options.map((s,i)=>button(s,()=>{
        msg.textContent=(i===q.correct?"Supported. ":"Check the reasoning. ")+q.answer;
        if(i===q.correct)persist("completed-"+id,true);
      })));
    }
    host.querySelector("[data-case-next]").addEventListener("click",()=>{index=(index+1)%items.length;show();});
    show();
  }
  for(const host of document.querySelectorAll("[data-inquiry-sim]")){
    const key=host.dataset.inquirySim,cfg=data.labs[key];
    const fields=group=>[...host.querySelectorAll("[data-condition="+group+"]")];
    const collect=group=>fields(group).map(f=>Number(f.value));
    const choice=host.querySelector("[data-target]"),msg=host.querySelector("[data-sim-feedback]");
    const canvas=host.querySelector("canvas"),where=host.querySelector("[data-table]");
    const lock=host.querySelector("[data-lock]"),note=host.querySelector("[data-conclusion]");
    let records=[],isLocked=false,active=false;
    note.value=String(saved("conclusion-"+key,"")).slice(0,600);
    note.addEventListener("input",()=>persist("conclusion-"+key,note.value));
    function sync(){
      const target=Number(choice.value);
      const agreed=isLocked?E.locked(collect("a"),collect("b"),target,cfg.factors):collect("b");
      fields("b").forEach((f,i)=>{f.value=agreed[i];f.disabled=isLocked&&i!==target;});
      lock.setAttribute("aria-pressed",String(isLocked));
      lock.textContent=isLocked?"Unlock other conditions":"Lock other conditions";
    }
    function report(){
      const info=E.fair(collect("a"),collect("b"),Number(choice.value),cfg.factors);
      msg.textContent=(info.fair?"Fair comparison: only the selected factor changed. ":"Comparison needs revision. ")+
        (info.changed.length?"Changed: "+info.changed.join(", ")+".":"No differences between setups.");
      return info.fair;
    }
    function draw(){
      if(!active)return;
      chart(canvas,(ctx,w,h)=>{
        ctx.fillText("Setup A ■     Setup B ▧ · "+cfg.unit,16,22);
        if(!records.length){ctx.fillText("Run a paired trial to plot readings.",16,49);return;}
        const max=Math.max(1,...records.flatMap(r=>[r.a.value||0,r.b.value||0]));
        const width=(w-40)/records.length, base=h-35;
        ctx.strokeStyle="#42576f";ctx.beginPath();ctx.moveTo(22,base);ctx.lineTo(w-18,base);ctx.stroke();
        records.forEach((r,i)=>{
          const x=25+i*width;
          for(const [j,v] of [r.a.value,r.b.value].entries()){
            if(v===null)continue;
            ctx.fillStyle=j?"#1c7666":"#255a9b";
            const bar=Math.max(2,width*.26),ht=v*(h-70)/max;
            const bx=x+j*width*.32;
            ctx.fillRect(bx,base-ht,bar,ht);
            if(j){
              ctx.strokeStyle="#fff";ctx.beginPath();ctx.moveTo(bx,base-ht+2);ctx.lineTo(bx+bar,base-ht+8);ctx.stroke();
            }
          }
          ctx.fillStyle="#263d53";ctx.fillText(i+1,x,base+17);
        });
      });
    }
    function render(){
      const t=document.createElement("table"),head=t.createTHead().insertRow();
      for(const s of ["Trial","A settings","A "+cfg.outcome+" ("+cfg.unit+")","B settings","B "+cfg.outcome+" ("+cfg.unit+")","Fair?"]){
        const th=element("th",s);th.scope="col";head.append(th);
      }
      const list=t.createTBody();
      const show=(vals)=>vals.map((v,i)=>cfg.factors[i][0]+": "+cfg.factors[i][v+1]).join("; ");
      const read=x=>x.value===null?x.notes:x.value+" · "+x.notes;
      records.forEach((r,i)=>{
        const row=list.insertRow();
        for(const s of [i+1,show(r.ac),read(r.a),show(r.bc),read(r.b),r.ok?"Yes":"No"])row.insertCell().textContent=s;
      });
      where.replaceChildren(t);draw();
    }
    lock.addEventListener("click",()=>{isLocked=!isLocked;sync();report();});
    host.addEventListener("change",e=>{if(e.target.matches("select")){sync();report();}});
    host.querySelector("[data-compare]").addEventListener("click",report);
    host.querySelector("[data-run]").addEventListener("click",()=>{
      if(records.length>=12){msg.textContent="The notebook holds twelve paired trials. Reset the experiment to start again.";return;}
      const ac=collect("a"),bc=collect("b"),run=records.length+1,ok=report();
      records.push({ac,bc,ok,a:E.simulate(key,ac,run,cfg.factors),b:E.simulate(key,bc,run,cfg.factors)});
      if(key==="repeats"){
        const match=x=>x.ok&&x.ac.join()===ac.join()&&x.bc.join()===bc.join();
        const group=records.filter(match);
        if(group.length){
          const summary=k=>{const xs=group.map(r=>r[k].value);
            return (xs.reduce((s,n)=>s+n,0)/xs.length).toFixed(1)+" "+cfg.unit+" average, "+(Math.max(...xs)-Math.min(...xs))+" "+cfg.unit+" spread";};
          msg.textContent+=" Matching trials: A "+summary("a")+"; B "+summary("b")+".";
        }
      }
      persist("completed-"+key,true);render();
    });
    host.querySelector("[data-reset]").addEventListener("click",()=>{
      fields("a").forEach(f=>f.selectedIndex=0);
      fields("b").forEach((f,i)=>f.selectedIndex=i===0?1:0);
      choice.selectedIndex=0;isLocked=false;records=[];sync();report();render();
    });
    new IntersectionObserver(entries=>{active=entries.some(e=>e.isIntersecting);draw();}).observe(canvas);
    new ResizeObserver(draw).observe(canvas);
    sync();report();render();
  }
  const sorter=document.querySelector("[data-variable-sort]");
  if(sorter){
    const roles={changed:"Ramp height",measured:"Distance travelled",fixed:"Car and release method"};
    const assigned={}, options=sorter.querySelector("[data-inquiry-factor-options]");
    const feedback=sorter.querySelector("[data-sort-feedback]");
    let selected=null;
    const buttons=Object.values(roles).map(factor=>{
      const chip=button(factor,()=>{
        selected=factor;
        for(const b of buttons)b.setAttribute("aria-pressed",String(b.textContent===factor));
        feedback.textContent=factor+" selected. Choose a category.";
      });
      chip.draggable=true;
      chip.setAttribute("aria-pressed","false");
      chip.addEventListener("dragstart",event=>{
        event.dataTransfer.setData("text/plain",factor);
        event.dataTransfer.effectAllowed="move";
      });
      return chip;
    });
    options.append(...buttons);
    function assign(target,factor){
      if(!Object.values(roles).includes(factor))return;
      for(const key of Object.keys(assigned)){
        if(assigned[key]===factor)delete assigned[key];
      }
      assigned[target.dataset.classify]=factor;
      for(const b of sorter.querySelectorAll("[data-classify]")){
        b.querySelector("output").textContent=assigned[b.dataset.classify]||"Empty";
      }
      feedback.textContent="Assigned "+factor+".";
    }
    for(const target of sorter.querySelectorAll("[data-classify]")){
      target.addEventListener("click",()=>{
        if(selected)assign(target,selected);
        else feedback.textContent="Choose a factor first.";
      });
      target.addEventListener("dragover",event=>event.preventDefault());
      target.addEventListener("drop",event=>{
        event.preventDefault();assign(target,event.dataTransfer.getData("text/plain"));
      });
    }
    sorter.querySelector("[data-sort-check]").addEventListener("click",()=>{
      const correct=Object.entries(roles).every(([key,value])=>assigned[key]===value);
      feedback.textContent=correct?"Correct. Height changes, distance is measured, and the car and release stay fixed.":
        "Check what you deliberately change, what you measure and what stays the same.";
      if(correct)persist("completed-variable-sort",true);
    });
  }
  const device=document.querySelector("[data-instrument]");
  if(device){
    const pick=device.querySelector("select"),canvas=device.querySelector("canvas"),ticks=device.querySelector("[data-ticks]");
    const feedback=device.querySelector("[data-feedback]");let sample=0,active=false;
    const read=()=>E.measure(pick.value,sample);
    function show(){
      const m=read();
      const increments=Math.ceil((m.max-m.min)/m.step/5);
      const divisions=(m.value-m.min)/m.step;
      const anchor=m.min+Math.floor(divisions/increments)*increments*m.step;
      ticks.textContent="Units: "+m.unit+". Each tick represents "+m.step+" "+m.unit+". The pointer is "+((divisions%increments))+" tick intervals beyond the "+anchor+" mark.";
      if(!active)return;
      chart(canvas,(ctx,w,h)=>{
        ctx.fillText(m.name+" · "+m.unit,16,24);
        const x=v=>28+(w-56)*(v-m.min)/(m.max-m.min);
        const y=h*.6;
        ctx.strokeStyle="#1b405b";ctx.beginPath();ctx.moveTo(x(m.min),y);ctx.lineTo(x(m.max),y);ctx.stroke();
        const stride=Math.ceil((m.max-m.min)/m.step/5);
        for(let v=m.min,i=0;v<=m.max;v+=m.step,i++){
          ctx.beginPath();ctx.moveTo(x(v),y);ctx.lineTo(x(v),y+(i%stride===0?13:7));ctx.stroke();
          if(i%stride===0)ctx.fillText(v,x(v)-7,y+30);
        }
        ctx.strokeStyle="#87436f";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x(m.value),y-32);ctx.lineTo(x(m.value),y+4);ctx.stroke();
      });
    }
    const form=device.querySelector("form");
    form.addEventListener("submit",event=>{
      event.preventDefault();const m=read(),value=form.elements.reading.valueAsNumber;
      feedback.textContent=E.agrees(m,value)?"Correct: "+m.value+" "+m.unit+".":"Count from the nearest labelled tick. The reading is "+m.value+" "+m.unit+".";
      if(E.agrees(m,value))persist("completed-instruments",true);
    });
    pick.addEventListener("change",()=>{feedback.textContent="";form.reset();show();});
    device.querySelector("[data-next]").addEventListener("click",()=>{sample++;feedback.textContent="";form.reset();show();});
    new IntersectionObserver(es=>{active=es.some(e=>e.isIntersecting);show();}).observe(canvas);
    new ResizeObserver(show).observe(canvas);
    show();
  }
  const notebook=document.querySelector("[data-notebook]");
  if(notebook){
    const form=notebook.querySelector("form"),box=notebook.querySelector("[data-entries]"),status=notebook.querySelector("[data-notebook-status]");
    const fields=["question","observation","unit","interpretation"];
    let entries=saved("notebook",[]);
    if(!Array.isArray(entries))entries=[];
    entries=entries.filter(x=>x&&fields.every(k=>typeof x[k]==="string")).slice(0,50);
    function render(){
      box.replaceChildren(...entries.map((entry,i)=>{
        const container=element("article","");
        container.className="inquiry-example";
        container.append(element("h3",entry.question),element("p",entry.observation+(entry.unit?" ("+entry.unit+")":"")),element("p",entry.interpretation));
        container.append(button("Delete entry "+(i+1),()=>{entries.splice(i,1);persist("notebook",entries);render();}));
        return container;
      }));
      status.textContent=entries.length+" saved entries in this browser.";
    }
    form.addEventListener("submit",event=>{
      event.preventDefault();if(entries.length>=50){status.textContent="The notebook holds 50 entries.";return;}
      const item=Object.fromEntries(fields.map(k=>[k,form.elements[k].value.trim()]));
      if(!item.question||!item.observation)return;
      entries.push(item);persist("notebook",entries);form.reset();render();
    });
    notebook.querySelector("[data-export]").addEventListener("click",()=>{
      const content=entries.map((e,i)=>"Observation "+(i+1)+"\n"+fields.map(k=>k+": "+e[k]).join("\n")).join("\n\n");
      const path=URL.createObjectURL(new Blob([content],{type:"text/plain;charset=utf-8"}));
      const a=document.createElement("a");a.href=path;a.download="science-observations.txt";a.click();
      setTimeout(()=>URL.revokeObjectURL(path),200);
    });
    render();
  }
})();
