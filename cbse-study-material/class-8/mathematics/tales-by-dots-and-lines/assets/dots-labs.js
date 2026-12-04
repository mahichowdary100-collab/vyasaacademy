(() => {
  "use strict";
  const E=window.VyasaDots;
  const colors=["#245d9d","#b14064","#0b7768","#87549c"];
  const n=x=>new Intl.NumberFormat("en-IN",{maximumFractionDigits:4}).format(x);
  function pairs(text,missing=false){
    const parts=text.trim().split(/[,;]+/).map(s=>s.trim());
    if(parts.length>60)throw new Error("Use no more than 60 pairs.");
    const cells=parts.map(s=>s.split(":").map(v=>v.trim()));
    const read=s=>{const a=E.parseList(s);if(a.length!==1)throw new Error("Use one value on each side of a colon.");return a[0];};
    if(cells.some(a=>a.length!==2))throw new Error("Use pairs such as 1:15, 3:17.");
    return cells.map(([x,y])=>[read(x),missing&&y==="?"?null:read(y)]);
  }
  function sequence(xs){
    if(xs.some(([x],i)=>i&&x<=xs[i-1][0]))throw new Error("Enter times in strictly increasing order.");
    return xs;
  }
  function dots(data){
    const stacks=new Map();
    const output=[];
    for(const x of data){
      const level=(stacks.get(x)||0)+1;stacks.set(x,level);output.push([x,level]);
    }
    return output;
  }
  function labels(name,points){return {name,points};}
  function stats(xs){return "Count "+xs.length+" · total "+n(E.sum(xs))+" · mean "+n(E.mean(xs))+" · median "+n(E.median(xs));}
  function model(key,v){
    const data=v.values!==undefined?E.parseList(v.values):null;
    const series=data?[labels("Observations",dots(data))]:[];
    const out=(message,options={})=>({series,message,dots:true,x:"Observation value",y:"Count",...options});
    if(key==="share"){
      const m=E.mean(data);
      return out(stats(data)+". Equal share per group: "+n(m)+".",{dots:false,x:"Group",y:"Counters",
        series:[labels("Original",data.map((y,i)=>[i+1,y])),labels("Fair share",data.map((_,i)=>[i+1,m]))]});
    }
    if(key==="balance"){
      const pivot=Number(v.pivot);
      const left=E.sum(data.map(x=>Math.max(0,pivot-x))),right=E.sum(data.map(x=>Math.max(0,x-pivot)));
      return out("Left distances "+n(left)+" · right distances "+n(right)+". True balance point "+n(E.mean(data))+". "+(Math.abs(left-right)<1e-8?"Balanced.":"Try another trial point."),{marker:pivot});
    }
    if(key==="dots")return out(stats(data)+". Stack heights show repeated values.",{marker:E.mean(data)});
    if(key==="unchanging"){
      const updated=v.op==="1"?[...data,Number(v.value)]:data.slice(0,-1);
      return out("Old mean "+n(E.mean(data))+" → new mean "+n(E.mean(updated))+".",{series:[labels("Updated observations",dots(updated))],marker:E.mean(updated)});
    }
    if(key==="transform"){
      const result=data.map(x=>x*Number(v.factor)+Number(v.shift));
      return out("After transformation: "+result.map(n).join(", ")+". "+stats(result)+".",
        {series:[labels("Original",dots(data)),labels("Transformed",dots(result))]});
    }
    if(key==="median"){
      const sorted=[...data].sort((a,b)=>a-b),j=Math.floor(sorted.length/2);
      return out("Sorted: "+sorted.map(n).join(", ")+". Median "+n(E.median(data))+". Central "+(sorted.length%2?"rank "+(j+1):"ranks "+j+" and "+(j+1))+".",{marker:E.median(data)});
    }
    if(key==="extreme"){
      const updated=[...data,Number(v.extra)];
      return out("Old mean "+n(E.mean(data))+" and median "+n(E.median(data))+". New mean "+n(E.mean(updated))+" and median "+n(E.median(updated))+".",{series:[labels("With extreme value",dots(updated))],marker:E.median(updated)});
    }
    if(key==="missing"){
      const target=Number(v.target),total=target*(data.length+1),missing=total-E.sum(data);
      return out("Required total "+n(total)+" minus known total "+n(E.sum(data))+" gives missing reading "+n(missing)+".",{series:[labels("Completed list",dots([...data,missing]))],marker:target});
    }
    if(key==="frequency"){
      const rows=pairs(v.pairs),result=E.frequency(rows);
      return out("Total frequency "+n(result.count)+" · mean "+n(result.mean)+" · median "+n(result.median)+".",
        {series:[labels("Frequency",rows)],bars:true,marker:result.median});
    }
    if(key==="strip"){
      const times=[[E.clock(v.start),E.duration(v.start,v.end,true)],[E.clock(v.start2),E.duration(v.start2,v.end2,true)]];
      const split=([start,length],i)=>{
        const end=start+length,row=2-i;
        return [labels("Activity "+(i+1),end<=1440?[[start,row],[end,row]]:[[start,row],[1440,row],[null,null],[0,row],[end-1440,row]])];
      };
      return {series:times.flatMap(split),message:"Activity 1: "+times[0][1]+" minutes. Activity 2: "+times[1][1]+" minutes. Times crossing midnight wrap to the next day.",x:"Minutes after midnight",y:"Activity strip",xmin:0,xmax:1440,strip:true};
    }
    if(key==="master"){
      const sorted=[...data].sort((a,b)=>a-b);
      return out(stats(data)+" · range "+n(sorted.at(-1)-sorted[0])+". Observation: "+(v.claim.trim()||"add a claim")+". Check that it refers to this sample.",
        {marker:E.mean(data)});
    }
    const a=sequence(pairs(v.pairs,true));
    const b=key==="series"?sequence(pairs(v.second,true)):null;
    const actual=a.filter(([,y])=>y!==null);
    if(key==="scale"&&actual.some(([,y])=>y<Number(v.min)))throw new Error("Set the baseline at or below the smallest reading.");
    if(!actual.length || b&&!b.some(([,y])=>y!==null))throw new Error("Each series needs at least one observed reading.");
    const delta=actual.at(-1)[1]-actual[0][1];
    const comparison=b?b.filter(([x,y])=>y!==null&&a.some(([ax,ay])=>ax===x&&ay!==null)).map(([x,y])=>n(x)+": A − B = "+n(a.find(([ax])=>ax===x)[1]-y)):null;
    return {series:[labels(b?"A":"Readings",a),...(b?[labels("B",b)]:[])],message:"Series A has "+actual.length+" measurements with net change "+n(delta)+
      (comparison?". Shared times and differences: "+(comparison.join("; ")||"none")+".":". Unmeasured times remain gaps."),
      x:"Time",y:v.unit?.trim()||"Measured value",base:key==="scale"?Number(v.min):undefined};
  }
  function canvasDraw(canvas,data,view){
    const ctx=canvas.getContext("2d");
    if(!ctx)return [];
    const w=Math.max(280,canvas.clientWidth),h=w/2,dpr=Math.min(devicePixelRatio||1,2);
    const W=Math.round(w*dpr),H=Math.round(h*dpr);
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.fillStyle="#f4f9fb";ctx.fillRect(0,0,w,h);
    if(!data)return [];
    const points=data.series.flatMap(x=>x.points).filter(([x,y])=>x!==null&&y!==null);
    const left=45, right=w-20, top=32, bottom=h-38;
    let xmin=data.xmin??Math.min(...points.map(x=>x[0])),xmax=data.xmax??Math.max(...points.map(x=>x[0]));
    let ymin=data.base??(data.dots||data.strip?0:Math.min(...points.map(x=>x[1]))),ymax=Math.max(...points.map(x=>x[1]));
    if(xmin===xmax){xmin-=1;xmax+=1;}
    if(data.marker!==undefined){xmin=Math.min(xmin,data.marker);xmax=Math.max(xmax,data.marker);}
    if(ymin===ymax)ymax+=1;
    const span=xmax-xmin,mid=(xmax+xmin)/2+span*view.offset;
    xmin=mid-span/(2*view.zoom);xmax=mid+span/(2*view.zoom);
    const X=x=>left+(x-xmin)*(right-left)/(xmax-xmin);
    const Y=y=>bottom-(y-ymin)*(bottom-top)/(ymax-ymin);
    ctx.font="12px system-ui";ctx.lineWidth=1;ctx.fillStyle="#213b54";
    ctx.textAlign="right";
    for(let i=0;i<=4;i++){
      const y=ymin+(ymax-ymin)*i/4,py=Y(y);
      ctx.strokeStyle="#d2e0e9";ctx.beginPath();ctx.moveTo(left,py);ctx.lineTo(right,py);ctx.stroke();
      if(!data.strip)ctx.fillText(n(y),left-5,py+4);
    }
    ctx.strokeStyle="#274869";ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left,bottom);ctx.lineTo(right,bottom);ctx.stroke();
    ctx.textAlign="center";
    for(let i=0;i<=4;i++){
      const x=xmin+(xmax-xmin)*i/4,px=X(x);
      ctx.fillText(n(x),px,bottom+15);
      ctx.beginPath();ctx.moveTo(px,bottom);ctx.lineTo(px,bottom+3);ctx.stroke();
    }
    ctx.fillText(data.x,(left+right)/2,h-5);
    ctx.textAlign="left";ctx.fillText(data.y.slice(0,22),12,17);
    const plotted=[];
    ctx.save();ctx.beginPath();ctx.rect(left-1,top-1,right-left+2,bottom-top+2);ctx.clip();
    if(data.marker!==undefined){
      const px=X(data.marker);ctx.strokeStyle="#8a448c";ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(px,top);ctx.lineTo(px,bottom);ctx.stroke();ctx.setLineDash([]);
    }
    data.series.forEach(({points,name},i)=>{
      ctx.fillStyle=colors[i%colors.length];ctx.strokeStyle=colors[i%colors.length];ctx.lineWidth=data.strip?11:2;
      ctx.setLineDash(i%2&&!data.strip?[6,4]:[]);
      let prior;
      for(const [x,y] of points){
        if(y===null||x===null){prior=null;continue;}
        const px=X(x),py=Y(y);
        if(data.bars){ctx.fillRect(px-6,py,12,bottom-py);}
        else if(prior&&!data.dots){ctx.beginPath();ctx.moveTo(...prior);ctx.lineTo(px,py);ctx.stroke();}
        if(!data.strip){
          if(i%2)ctx.fillRect(px-3.5,py-3.5,7,7);
          else{ctx.beginPath();ctx.arc(px,py,3.5,0,Math.PI*2);ctx.fill();}
        }
        if(px>=left&&px<=right)plotted.push({px,py,name,x,y});
        prior=[px,py];
      }
    });
    ctx.restore();
    if(data.series.length>1)for(const [i,s] of data.series.entries()){
      ctx.fillStyle=colors[i];ctx.fillText(s.name.slice(0,18),Math.min(w-100,left+i*105),30);
    }
    return {plotted,toX:px=>xmin+(px-left)*(xmax-xmin)/(right-left)};
  }
  for(const lab of document.querySelectorAll("[data-dots-lab]")){
    const type=lab.dataset.dotsLab,fields=[...lab.querySelectorAll("input[data-key]")],canvas=lab.querySelector("canvas");
    const result=lab.querySelector("[data-dots-result]"),out=lab.querySelector("[data-points]"),historyKey="vyasa:class8:dots:lab:"+type;
    const state=()=>Object.fromEntries(fields.map(field=>[field.dataset.key,field.value]));
    const view={zoom:1,offset:0};
    let active=false,data,geometry=null,past=[],future=[],current=state();
    const apply=v=>fields.forEach(f=>{if(typeof v[f.dataset.key]==="string")f.value=v[f.dataset.key];});
    try{apply(JSON.parse(localStorage.getItem(historyKey))||{});current=state();}catch{}
    function draw(){
      if(active)geometry=canvasDraw(canvas,data,view);
    }
    function render(){
      fields.forEach(f=>{const x=f.parentElement.querySelector("output");if(x)x.value=f.value;});
      try{
        data=model(type,state());
        result.textContent=data.message;
      }catch(error){
        data=null;
        result.textContent=error.message;
      }
      const table=document.createElement("table"),body=table.createTBody(),head=table.createTHead().insertRow();
      for(const name of ["Series",data?.x||"x",data?.y||"y"]){const th=document.createElement("th");th.scope="col";th.textContent=name;head.append(th);}
      for(const item of data?.series||[])for(const [x,y] of item.points){
        if(x===null)continue;
        const tr=body.insertRow();
        for(const value of [item.name,x,y===null?"Missing":y])tr.insertCell().textContent=value;
      }
      out.replaceChildren(table);draw();
      lab.querySelector("[data-back]").disabled=!past.length;
      lab.querySelector("[data-forward]").disabled=!future.length;
    }
    function persist(){try{localStorage.setItem(historyKey,JSON.stringify(current));}catch{}}
    function change(){
      const next=state();
      if(fields.some(f=>next[f.dataset.key]!==current[f.dataset.key])){past.push(current);if(past.length>50)past.shift();current=next;future=[];persist();}
      render();
    }
    for(const [button,isRedo] of [["[data-back]",false],["[data-forward]",true]])lab.querySelector(button).addEventListener("click",()=>{
      const src=isRedo?future:past,dst=isRedo?past:future;
      if(!src.length)return;
      dst.push(current);current=src.pop();apply(current);persist();render();
    });
    lab.addEventListener("input",change);
    lab.querySelector("[data-reset]").addEventListener("click",()=>{fields.forEach(f=>f.value=f.defaultValue);Object.assign(view,{zoom:1,offset:0});change();});
    lab.querySelector("[data-export-chart]").addEventListener("click",()=>{
      active=true;draw();const a=document.createElement("a");a.href=canvas.toDataURL("image/png");a.download="vyasa-"+type+".png";a.click();
    });
    for(const b of lab.querySelectorAll("[data-view]"))b.addEventListener("click",()=>{
      const action=b.dataset.view;
      if(action==="reset")Object.assign(view,{zoom:1,offset:0});
      else if(action==="in"||action==="out")view.zoom=Math.max(.7,Math.min(4,view.zoom*(action==="in"?1.25:.8)));
      else view.offset+=action==="left"?-.12:.12;
      active=true;draw();
    });
    canvas.addEventListener("pointermove",event=>{
      const {left,top}=canvas.getBoundingClientRect();
      const found=geometry?.plotted?.find(p=>Math.hypot(p.px-event.clientX+left,p.py-event.clientY+top)<10);
      canvas.title=found?found.name+": "+found.x+", "+found.y:"";
    });
    if(type==="balance"){
      const pivot=fields.find(f=>f.dataset.key==="pivot");
      let drag;
      canvas.dataset.draggable="";
      const slide=event=>{
        if(!drag)return;
        const {left}=canvas.getBoundingClientRect();
        pivot.value=String(Math.round(drag(event.clientX-left)));
        change();
      };
      canvas.addEventListener("pointerdown",event=>{
        if(!event.isPrimary||!geometry?.toX)return;
        drag=geometry.toX;
        canvas.setPointerCapture(event.pointerId);
        slide(event);
      });
      canvas.addEventListener("pointermove",slide);
      canvas.addEventListener("lostpointercapture",()=>{drag=null;});
    }
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){active=true;draw();observer.disconnect();}
    },{rootMargin:"160px"});
    observer.observe(canvas);
    new ResizeObserver(draw).observe(canvas);
    render();
  }
})();
