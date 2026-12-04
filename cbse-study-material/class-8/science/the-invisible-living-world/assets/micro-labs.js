(() => {
 "use strict";
 const E=window.VyasaMicro,D=window.VyasaMicroLabData;
 const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node;};
 const button=(text,fn)=>{const b=el("button",text);b.type="button";b.addEventListener("click",fn);return b;};
 const storage="vyasa:science:micro:";
 const save=(key,data)=>{try{localStorage.setItem(storage+key,JSON.stringify(data));}catch{}};
 const load=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(storage+key))??fallback;}catch{return fallback;}};
 const num=e=>Number(e.value);
 const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
 const controls=(box,key)=>box.querySelector("[data-micro-control="+key+"]");
 const cached=new Map();
 function download(href,name){
  const a=document.createElement("a");a.href=href;a.download=name;a.click();
 }
 function loadImage(src){
  if(!cached.has(src)){
   const image=new Image();image.src=src;cached.set(src,image);
  }
  return cached.get(src);
 }
 for(const box of document.querySelectorAll("[data-micro-scope]")){
  const canvas=box.querySelector("canvas"),ctx=canvas.getContext("2d"),status=box.querySelector("[data-stats]"),description=box.querySelector("[data-description]");
  const get=k=>controls(box,k);
  let active=false,drag;
  function render(){
   const s=D.specimens.find(item=>item.id===get("specimen").value);
   if(!s)return;
   const state=E.opticalView(...["eyepiece","objective","focus","light","x","y"].map(k=>num(get(k))));
   status.textContent=state.magnification+"× nominal optical setting · "+s.kind+" · focus "+get("focus").value+" · stage "+get("x").value+", "+get("y").value;
   description.textContent=s.description;
   if(!ctx||!active)return;
   const w=Math.max(260,canvas.clientWidth),h=w*.53,d=Math.min(2,window.devicePixelRatio||1);
   const width=Math.round(w*d),height=Math.round(h*d);
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
   ctx.setTransform(d,0,0,d,0,0);
   ctx.fillStyle="#132b38";ctx.fillRect(0,0,w,h);
   const circle=h*.43*(.72+.28*num(get("diaphragm"))/100),cx=w/2,cy=h/2;
   ctx.save();ctx.beginPath();ctx.arc(cx,cy,circle,0,Math.PI*2);ctx.clip();
   ctx.fillStyle="#e2efeb";ctx.fillRect(0,0,w,h);
   const photo=loadImage(s.src);
   if(photo.complete&&photo.naturalWidth){
    const base=2*circle/Math.min(photo.naturalWidth,photo.naturalHeight),scale=base*state.scale;
    const wi=photo.naturalWidth*scale,hi=photo.naturalHeight*scale;
    const tx=state.x*Math.max(circle*.12,(wi-2*circle)/2);
    const ty=state.y*Math.max(circle*.12,(hi-2*circle)/2);
    const diaphragm=num(get("diaphragm"))/100;
    const coarse=num(get("coarse"));
    const blur=state.blur+Math.abs(50-coarse)*.15;
    ctx.filter="brightness("+state.brightness*(.45+.55*diaphragm)+") blur("+blur+"px)";
    ctx.drawImage(photo,cx-wi/2+tx,cy-hi/2+ty,wi,hi);
    ctx.filter="none";
   }else if(photo.complete){
    ctx.fillStyle="#163d46";ctx.textAlign="center";ctx.fillText("Image unavailable",cx,cy);
   }else {
    photo.addEventListener("load",render,{once:true});photo.addEventListener("error",render,{once:true});
   }
   ctx.restore();
   ctx.strokeStyle="#b8d6d4";ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,circle,0,Math.PI*2);ctx.stroke();
   ctx.fillStyle="#d4eae8";ctx.textAlign="left";ctx.font="12px system-ui";ctx.fillText(s.kind+" · relative field",12,18);
  }
  function move(x,y){
   get("x").value=clamp(num(get("x"))+x,-100,100);
   get("y").value=clamp(num(get("y"))+y,-100,100); box.dispatchEvent(new Event("micro-optics",{bubbles:true}));
   render();
  }
  box.addEventListener("input",render);
  canvas.addEventListener("pointerdown",e=>{
   if(!e.isPrimary)return;
   drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove",e=>{
   if(!drag)return;
   move(Math.round((e.clientX-drag[0])*.65),Math.round((e.clientY-drag[1])*.65));
   drag=[e.clientX,e.clientY];
  });
  canvas.addEventListener("lostpointercapture",()=>{drag=null;});
  canvas.addEventListener("keydown",e=>{
   const delta={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
   if(delta){e.preventDefault();move(...delta);}
  });
  box.querySelector("[data-recenter]").addEventListener("click",()=>{
   get("focus").value=50;get("coarse").value=50;get("diaphragm").value=100;get("light").value=100;get("x").value=0;get("y").value=0;render();box.dispatchEvent(new Event("micro-optics",{bubbles:true}));
  });
  box.querySelector("[data-snapshot]").addEventListener("click",()=>{
   active=true;render();download(canvas.toDataURL("image/png"),"prepared-"+get("specimen").value+".png");
  });
  new IntersectionObserver(es=>{active=es.some(e=>e.isIntersecting);render();},{rootMargin:"100px"}).observe(canvas);
  new ResizeObserver(render).observe(canvas);
  render();
 }
 const scale=document.querySelector("[data-micro-scale]");
 if(scale){
  const choices=["About 2 μm for the length of this example","About 6 μm for the width of this yeast example","About 50 μm for this cheek cell","About 80 μm across this hair","About 2,000 μm (2 mm) across this seed"];
  const select=scale.querySelector("select");
  const update=()=>{scale.querySelector("progress").value=1+Math.log10([2,6,50,80,2000][num(select)]);scale.querySelector("[data-scale-result]").textContent=choices[num(select)];};
  select.addEventListener("change",update);update();
 }
 const lens=document.querySelector("[data-micro-lens]");
 if(lens){
  const update=()=>{
   const x=E.optics(num(controls(lens,"eyepiece")),num(controls(lens,"objective")));
   lens.querySelector("[data-lens-result]").textContent=x.magnification+"× total optical magnification. Approximate field diameter relative to the 4× objective: "+(x.fieldFraction*100)+"%.";
  };
  lens.addEventListener("input",update);update();
 }
 for(const box of document.querySelectorAll("[data-micro-case]")){
  const items=D.cases[box.closest("[data-micro-lab]").id];
  const output=box.querySelector("[data-case-result]");
  let i=0;
  const show=()=>{
   const q=items[i];output.textContent="";
   box.querySelector("[data-case-prompt]").textContent=q.prompt;
   box.querySelector("[data-case-options]").replaceChildren(...q.options.map((x,j)=>button(x,()=>{
    const pair=q.subtopicIds[0]==="evidence"?E.compare([0,0],[1,0]):null;
    output.textContent=(j===q.correct?"Supported. ":"Compare the evidence again. ")+q.answer+
      (pair?.fair?" The illustrative comparison isolates the selected recorded group.":"");
   })));
  };
  box.querySelector("[data-next-case]").addEventListener("click",()=>{i=(i+1)%items.length;show();});show();
 }
 const chooser=document.querySelector("[data-micro-order]");
 if(chooser){
  let selected=[];
  const output=chooser.querySelector("[data-order-result]");
  const bank=chooser.querySelector("[data-order-list]");
  const order=["Organ","Tissue","Organism","Cell","Organ system"];
  const info=()=>{
   output.textContent=selected.join(" → ")+(selected.length===5?
    (E.checkOrder(selected)?" · Correct order.":" · Review the order and start again."):"");
  };
  const reset=()=>{
   selected=[];
   bank.replaceChildren(...order.map(word=>{
    const b=button(word,()=>{selected.push(word);b.disabled=true;info();});return b;
   }));
   output.textContent="Select the smallest level first.";
  };
  chooser.querySelector("[data-order-reset]").addEventListener("click",reset);reset();
 }
 const notebook=document.querySelector("[data-micro-notebook]");
 if(notebook){
  const form=notebook.querySelector("form"),view=notebook.querySelector("[data-entries]"),status=notebook.querySelector("[data-notebook-info]");
  const keys=["specimen","observation","interpretation"];
  let entries=load("notebook",[]);
  if(!Array.isArray(entries))entries=[];
  entries=entries.filter(row=>row&&keys.every(k=>typeof row[k]==="string")).slice(0,50);
  function show(){
   view.replaceChildren(...entries.map((row,i)=>{
    const item=el("article","");item.className="micro-example";
    item.append(el("h3",row.specimen),el("p",row.observation),el("p",row.interpretation),button("Delete entry "+(i+1),()=>{
     entries.splice(i,1);save("notebook",entries);show();
    }));
    return item;
   }));
   status.textContent=entries.length+" observations saved in this browser.";
  }
  form.addEventListener("submit",e=>{
   e.preventDefault();if(entries.length>=50){status.textContent="This notebook holds up to 50 observations.";return;}
   const record=Object.fromEntries(keys.map(k=>[k,form.elements[k].value.trim()]));
   if(!record.specimen||!record.observation)return;
   entries.push(record);save("notebook",entries);form.reset();show();
  });
  notebook.querySelector("[data-export]").addEventListener("click",()=>{
   const raw=entries.map((x,i)=>"Observation "+(i+1)+"\n"+keys.map(k=>k+": "+x[k]).join("\n")).join("\n\n");
   const href=URL.createObjectURL(new Blob([raw],{type:"text/plain;charset=utf-8"}));
   download(href,"microbiology-observation-notebook.txt");setTimeout(()=>URL.revokeObjectURL(href),200);
  });
  show();
 }
})();
