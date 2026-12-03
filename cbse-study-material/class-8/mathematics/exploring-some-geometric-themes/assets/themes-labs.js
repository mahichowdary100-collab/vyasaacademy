(() => {
  "use strict";
  const G=window.VyasaThemes, R=Math.sqrt(3), T=Math.PI/180;
  const colours=["#6bbcaf","#94bcdf","#f0c878","#b4a1d7","#da9a83","#86a6bb"];
  const number=x=>String(Number(x.toFixed(4)));
  const frac=(a,b)=>{
    const gcd=(x,y)=>y?gcd(y,x%y):Math.abs(x);
    const d=gcd(a,b);return b/d===1?String(a/d):a/d+"/"+b/d;
  };
  const line=(p,color="#275272",width=2,fill=null)=>({p,color,width,fill});
  const poly=(p,fill)=>line(p,"#1e4962",1.5,fill);
  const sq=(x,y,a,b=a)=>[[x,y],[x+a,y],[x+a,y+b],[x,y+b]];
  const mid=(a,b)=>a.map((x,i)=>(x+b[i])/2);
  const add=(a,b)=>a.map((x,i)=>x+b[i]), scale=(a,k)=>a.map(x=>x*k);
  const circle=(cx,cy,r,n=48)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(2*Math.PI*i/n),cy+r*Math.sin(2*Math.PI*i/n)]);
  const rect3=(a,b,c)=>{
    const v=[[0,0,0],[a,0,0],[a,b,0],[0,b,0],[0,0,c],[a,0,c],[a,b,c],[0,b,c]];
    return [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].map(face=>face.map(i=>v[i]));
  };
  function radial(n,height,top=1){
    const base=Array.from({length:n},(_,i)=>[2*Math.cos(2*Math.PI*i/n),2*Math.sin(2*Math.PI*i/n),0]);
    const roof=base.map(([x,y])=>[x*top,y*top,height]);
    const faces=[base];
    if(top)faces.push(roof);
    base.forEach((p,i)=>{
      const j=(i+1)%n;
      faces.push(top?[p,base[j],roof[j],roof[i]]:[p,base[j],roof[i]]);
    });
    return faces;
  }
  function octa(){
    const ring=[[1,1,0],[-1,1,0],[-1,-1,0],[1,-1,0]];
    return ring.flatMap((p,i)=>[1,-1].map(k=>[p,ring[(i+1)%4],[0,0,k*R]]));
  }
  const museum={
    cube:[()=>rect3(3,3,3),"6 faces, 12 edges, 8 vertices"],
    cuboid:[()=>rect3(4,2,3),"6 rectangular faces, 12 edges, 8 vertices"],
    tetra:[()=>radial(3,3,0),"4 triangular faces, 6 edges, 4 vertices"],
    prism:[()=>radial(3,3),"5 faces, 9 edges, 6 vertices"],
    pyramid:[()=>radial(4,3,0),"5 faces, 8 edges, 5 vertices"],
    octa:[octa,"8 triangular faces, 12 edges, 6 vertices"],
    cylinder:[()=>radial(48,3),"2 circular faces and 1 curved surface"],
    cone:[()=>radial(48,3,0),"1 circular base, 1 curved surface and an apex"]
  };
  function rotate([x,y,z],yaw,pitch){
    const a=yaw*T,b=pitch*T;
    const u=x*Math.cos(a)-y*Math.sin(a),v=x*Math.sin(a)+y*Math.cos(a);
    return [u,-z*Math.cos(b)-v*Math.sin(b),v*Math.cos(b)-z*Math.sin(b)];
  }
  function shading(hex,factor){
    const parts=hex.slice(1).match(/../g).map(c=>Math.round(Math.min(255,parseInt(c,16)*factor)).toString(16).padStart(2,"0"));
    return "#"+parts.join("");
  }
  function render3(mesh,yaw,pitch,useIso=false){
    return mesh.map((face,i)=>{
      const ps=face.map(p=>useIso?[...G.iso(p),p[0]+p[1]+p[2]]:rotate(p,yaw,pitch));
      const depth=ps.reduce((s,p)=>s+p[2]/ps.length,0);
      const [a,b,c]=ps;const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      return {depth,item:poly(ps.map(p=>p.slice(0,2)),shading(colours[i%colours.length],cross>0?.9:1.08))};
    }).sort((a,b)=>a.depth-b.depth).map(o=>o.item);
  }
  function draw(ctx,items,limits){
    if(!ctx||!items.length)return null;
    const coords=items.flatMap(s=>s.p);
    const [x,y,X,Y]=limits??[Math.min(...coords.map(p=>p[0])),Math.min(...coords.map(p=>p[1])),Math.max(...coords.map(p=>p[0])),Math.max(...coords.map(p=>p[1]))];
    const zoom=Math.min(700/(X-x||1),350/(Y-y||1));
    const to=([a,b])=>[420+(a-(x+X)/2)*zoom,220+(b-(y+Y)/2)*zoom];
    for(const obj of items){
      ctx.beginPath();obj.p.forEach((p,i)=>{const v=to(p);if(i)ctx.lineTo(...v);else ctx.moveTo(...v);});
      if(obj.fill){ctx.closePath();ctx.fillStyle=obj.fill;ctx.fill();}
      ctx.strokeStyle=obj.color;ctx.lineWidth=obj.width;ctx.setLineDash(obj.dash??[]);ctx.stroke();ctx.setLineDash([]);
      if(obj.p.length===1){const [a,b]=to(obj.p[0]);ctx.beginPath();ctx.arc(a,b,obj.width,0,2*Math.PI);ctx.fillStyle=obj.color;ctx.fill();}
    }
    return to;
  }
  function carpet(n,x=0,y=0,w=1,result=[]){
    if(n===0){result.push(poly(sq(x,y,w),colours[0]));return result;}
    for(let j=0;j<3;j++)for(let i=0;i<3;i++)if(i!==1||j!==1)carpet(n-1,x+i*w/3,y+j*w/3,w/3,result);
    return result;
  }
  function gasket(n,p=[[0,1],[1,1],[.5,1-R/2]],result=[]){
    if(n===0){result.push(poly(p,colours[1]));return result;}
    const [a,b,c]=p,m=mid(a,b),o=mid(b,c),q=mid(c,a);
    gasket(n-1,[a,m,q],result);gasket(n-1,[m,b,o],result);gasket(n-1,[q,o,c],result);return result;
  }
  function koch(n,closed=true){
    let p=closed?[[0,0],[1,0],[.5,R/2]]:[[0,0],[1,0]];
    for(let i=0;i<n;i++){
      const next=[];
      for(let j=0;j<p.length-(closed?0:1);j++){
        const a=p[j],b=p[(j+1)%p.length],dx=(b[0]-a[0])/3,dy=(b[1]-a[1])/3;
        next.push(a,[a[0]+dx,a[1]+dy],[a[0]+1.5*dx+dy*R/2,a[1]+1.5*dy-dx*R/2],[b[0]-dx,b[1]-dy]);
      }
      if(!closed)next.push(p.at(-1));p=next;
    }
    return closed?[poly(p,colours[2])]:[line(p,colours[0],4)];
  }
  function plant(n,mode){
    const items=[];
    function branch(a,len,angle,depth){
      const b=[a[0]+len*Math.cos(angle),a[1]+len*Math.sin(angle)];
      items.push(line([a,b],mode==="fern"?"#316d4a":"#67805a",depth+1));
      if(!depth)return;
      if(mode==="fern"){
        for(const position of [.23,.49,.73])for(const sign of [-1,1]){
          const stem=[a[0]+(b[0]-a[0])*position,a[1]+(b[1]-a[1])*position];
          branch(stem,len*(.53*(1-position)),angle+sign*.87,depth-1);
        }
      }else{branch(b,len*.7,angle-.55,depth-1);branch(b,len*.7,angle+.55,depth-1);}
    }
    branch([0,1],1,-Math.PI/2,Math.min(n,mode==="fern"?3:5));return items;
  }
  const netSet=G.cubeNets();
  const simpleShapes={steps:[[0,0,0],[1,0,0],[0,1,0],[0,1,1],[0,1,2]],
    arch:[[0,0,0],[2,0,0],[0,0,1],[1,0,1],[2,0,1]],corner:[[0,0,0],[1,0,0],[0,1,0],[0,0,1]]};
  function voxelMesh(blocks){
    const offsets=[[0,0,-1],[0,0,1],[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]];
    const ids=new Set(blocks.map(o=>o.join(",")));
    return blocks.flatMap(o=>rect3(1,1,1).map((face,i)=>({face:face.map(p=>add(o,p)),n:add(o,offsets[i])})).filter(x=>!ids.has(x.n.join(","))).map(x=>x.face));
  }
  function netModel(mode,a,b,c){
    const h=R*a/2;
    if(mode==="cuboid"){
      const panels=[];let x=0;
      for(const w of [a,b,a,b]){panels.push(poly(sq(x,0,w,c),colours[1]));x+=w;}
      panels.push(poly(sq(0,-b,a,b),colours[0]),poly(sq(0,c,a,b),colours[0]));
      return [panels,"Two copies of "+a+" × "+b+", "+a+" × "+c+" and "+b+" × "+c+"."];
    }
    if(mode==="cylinder"){
      const w=2*Math.PI*a;
      return [[poly(sq(0,0,w,c),colours[1]),poly(circle(w/2,-a,a),colours[0]),poly(circle(w/2,c+a,a),colours[0])],"Rectangle "+c+" by "+(2*a)+"π, plus two circles of radius "+a+"."];
    }
    if(mode==="cone"){
      const l=Math.hypot(a,c),alpha=2*Math.PI*a/l;
      const arc=Array.from({length:65},(_,i)=>[l*Math.cos(i/64*alpha),l*Math.sin(i/64*alpha)]);
      const b=arc[Math.floor(arc.length/2)],p=scale(b,(l+a)/l);
      return [[poly([[0,0],...arc],colours[1]),poly(circle(...p,a),colours[0])],"Sector radius √"+(a*a+c*c)+" and arc length "+(2*a)+"π, plus one base circle."];
    }
    if(mode==="pyramid"){
      return [[poly(sq(0,0,a),colours[1]),poly([[0,0],[a,0],[a/2,-c]],colours[2]),poly([[a,0],[a,a],[a+c,a/2]],colours[2]),poly([[a,a],[0,a],[a/2,a+c]],colours[2]),poly([[0,a],[0,0],[-c,a/2]],colours[2])],"One square base and four congruent triangles. The shared base lengths are "+a+"."];
    }
    if(mode==="prism"){
      return [[0,1,2].map(i=>poly(sq(i*a,0,a,c),colours[1])).concat([poly([[0,0],[a,0],[a/2,-h]],colours[2]),poly([[0,c],[a,c],[a/2,c+h]],colours[2])]),"Three rectangles "+a+" × "+c+" and two equilateral triangles of side "+a+"."];
    }
    if(mode==="tetra"){
      return [[poly([[0,0],[a,0],[a/2,h]],colours[1]),poly([[0,0],[a,0],[a/2,-h]],colours[0]),poly([[0,0],[a/2,h],[-a/2,h]],colours[2]),poly([[a,0],[a/2,h],[a*1.5,h]],colours[3])],"Four congruent equilateral triangles. Fold each of the outside triangles around a different edge of the central one."];
    }
    const panels=[];
    for(let i=0;i<3;i++){
      panels.push(poly([[a*i,h], [a*(i+1),h],[a*(i+.5),0]],colours[1]));
      panels.push(poly([[a*(i+.5),0],[a*(i+1.5),0],[a*(i+1),h]],colours[2]));
    }
    panels.push(poly([[a*1.5,0],[a*2.5,0],[a*2,-h]],colours[3]),poly([[a,h],[a*2,h],[a*1.5,2*h]],colours[3]));
    return [panels,"Eight equilateral triangles of side "+a+". Two square pyramids meet at their bases."];
  }
  for(const lab of document.querySelectorAll("[data-lab]")){
    const key=lab.dataset.lab, fields=Object.fromEntries([...lab.querySelectorAll("[data-input]")].map(e=>[e.dataset.input,e]));
    const src=Object.fromEntries(Object.entries(fields).map(([k,e])=>[k,e.value]));
    const val=k=>fields[k]?.value??"0", n=k=>Number(val(k)), set=(k,v)=>{fields[k].value=String(v);};
    const canvas=lab.querySelector("canvas"), ctx=canvas.getContext("2d"), output=lab.querySelector("[data-output]"), extra=lab.querySelector("[data-extra]");
    const storage="vyasa:class8:themes:lab:"+key;
    const state={blocks:[],points:[],strokes:[],past:[],future:[],target:false,frame:0,position:null};
    function tell(text){if(text!==output.textContent)output.textContent=text;}
    function remember(){
      try{localStorage.setItem(storage,JSON.stringify({fields:Object.fromEntries(Object.entries(fields).filter(([k])=>k!=="answer").map(([k,e])=>[k,e.value])),blocks:state.blocks}));}catch{}
    }
    try{
      const saved=JSON.parse(localStorage.getItem(storage));
      Object.entries(saved?.fields??{}).forEach(([k,v])=>{if(fields[k]&&typeof v==="string"&&v.length<57)set(k,v);});
      if(Array.isArray(saved?.blocks)&&saved.blocks.length<=216)state.blocks=saved.blocks.filter(p=>Array.isArray(p)&&p.length===3&&p.every(n=>Number.isInteger(n)&&n>=0&&n<=5));
    }catch{}
    function viewBlocks(blocks){
      const all=G.views(blocks);const group=document.createElement("div");group.className="gt-extra";
      for(const [view,cells] of Object.entries(all)){
        const item=document.createElement("section"), title=document.createElement("h3"), pre=document.createElement("pre");
        title.textContent=view[0].toUpperCase()+view.slice(1)+" view";
        const width=Math.max(0,...cells.map(p=>p[0]))+1,height=Math.max(0,...cells.map(p=>p[1]))+1;
        const rows=Array.from({length:height},(_,row)=>Array.from({length:width},(_,col)=>cells.some(([a,b])=>a===col&&b===(view==="top"?row:height-1-row))?"■":"·").join(" "));
        pre.textContent=rows.join("\n");
        pre.setAttribute("aria-label",view+" occupied cells: "+cells.map(p=>"("+p.join(",")+")").join(" "));
        item.append(title,pre);group.append(item);
      }
      extra.append(group);
      return all;
    }
    function viewport(items,limits){
      state.position=draw(ctx,items,limits);
    }
    function drawAll(){
      ctx?.setTransform(canvas.width/840,0,0,canvas.height/440,0,0);
      ctx?.clearRect(0,0,840,440);extra.replaceChildren();
      for(const o of lab.querySelectorAll("[data-val]"))o.textContent=val(o.dataset.val);
      const mode=val("mode"),step=n("n"),a=n("a"),b=n("b"),c=n("c"),yaw=n("yaw"),pitch=n("pitch");
      try{
        if(key==="nature"){
          viewport(mode==="shore"?koch(step,false):plant(step,mode));
          tell("Stage "+step+". The model repeats a smaller version of the branching or boundary rule. Natural patterns are approximate and have a finite visible range.");
        }else if(["carpet","gasket","koch"].includes(key)){
          const s=n("s");if(!(s>0&&Number.isFinite(s)))throw Error("Enter a positive starting side length.");
          const model=G.recur(key,step);
          viewport({carpet,gasket,koch}[key](step));
          const area=frac(...model.area);
          tell("Step "+step+" · "+model.pieces+(key==="koch"?" edges":" pieces")+" · each side "+number(s*model.sideFactor[0]/model.sideFactor[1])+" units. Area: "+area+" times the starting area. "+
            (key==="koch"?"Perimeter "+number(s*model.perimeter[0]/model.perimeter[1])+" units.":"Total holes "+model.holes+" (new "+model.newHoles+")."));
        }else if(key==="art"){
          const shapes=[];
          for(let i=0;i<=step;i++){
            const k=n("scale")**i;
            if(mode==="diamond")shapes.push(poly([[0,-k],[k,0],[0,k],[-k,0]],colours[i%6]));
            else{
              const tower=(x,y)=>[[-k,y],[k,y],[k*.65,y-k*.5],[k*.45,y-k*.85],[0,y-k],[-k*.45,y-k*.85],[-k*.65,y-k*.5]].map(([u,v])=>[u+x,v]);
              for(const x of (i?[-1.3*k,1.3*k]:[0]))shapes.push(poly(tower(x,.08*i),colours[i%6]));
            }
          }
          viewport(shapes);tell("Levels "+(step+1)+". Linear scale factor "+val("scale")+" per level. This original motif illustrates repeated scale.");
        }else if(key==="museum"){
          const [get,label]=museum[mode];viewport(render3(get(),yaw,pitch));tell(label+". Rotate to compare the face-on profile with the oblique profile.");
        }else if(key==="builder"){
          viewport(render3(radial(step,c,mode==="prism"?1:0),yaw,pitch));
          const m=G.solidCounts(step,mode);tell("Base sides "+step+". Faces "+m.faces+", edges "+m.edges+", vertices "+m.vertices+". F − E + V = "+(m.faces-m.edges+m.vertices)+".");
        }else if(key==="cube-net"){
          const cells=mode==="test"?[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0]]:mode==="custom"?val("cells").split(";").map(s=>s.split(",").map(Number)):netSet[Number(mode)];
          if(cells.length!==6||cells.some(p=>p.length!==2||p.some(x=>!Number.isInteger(x)||Math.abs(x)>9)))throw Error("Enter six integer x,y pairs separated by semicolons, from −9 to 9.");
          const progress=n("p")/100,frames=G.fold(cells,progress),ok=G.validateNet(cells);
          const mesh=frames.map(({center,u,v})=>[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>add(center,add(scale(u,a),scale(v,b)))));
          viewport(progress===0?cells.map(([x,y],i)=>poly(sq(x,y,1),colours[i%6])):render3(mesh,33,-31));
          tell((ok?"Valid cube net.":"Invalid: check connectivity and distinct face directions.")+" Fold "+Math.round(progress*100)+"%. The eleven layouts group rotations and reflections together.");
        }else if(key==="solid-net"){
          const [items,label]=netModel(mode,a,b,c);viewport(items);tell(label);

        }else if(key==="surface"){
          lab.querySelector("[data-custom-path]").hidden=mode!=="custom";
          const endpoints=mode==="custom"?[
            {face:n("from"),u:n("su")/100,v:n("sv")/100},
            {face:n("to"),u:n("eu")/100,v:n("ev")/100}
          ]:mode==="centres"?[{face:0,u:.5,v:.5},{face:5,u:.5,v:.5}]:
            [{face:0,u:0,v:0},{face:1,u:1,v:1}];
          const config=JSON.stringify([a,b,c,endpoints]);
          if(state.routeConfig!==config){
            state.routes=G.cuboidRoutes([a,b,c],...endpoints);
            state.routeConfig=config;
            const previous=Math.max(0,n("route"));
            const labels=state.routes.map((route,i)=>{
              const prefix=i===0?"Shortest: ":"";
              return new Option(prefix+route.faces.map(f=>G.faceLabels[f]).join(" → ")+" ("+number(Math.sqrt(route.squared))+")",String(i));
            });
            fields.route.replaceChildren(...labels);
            set("route",Math.min(previous,Math.max(0,state.routes.length-1)));
          }
          const best=state.routes[0],route=state.routes[n("route")];
          if(!route){tell("No connected unfolding for the current positions.");return;}
          const model=render3(rect3(a,b,c),yaw,pitch);
          const modelPoints=model.flatMap(item=>item.p);
          const left=Math.max(...modelPoints.map(p=>p[0]));
          const netLeft=Math.min(...route.panels.flat().map(p=>p[0]));
          const offset=left-netLeft+Math.max(a,b,c)*.36;
          const shift=([x,y])=>[x+offset,y];
          const start=shift(route.from), finish=shift(route.to), t=n("progress")/100;
          const position=[start[0]+(finish[0]-start[0])*t,start[1]+(finish[1]-start[1])*t];
          const boxMarkers=[route.pointA,route.pointB].map((point,i)=>line([rotate(point,yaw,pitch).slice(0,2)],i?"#195675":"#9e441e",5));
          viewport([
            ...model,...boxMarkers,
            ...route.panels.map((panel,i)=>poly(panel.map(shift),colours[i%colours.length])),
            {...line([start,finish],"#5a6571",2.5),dash:[5,4]},
            line([start,position],"#a14224",4),
            ...route.crossings.map(point=>line([shift(point)],"#a14224",3)),
            line([start],"#9e441e",6),line([finish],"#195675",6),line([position],"#a14224",7)
          ]);
          tell("Start ("+route.pointA.map(number).join(", ")+"), finish ("+route.pointB.map(number).join(", ")+"). "+
            "Selected route: "+route.faces.map(f=>G.faceLabels[f]).join(" → ")+". Unfolded displacement "+
            number(Math.abs(route.dx))+" by "+number(Math.abs(route.dy))+". Length √"+number(route.squared)+" ≈ "+
            number(Math.sqrt(route.squared))+" units. Shortest length "+number(Math.sqrt(best.squared))+
            " units across "+state.routes.length+" valid face sequence(s). A cuboid marker can be hidden by a face.");
        }else if(key==="projection"){
          const origin=[n("x"),n("y"),n("z")], clamp=mode==="point"?[[0,0,0]]:mode==="line"?[[0,0,0],[2,1,3]]:mode==="plane"?[[0,0,0],[2,0,0],[2,2,1],[0,2,1]]:rect3(2,2,2).flat();
          const angle=yaw*T;
          const ps=clamp.map(([x,y,z])=>add(origin,[x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle),z]));
          const axis={top:2,front:1,side:0}[val("plane")], projection=ps.map(p=>p.map((x,i)=>i===axis?0:x));
          const view=p=>rotate(p,36,pitch).slice(0,2);
          const pointDots=ps.flatMap((p,i)=>[{...line([view(p),view(projection[i])],"#627c8c",1.5),dash:[5,4]},line([view(p)],"#ab572c",4),line([view(projection[i])],"#136b79",4)]);
          const axisLines=Array.from({length:3},(_,i)=>line([view([0,0,0]),view([0,0,0].map((z,a)=>a===i?6:0))],colours[i],3));
          let items=[...axisLines,...pointDots];
          if(mode==="line")items.push(line(ps.map(view),"#874220",4),line(projection.map(view),"#0b6c70",4));
          if(mode==="plane")items=[poly(projection.map(view),"#acd9d8"),poly(ps.map(view),"#edc789"),...items];
          if(mode==="solid")items=[...render3(Array.from({length:6},(_,i)=>ps.slice(4*i,4*i+4)),36,pitch),...items];
          viewport(items);tell("The "+val("plane")+" projection keeps "+G.project([1,2,3],val("plane")).map(i=>"xyz"[i-1]).join(" and ")+". First point projects to ("+G.project(ps[0],val("plane")).map(number).join(", ")+").");
        }else if(key==="views"||key==="blocks"){
          const blocks=key==="views"?simpleShapes[mode]:state.blocks;
          if(blocks.length)viewport(render3(voxelMesh(blocks),yaw,pitch));
          if(key==="blocks"&&state.target){
            const desc=document.createElement("p");desc.textContent="Target views for the stepped stack.";extra.append(desc);
            const target=viewBlocks(simpleShapes.steps);
            const current=JSON.stringify(G.views(blocks));
            tell(current===JSON.stringify(target)?"Your structure matches the three target silhouettes.":"Place cubes to match all three target views. Current model: "+blocks.length+" cubes.");
          }else{
            if(key==="blocks"||val("show")==="yes")viewBlocks(blocks);
            tell(blocks.length+" unit cube(s). A fixed view marks each occupied line of sight once.");
          }
        }else if(key==="isometric"){
          const N=n("size"), items=[];
          for(let x=0;x<=N;x++)for(let y=0;y<=N;y++){
            const p=G.iso([x,y,0]);items.push(line([p],"#7097a7",1.35));
            if(val("grid")==="triangles"){
              if(x<N)items.push(line([p,G.iso([x+1,y,0])],"#bfd5dd",1));
              if(y<N)items.push(line([p,G.iso([x,y+1,0])],"#bfd5dd",1));
              if(x<N&&y<N)items.push(line([p,G.iso([x+1,y+1,0])],"#bfd5dd",1));
            }
          }
          for(const group of state.strokes)items.push(...(group.type==="line"?[line(group.points.map(G.iso),"#ad5130",4)]:render3(group.mesh,0,0,true)));
          if(state.points.length)items.push(line([G.iso(state.points[0])],"#ab5427",5));
          viewport(items,[-N*.9,-N*.75,N*.9,N+1]);tell(state.strokes.length+" drawing item(s). Choose a second point to finish a line. All three isometric unit directions have equal measure.");
        }else if(key==="illusion"){
          const x=n("x"),impossible=val("path")==="impossible";
          const moves=impossible?[[x,0,0],[0,x,0],[0,0,x]]:[[x,0,0],[0,x,0],[-x,0,0],[0,-x,0]];
          const points=[[0,0,0]];moves.forEach(d=>points.push(add(points.at(-1),d)));
          const flat=points.map(G.iso);
          viewport([line(flat,"#315a94",10),...flat.map(p=>line([p],"#b56c40",4))]);
          const net=points.at(-1);
          tell(mode==="challenge"?"Predict whether the loop closes in space.":"Final displacement ("+net.join(", ")+"). "+(G.close(moves)?"Returns to its first position.":"Looks closed in this view but the endpoints are separated in space."));
        }
      }catch(e){tell(e.message);}
    }
    function undoBank(){
      state.past.push({blocks:[...state.blocks],strokes:[...state.strokes],points:[...state.points]});
      state.future=[];
    }
    function point(){
      return [n("x"),n("y"),n("z")];
    }
    function plot(p){
      undoBank();
      const tool=val("tool");
      if(tool==="eraser"){state.strokes.pop();state.points=[];}
      else if(tool==="line"){
        if(state.points.length){state.strokes.push({type:"line",points:[state.points[0],p]});state.points=[];}
        else state.points=[p];
      }else{
        const dims=tool==="cube"?[1,1,1]:[n("width"),n("depth"),n("height")];
        state.strokes.push({type:"solid",mesh:rect3(...dims).map(face=>face.map(x=>add(p,x)))});
      }
      drawAll();
    }
    let drag=null;
    if(fields.yaw){
      canvas.dataset.orbit="";
      canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,yaw:n("yaw"),pitch:n("pitch")};canvas.setPointerCapture(e.pointerId);});
      canvas.addEventListener("pointermove",e=>{
        if(!drag)return;
        set("yaw",Math.max(-180,Math.min(180,Math.round(drag.yaw+(e.clientX-drag.x)*.7))));
        set("pitch",Math.max(-75,Math.min(75,Math.round(drag.pitch+(e.clientY-drag.y)*.7))));drawAll();
      });
      for(const event of ["pointerup","pointercancel"])canvas.addEventListener(event,()=>{drag=null;remember();});
    }
    if(key==="isometric")canvas.addEventListener("pointerup",e=>{
      if(!state.position)return;
      const b=canvas.getBoundingClientRect(), target=[(e.clientX-b.left)*840/b.width,(e.clientY-b.top)*440/b.height], N=n("size");
      let best=null,distance=Infinity;
      for(let x=0;x<=N;x++)for(let y=0;y<=N;y++){
        const p=[x,y,n("z")], v=state.position(G.iso(p)), d=Math.hypot(v[0]-target[0],v[1]-target[1]);
        if(d<distance){distance=d;best=p;}
      }
      if(best&&distance<24)plot(best);
    });
    for(const [k,node] of Object.entries(fields))node.addEventListener("input",()=>{
      cancelAnimationFrame(state.frame);
      if(k!=="answer"){drawAll();remember();}
    });
    for(const b of lab.querySelectorAll("[data-act]"))b.addEventListener("click",()=>{
      const action=b.dataset.act;
      if(action==="reset"){cancelAnimationFrame(state.frame);Object.entries(src).forEach(([k,v])=>set(k,v));state.blocks=[];state.points=[];state.strokes=[];state.past=[];state.future=[];state.target=false;}
      if(action==="textbook"){
        for(const [k,v] of Object.entries({mode:"custom",a:30,b:12,c:12,from:0,to:1,su:50,sv:100/12,eu:50,ev:1100/12,route:0,progress:100}))set(k,v);
      }
      if(action==="next"){
        if(fields.n)set("n",(n("n")+1)%(Number(fields.n.max)+1));
        else{set("path",val("path")==="impossible"?"closed":"impossible");set("answer","");}
      }
      if(action==="check"){
        const answer=val("answer").trim().toLowerCase(),closed=val("path")==="closed";
        tell((closed?answer==="yes":answer==="no")?"Correct. Spatial coordinates must all return to the start.":"Check the net change in x, y and z before deciding.");return;
      }
      if(action==="fold"){
        cancelAnimationFrame(state.frame);
        if(matchMedia("(prefers-reduced-motion: reduce)").matches){set("p",100);drawAll();return;}
        const start=performance.now();
        const tick=now=>{
          const t=Math.min(1,(now-start)/1400);set("p",Math.round(100*t));drawAll();
          if(t<1)state.frame=requestAnimationFrame(tick);
        };
        state.frame=requestAnimationFrame(tick);return;
      }
      if(action==="add"||action==="remove"){
        const p=point(), code=p.join(",");
        undoBank();state.blocks=state.blocks.filter(x=>x.join(",")!==code);
        if(action==="add")state.blocks.push(p);
      }
      if(action==="target")state.target=!state.target;
      if(action==="draw"){plot(point());return;}
      if(action==="undo"||action==="redo"){
        const [a,b]=action==="undo"?[state.past,state.future]:[state.future,state.past];
        if(a.length){b.push({blocks:state.blocks,strokes:state.strokes,points:state.points});Object.assign(state,a.pop());}
      }
      drawAll();remember();
    });
    if(typeof ResizeObserver==="function")new ResizeObserver(()=>{
      const w=Math.min(1680,Math.round(canvas.getBoundingClientRect().width*Math.min(2,devicePixelRatio||1)));
      if(w&&w!==canvas.width){canvas.width=w;canvas.height=Math.round(w*440/840);drawAll();}
    }).observe(canvas);
    drawAll();
  }
})();
