(() => {
  "use strict";
  const G=window.VyasaArea;
  const colors=["#9bd3bd","#edc193","#a5caec","#d8ca90"];
  const num=n=>new Intl.NumberFormat("en-IN",{maximumFractionDigits:3}).format(n);
  const rectangle=(x,y,l,b)=>[[x,y],[x+l,y],[x+l,y+b],[x,y+b]];
  const fragment=(points,fill=0,label="")=>({points,fill,label});
  const line=(...points)=>({points,dashed:true});
  const polygons=(...pieces)=>pieces.map((points,i)=>fragment(points,i));
  function model(type,v) {
    const {l,b,h,a,c,d,e,x,r,p,mode}=v;
    if(type==="grid"){
      const cells=[];
      for(let i=0;i<l;i++)for(let j=0;j<b;j++)cells.push(fragment(rectangle(i,j,1,1),(i+j)%2));
      return [cells,l+" columns × "+b+" rows = "+l*b+" square units. Perimeter = "+2*(l+b)+" units."];
    }
    if(type==="rangoli"){
      const m=l/2;
      const pieces=mode===1 ? [
        [[0,0],[l,0],[m,m]],[[l,0],[l,l],[m,m]],[[l,l],[0,l],[m,m]],[[0,l],[0,0],[m,m]]
      ] : [rectangle(0,0,m,m),rectangle(m,0,m,m),rectangle(m,m,m,m),rectangle(0,m,m,m)];
      return [polygons(...pieces),"Total area: "+l*l+" square units. Each of four parts: "+num(l*l/4)+" square units."];
    }
    if(type==="perimeter"){
      const breadth=p/2-l;
      if(breadth<=0)throw new Error("Choose a side shorter than half the perimeter.");
      const s=p/4;
      return [polygons(rectangle(0,0,l,breadth),rectangle(l+2,0,s,s)),
        "Perimeter "+p+" units for both. The "+l+" × "+num(breadth)+" rectangle covers "+num(l*breadth)+
        " square units. The square covers "+num(s*s)+"."];
    }
    if(type==="path"){
      const size=G.path(l,b,a,c,d,e,mode===2);
      return [polygons(rectangle(0,0,...size.outer),rectangle(a,e,...size.inner)),"Outer "+size.outer.join(" × ")+
        " minus inner "+size.inner.join(" × ")+" gives "+num(size.area)+" square units of path."];
    }
    if(type==="floor"){
      if(a>=l||c>=b)throw new Error("Both cutout dimensions must be smaller than the floor dimensions.");
      const x0=mode===1||mode===3?0:l-a, y0=mode<=2?0:b-c;
      return [polygons(rectangle(0,0,l,b),rectangle(x0,y0,a,c)),
        "Subtract "+a*c+" from "+l*b+" to get "+(l*b-a*c)+" square units. Addition check: "+l+" × "+(b-c)+" + "+(l-a)+" × "+c+"."];
    }
    if(type==="triangle"||type==="median"){
      const split=l*(r||50)/100, peak=[x,h];
      const drawing=type==="triangle"?polygons([[0,0],[l,0],peak]):polygons([[0,0],[split,0],peak],[[split,0],[l,0],peak]);
      if(x<0||x>l)drawing.push(line([Math.min(0,x),0],[Math.max(l,x),0]));
      drawing.push(line([x,0],peak));
      if(type==="median"){
        const left=G.triangle(split,h),right=G.triangle(l-split,h);
        return [drawing,"Left area "+num(left)+" and right area "+num(right)+" square units. Base ratio "+num(split)+" : "+num(l-split)+"."];
      }
      return [drawing,"½ × "+l+" × "+h+" = "+num(G.triangle(l,h))+" square units. The altitude falls "+
        (x<0||x>l?"outside the triangle.":x===0||x===l?"at a base endpoint.":"inside the triangle.")];
    }
    if(type==="dissection"){
      if(a>=l)throw new Error("Use an offset smaller than the base for this one-cut construction.");
      const shift=l*r/100;
      return [polygons([[a,0],[l,0],[l+a,h],[a,h]],[[shift,0],[a+shift,0],[a+shift,h]]),
        "Original area "+l*h+" square units. Moving piece: "+num(G.triangle(a,h))+
        " square units. At 100%, the pieces form a rectangle of dimensions "+l+" by "+h+"."];
    }
    if(type==="reflection"){
      const best=G.shortestPath(l,a,b,c,d), length=Math.hypot(x,a)+Math.hypot(l-x,b);
      return [[line([0,0],[Math.max(d,l,x),0]),line([0,a],[x,0],[l,b]),line([0,a],[best.x,0],[l,-b]),line([l,-b],[l,b]),
        fragment([[0,a]],0,"House"),fragment([[l,b]],1,"Tank"),fragment([[l,-b]],2,"Reflected tank"),fragment([[best.x,0]],3,"Optimal touch")],
        "Current path "+num(length)+" units"+(x<c||x>d?" (outside the allowed bank segment).":".")+
        " Shortest allowed path "+num(best.length)+" units at position "+num(best.x)+". The unrestricted optimum is "+num(best.ideal)+"."];
    }
    if(type==="survey"){
      const pts=G.parsePoints(v.points),triangles=G.triangulate(pts);
      return [polygons(...triangles),"Plot area "+num(G.area(pts))+" square units. Triangle areas: "+triangles.map(t=>num(G.area(t))).join(" + ")+"."];
    }
    if(type==="shear"){
      return [[...polygons([[0,0],[l,0],[l+a,h],[a,h]]),line([a,0],[a,h])],
        "Area "+l*h+" square units. Perimeter "+num(2*(l+Math.hypot(a,h)))+" units. Height stays "+h+"."];
    }
    if(type==="rhombus"){
      const west=[-l/2,0],east=[l/2,0],north=[0,b/2],south=[0,-b/2],o=[0,0];
      return [polygons([west,north,o],[north,east,o],[east,south,o],[south,west,o]),
        "Four triangles of "+num(l*b/8)+" square units each give "+num(G.triangle(l,b))+
        " square units. Sloping side: "+num(Math.hypot(l/2,b/2))+" units."];
    }
    if(type==="trapezium"){
      const points=[[0,0],[l,0],[a+b,h],[a,h]];
      const pieces=[points];
      if(mode===2)pieces.push(points.map(([u,w])=>[l+a+b-u,h-w]));
      return [polygons(...pieces),"Area of one trapezium = ½ × ("+l+" + "+b+") × "+h+" = "+num(G.trapezium(l,b,h))+
        " square units."+(mode===2?" The combined parallelogram covers "+(l+b)*h+" square units.":"")];
    }
    if(type==="materials"){
      const unit=["m²","ft²","in²","ha"][mode-1], converted=G.convertArea(l,unit,"m²"), mat=G.material(converted,c,r);
      return [polygons(rectangle(0,0,10*(1+r/100),5),rectangle(0,0,10,5)),
        l+" "+unit+" = "+num(converted)+" m². Order "+num(mat.order)+" m² with allowance; estimated cost "+num(mat.cost)+" rupees."];
    }
    const patio=G.triangle(l,h), floor=G.rectangle(l,b), mat=G.material(floor+patio,c,r), budget=d*100;
    return [[...polygons(rectangle(0,0,l,b),[[0,b],[l,b],[l,b+h]]),line([0,0],[l,b])],
      "Floor "+num(floor)+" m²; patio "+num(patio)+" m²; diagonal "+num(Math.hypot(l,b))+" m. Order "+num(mat.order)+
      " m² for "+num(mat.cost)+" rupees. "+num(Math.abs(budget-mat.cost))+" rupees "+(mat.cost>budget?"over budget.":"available within budget.")];
  }
  function drawing(canvas,pieces,view){
    const ctx=canvas.getContext("2d");
    if(!ctx) return null;
    const width=Math.max(300,canvas.clientWidth);
    const height=width/2;
    const pixelRatio=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(width*pixelRatio);
    canvas.height=Math.round(height*pixelRatio);
    ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
    ctx.fillStyle="#f3f9f7";
    ctx.fillRect(0,0,width,height);
    if(!pieces.length)return null;
    const all=pieces.flatMap(p=>p.points);
    const xs=all.map(([x])=>x), ys=all.map(([,y])=>y);
    const xmin=Math.min(...xs), xmax=Math.max(...xs), ymin=Math.min(...ys), ymax=Math.max(...ys);
    const scale=view.zoom*Math.min((width-44)/Math.max(1,xmax-xmin),(height-44)/Math.max(1,ymax-ymin));
    const left=(width-(xmax-xmin)*scale)/2-xmin*scale+view.x;
    const bottom=(height+(ymax-ymin)*scale)/2+ymin*scale+view.y;
    const project=([x,y])=>[left+x*scale,bottom-y*scale];
    ctx.lineWidth=2;
    ctx.strokeStyle="#204953";
    ctx.font="13px system-ui";
    for(const piece of pieces){
      const points=piece.points.map(project);
      const [x,y]=points[0];
      ctx.beginPath();
      if(points.length===1){
        ctx.fillStyle="#204953";
        ctx.arc(x,y,4,0,Math.PI*2);
        ctx.fill();
        ctx.textAlign=x>width/2?"right":"left";
        ctx.fillText(piece.label,x+(x>width/2?-7:7),y-8);
        continue;
      }
      ctx.moveTo(x,y);
      points.slice(1).forEach(([u,v])=>ctx.lineTo(u,v));
      if(!piece.dashed){
        ctx.closePath();
        ctx.fillStyle=colors[piece.fill%colors.length];
        ctx.fill();
      }
      ctx.setLineDash(piece.dashed?[6,4]:[]);
      ctx.stroke();
    }
    return {project,unproject:(x,y)=>[(x-left)/scale,(bottom-y)/scale]};
  }
  for(const host of document.querySelectorAll("[data-area-lab]")){
    const fields=Object.fromEntries([...host.querySelectorAll("input")].map(x=>[x.dataset.key,x]));
    const output=host.querySelector(".area-result"),canvas=host.querySelector("canvas");
    const key="vyasa:class8:area:lab:"+host.dataset.areaLab;
    const view={zoom:1,x:0,y:0};
    const snapshot=()=>Object.fromEntries(Object.entries(fields).map(([k,e])=>[k,e.value]));
    const undo=host.querySelector("[data-undo]"), redo=host.querySelector("[data-redo]");
    let initialized=false, projection, drag;
    let past=[], future=[], current;
    try{
      const saved=JSON.parse(localStorage.getItem(key));
      for(const [k,v] of Object.entries(saved||{}))if(fields[k] && typeof v==="string")fields[k].value=v;
    }catch{}
    current=snapshot();
    function syncButtons(){
      undo.disabled=!past.length;
      redo.disabled=!future.length;
    }
    function render(deferCanvas=false){
      const v={};
      for(const [k,field] of Object.entries(fields)){
        v[k]=field.type==="range"?Number(field.value):field.value;
        const text=field.parentElement.querySelector("output");
        if(text)text.value=field.value;
      }
      try{
        const [pieces,message]=model(host.dataset.areaLab,v);
        if(output.value!==message)output.value=message;
        if(!deferCanvas)projection=drawing(canvas,pieces,view);
      }catch(error){
        output.value=error.message;
        if(!deferCanvas)projection=drawing(canvas,[],view);
      }
    }
    function persist(){
      try{localStorage.setItem(key,JSON.stringify(snapshot()));}catch{}
    }
    function record(){
      const now=snapshot();
      if (Object.keys(now).some(k=>now[k]!==current[k])){
        past.push(current);
        if (past.length>50)past.shift();
        future=[];
        current=now;
        persist();
      }
      syncButtons();
    }
    function restore(from,to){
      if(!from.length)return;
      to.push(current);
      current=from.pop();
      for(const [key,value] of Object.entries(current))fields[key].value=value;
      render(!initialized);persist();syncButtons();
    }
    undo.addEventListener("click",()=>restore(past,future));
    redo.addEventListener("click",()=>restore(future,past));
    host.addEventListener("input",()=>{render(!initialized);record();});
    host.querySelector("[data-reset]").addEventListener("click",()=>{
      for(const field of Object.values(fields))field.value=field.defaultValue;
      Object.assign(view,{zoom:1,x:0,y:0});
      render(!initialized);record();
    });
    for(const button of host.querySelectorAll("[data-area-view]")){
      button.addEventListener("click",()=>{
        const action=button.dataset.areaView;
        if(action==="reset")Object.assign(view,{zoom:1,x:0,y:0});
        else if(action==="in")view.zoom=Math.min(3,view.zoom*1.25);
        else if(action==="out")view.zoom=Math.max(.65,view.zoom/1.25);
        else {
          const deltas={left:[-24,0],right:[24,0],up:[0,-24],down:[0,24]};
          const [dx,dy]=deltas[action];view.x+=dx;view.y+=dy;
        }
        render();
      });
    }
    host.querySelector("[data-save-image]").addEventListener("click",()=>{
      render();
      const a=document.createElement("a");
      a.href=canvas.toDataURL("image/png");
      a.download="vyasa-area-"+host.dataset.areaLab+".png";
      a.click();
    });
    if(canvas.hasAttribute("data-draggable")){
      const point=e=>{const rect=canvas.getBoundingClientRect();return [e.clientX-rect.left,e.clientY-rect.top];};
      const move=e=>{
        if(!drag)return;
        const [x,h]=drag.unproject(...point(e));
        fields.x.value=String(Math.round(x));fields.h.value=String(Math.round(h));
        render();record();
      };
      canvas.addEventListener("pointerdown",e=>{
        if(!projection || !e.isPrimary)return;
        const [u,w]=projection.project([Number(fields.x.value),Number(fields.h.value)]);
        const [x,y]=point(e);
        if(Math.hypot(x-u,y-w)>30)return;
        drag=projection;canvas.setPointerCapture(e.pointerId);move(e);
      });
      canvas.addEventListener("pointermove",move);
      canvas.addEventListener("lostpointercapture",()=>{drag=null;});
    }
    syncButtons();render(true);
    const resize=new ResizeObserver(()=>{if(initialized)render();});
    resize.observe(canvas);
    const visible=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){
        initialized=true;render();visible.disconnect();
      }
    },{rootMargin:"200px"});
    visible.observe(canvas);
  }
})();
