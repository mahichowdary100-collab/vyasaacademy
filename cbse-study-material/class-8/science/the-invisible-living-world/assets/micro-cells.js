(() => {
 "use strict";
 const T=window.THREE,E=window.VyasaMicro;
 const rad=x=>Number(x)*Math.PI/180;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const palette=[0x345f56,0x548b83,0x88c5b3,0x735199,0x40a9bf,0x37a267];
 function sceneFor(kind,scene){
  const root=new T.Group();
  scene.add(root);
  const parts=[];
  const add=(index,geometry,color,position=[0,0,0],scale=[1,1,1],options={})=>{
   const material=new T.MeshPhongMaterial({color,shininess:38,...options});
   const mesh=new T.Mesh(geometry,material);mesh.position.set(...position);mesh.scale.set(...scale);
   root.add(mesh);(parts[index]??=[]).push(mesh);
   return mesh;
  };
  const orb=(i,c,p,s,o)=>add(i,new T.SphereGeometry(1,26,18),c,p,s,o);
  function shell(i,shape,color,opacity){
   const m=add(i,shape,color,[0,0,0],[1,1,1],{transparent:true,opacity,depthWrite:false,side:T.FrontSide});
   const edge=new T.LineSegments(new T.EdgesGeometry(shape,35),new T.LineBasicMaterial({color,transparent:true,opacity:.55}));
   m.add(edge);m.renderOrder=3;return m;
  }
  if(kind==="plant"){
   shell(0,new T.BoxGeometry(4.9,3,2),0x328c60,.13);
   shell(1,new T.BoxGeometry(4.65,2.78,1.78),0x578a94,.18);
   add(2,new T.BoxGeometry(4.3,2.5,1.58),0x6ed4ab,[0,0,0],[1,1,1],{transparent:true,opacity:.08,depthWrite:false}).renderOrder=2;
   orb(3,0x916bcc,[-1.43,.26,.18],[.49,.55,.55]);
   orb(4,0x61cce0,[.58,0,0],[1.56,.97,.68],{transparent:true,opacity:.72});
   for(const [x,y,z] of [[-1.78,-.68,.35],[-1.86,.82,.08],[.22,1.08,.39],[1.7,.76,.35],[1.74,-.71,.31],[.32,-1.09,.45],[-.65,-1.01,-.22]]){
    const c=orb(5,0x317e42,[x,y,z],[.29,.14,.22]);c.rotation.z=.28;
    orb(5,0x75bd59,[x,y+.02,z+.045],[.22,.09,.18]);
   }
  }else if(kind==="animal"){
   const m=orb(0,0x638dbd,[0,0,0],[2.15,1.44,1.02],{transparent:true,opacity:.42,depthWrite:false});m.renderOrder=3;
   orb(1,0x8bd1cd,[0,0,0],[1.95,1.23,.85],{transparent:true,opacity:.28,depthWrite:false}).renderOrder=2;
   orb(2,0x9666c5,[-.35,.05,.14],[.76,.68,.63]);
   orb(2,0x673989,[-.24,.16,.64],[.22,.20,.13]);
  }else {
   orb(0,0x358573,[0,0,0],[2.47,1.03,.89],{transparent:true,opacity:.21,depthWrite:false}).renderOrder=4;
   orb(1,0x57bdb0,[0,0,0],[2.32,.87,.75],{transparent:true,opacity:.19,depthWrite:false}).renderOrder=3;
   orb(2,0xa0dbc2,[0,0,0],[2.17,.75,.63],{transparent:true,opacity:.14,depthWrite:false}).renderOrder=2;
   const curve=new T.CatmullRomCurve3(Array.from({length:38},(_,i)=>{
    const t=i/37;return new T.Vector3(1.25*(2*t-1),.47*Math.sin(t*23),.25*Math.cos(t*31));
   }));
   add(3,new T.TubeGeometry(curve,86,.055,7,false),0x744b9d);
   for(let i=0;i<21;i++){
    const x=(i%7-3)*.52,y=.53*Math.sin(i*2.33),z=.34*Math.cos(i*1.94);
    orb(4,0x285d7a,[x,y,z],[.058,.058,.058]);
   }
  }
  return {root,parts,highlight(index){
   parts.forEach((meshes,i)=>meshes.forEach(mesh=>{
    mesh.material.emissive.setHex(i===index?0x23382e:0x000000);
    mesh.material.emissiveIntensity=i===index?.9:.25;
   }));
  }};
 }
 function fallback(host,kind){
  const canvas=document.createElement("canvas");
  canvas.setAttribute("aria-hidden","true");host.append(canvas);
  const ctx=canvas.getContext("2d");
  return {backend:"canvas",render(yaw,pitch,zoom,selected){
   if(!ctx)return;
   const w=Math.max(300,host.clientWidth),h=Math.max(170,host.clientHeight);
   canvas.width=w;canvas.height=h;
   ctx.fillStyle="#e8f4f2";ctx.fillRect(0,0,w,h);
   ctx.save();ctx.translate(w/2,h/2);ctx.rotate(rad(yaw)/3);
   const view=Math.max(.35,Math.abs(Math.cos(rad(pitch))))*.9;
   const size=Math.min(w,h)*.23*zoom/100;
   ctx.scale(size,size*view);
   const layer=(i,x,y,rx,ry,color,rect=false)=>{
    ctx.beginPath();
    if(rect)ctx.rect(x-rx,y-ry,rx*2,ry*2);else ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();ctx.lineWidth=i===selected?.08:.025;ctx.strokeStyle=i===selected?"#0e2436":"#4e7883";ctx.stroke();
   };
   if(kind==="plant"){
    layer(0,0,0,2.1,1.25,"#9fcfb5",true);layer(1,0,0,1.98,1.15,"#a9d9cd",true);layer(2,0,0,1.87,1.08,"#c3e6ce",true);
    layer(4,.5,0,1.10,.8,"#8acedc");layer(3,-1.3,0,.34,.42,"#a984ce");
    for(const [x,y] of [[-1.48,-.8],[-.52,.81],[1.45,-.79],[1.48,.73],[-1.5,.69]])layer(5,x,y,.18,.11,"#439a65");
   }else if(kind==="animal"){
    layer(0,0,0,1.74,1.09,"#9bc4d9");layer(1,0,0,1.60,.96,"#b8e0dd");layer(2,-.25,.06,.55,.54,"#a985c9");
   }else{
    layer(0,0,0,2.1,.85,"#8ac7ac");layer(1,0,0,1.96,.74,"#a3d9d0");layer(2,0,0,1.8,.65,"#c2e4d5");
    ctx.beginPath();for(let i=0;i<=40;i++){const x=-1.2+i*.06,y=.29*Math.sin(i*.57);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
    ctx.strokeStyle=selected===3?"#352047":"#8b649f";ctx.lineWidth=.08;ctx.stroke();
    for(let i=0;i<13;i++)layer(4,((i%7)-3)*.42,Math.cos(i*2.5)*.45,.04,.04,"#437992");
   }
   ctx.restore();
  }};
 }
 function mount(host,kind){
  if(!T)return fallback(host,kind);
  let renderer;
  try { renderer=new T.WebGLRenderer({alpha:false,antialias:true,preserveDrawingBuffer:false}); }
  catch { return fallback(host,kind); }
  const scene=new T.Scene();
  scene.background=new T.Color(0xe8f4f2);
  const camera=new T.PerspectiveCamera(36,1,.1,80);
  const ambient=new T.AmbientLight(0xffffff,1.3);scene.add(ambient);
  const keylight=new T.DirectionalLight(0xffffff,1.2);keylight.position.set(5,8,11);scene.add(keylight);
  const stage=sceneFor(kind,scene);
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));host.append(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden","true");
  return {backend:"webgl",render(yaw,pitch,zoom,index){
   const width=Math.max(280,host.clientWidth),height=Math.max(170,host.clientHeight);
   camera.aspect=width/height;camera.position.set(0,0,11.5*100/zoom);
   camera.updateProjectionMatrix();
   stage.root.rotation.y=rad(yaw);stage.root.rotation.x=rad(pitch);
   stage.highlight(index);renderer.setSize(width,height,false);renderer.render(scene,camera);
  }};
 }
 for(const box of document.querySelectorAll("[data-micro-cell]")){
  const kind=box.dataset.microCell,structures=E.structures[kind],host=box.querySelector(".micro-viewport");
  const select=box.querySelector("[data-structure]"),desc=box.querySelector("[data-structure-description]");
  const field=k=>box.querySelector("[data-micro-control="+k+"]");
  const summary=document.createElement("ul");
  structures.forEach(([name,text],i)=>{
   const option=document.createElement("option");option.value=i;option.textContent=name;select.append(option);
   const li=document.createElement("li");li.textContent=name+": "+text;summary.append(li);
  });
  box.querySelector("[data-cell-summary]").append(summary);
  let world,drag;
  function draw(){
   const i=Number(select.value),[name,text]=structures[i];
   desc.textContent=name+" · "+text;
   if(world)world.render(field("yaw").value,field("pitch").value,field("zoom").value,i);
  }
  const io=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.isIntersecting))return;
   world=mount(host,kind);
   host.dataset.renderer=world.backend;
   draw();io.disconnect();
  },{rootMargin:"120px"});io.observe(host);
  new ResizeObserver(draw).observe(host);
  box.addEventListener("input",draw);
  host.addEventListener("pointerdown",e=>{
   if(e.isPrimary){drag=[e.clientX,e.clientY];host.setPointerCapture(e.pointerId);}
  });
  function turn(x,y){
   field("yaw").value=clamp(Number(field("yaw").value)+x,-180,180);
   field("pitch").value=clamp(Number(field("pitch").value)+y,-70,70);
   draw();
  }
  host.addEventListener("pointermove",e=>{
   if(!drag)return;turn(Math.round((e.clientX-drag[0])*.7),Math.round((e.clientY-drag[1])*.7));drag=[e.clientX,e.clientY];
  });
  host.addEventListener("lostpointercapture",()=>{drag=null;});
  host.addEventListener("keydown",e=>{
   const pair={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
   if(pair){e.preventDefault();turn(...pair);}
  });
  box.querySelector("[data-reset-cell]").addEventListener("click",()=>{
   for(const k of ["yaw","pitch","zoom"]){field(k).value=field(k).defaultValue;}
   select.selectedIndex=0;draw();
  });draw();
 }
})();
