(() => {
 "use strict";
 const box=document.querySelector("[data-microscope-model]");
 if(!box)return;
 const lab=box.closest("[data-micro-lab]");
 const viewport=box.querySelector(".micro-viewport"),rotate=box.querySelector("[data-micro-rotation]");
 const status=box.querySelector("[data-microscope-position]");
 const control=name=>lab.querySelector("[data-micro-control="+name+"]");
 let world,pressed;
 function init3D(){
  const T=window.THREE;
  if(!T)return null;
  let renderer;
  try{renderer=new T.WebGLRenderer({antialias:true});}catch{return null;}
  const scene=new T.Scene();scene.background=new T.Color(0xeaf5f3);
  const camera=new T.PerspectiveCamera(40,1,.1,100);camera.position.set(2.7,2.5,10.5);camera.lookAt(0,.25,0);
  scene.add(new T.AmbientLight(0xffffff,1.2));
  const light=new T.DirectionalLight(0xffffff,1.05);light.position.set(4,6,8);scene.add(light);
  const root=new T.Group();scene.add(root);
  const metal=0x345460,lightMetal=0xadbfc5,dark=0x172a35,blue=0x3e7a89;
  function mesh(shape,colour,position,parent=root){
   const m=new T.Mesh(shape,new T.MeshPhongMaterial({color:colour,shininess:45}));
   m.position.set(...position);parent.add(m);return m;
  }
  const cube=(w,h,d,c,p,parent)=>mesh(new T.BoxGeometry(w,h,d),c,p,parent);
  const tube=(a,b,h,c,p,parent)=>mesh(new T.CylinderGeometry(a,b,h,24),c,p,parent);
  cube(3.15,.3,2.50,metal,[0,-1.70,0]);
  cube(.42,2.98,.48,metal,[.95,-.08,-.41]);
  cube(1.58,.42,.70,lightMetal,[.23,1.35,-.12]);
  tube(.39,.39,.42,dark,[-.39,1.39,.01]);
  const eyepiece=tube(.19,.26,.76,lightMetal,[-.58,1.94,.24]);eyepiece.rotation.x=-.5;
  const top=tube(.24,.26,.16,dark,[-.58,2.28,.42]);top.rotation.x=-.5;
  const turret=new T.Group();turret.position.set(-.38,.98,.05);root.add(turret);
  tube(.49,.57,.22,dark,[0,0,0],turret);
  [blue,0xa06a35,0x317d69].forEach((c,i)=>{
   const theta=i*Math.PI*2/3,x=.38*Math.sin(theta),z=.38*Math.cos(theta);
   tube(.119,.16,.37+i*.06,lightMetal,[x,-.29,z],turret);
   tube(.132,.133,.073,c,[x,-.46-i*.03,z],turret);
  });
  const stage=new T.Group();stage.position.set(-.36,-.19,.07);root.add(stage);
  cube(2.19,.17,1.59,dark,[0,0,0],stage);
  cube(1.09,.035,.51,0x78bac6,[0,.105,0],stage);
  cube(.26,.08,.08,lightMetal,[.60,.14,0],stage);cube(.26,.08,.08,lightMetal,[-.61,.14,0],stage);
  const lamp=tube(.30,.39,.24,0x416b77,[-.35,-1.37,.07]);
  const glass=tube(.25,.25,.025,0xf6c884,[-.35,-1.24,.07]);
  const knob=tube(.32,.32,.13,blue,[1.17,-.21,-.35]);knob.rotation.z=Math.PI/2;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));viewport.append(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden","true");
  return function draw(angle,obj,coarse,lightValue,x,y){
   const w=Math.max(280,viewport.clientWidth), h=Math.max(190,viewport.clientHeight);
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
   root.rotation.y=angle;
   turret.rotation.y=-[4,10,40].indexOf(obj)*2*Math.PI/3;
   stage.position.y=-.21+(coarse-50)*.004;
   stage.position.x=-.36+x*.0025;stage.position.z=.07+y*.001;
   glass.material.emissive.setHex(0xe9a24b);glass.material.emissiveIntensity=lightValue/145;
   renderer.render(scene,camera);
  };
 }
 function fallback(){
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  canvas.setAttribute("aria-hidden","true");viewport.append(canvas);
  return (angle,objective,coarse,lightValue,x)=>{
   if(!ctx)return;
   const w=Math.max(280,viewport.clientWidth),h=Math.max(180,viewport.clientHeight);
   canvas.width=w;canvas.height=h;
   ctx.fillStyle="#e8f4f2";ctx.fillRect(0,0,w,h);
   ctx.save();ctx.translate(w/2+20*Math.sin(angle),h/2);
   const size=h/220;ctx.scale(size,size);
   const rect=(colour,x,y,w,h)=>{ctx.fillStyle=colour;ctx.fillRect(x,y,w,h);};
   rect("#365766",-72,75,144,14);rect("#365766",45,-71,17,150);
   rect("#a4bbbf",-40,-76,99,20);
   ctx.save();ctx.translate(-30,-75);ctx.rotate(-.45);rect("#46646d",-10,-31,20,31);ctx.restore();
   rect("#182f3b",-48,-48,48,12);
   rect("#517e8a",-36,-38,18,objective===40?30:objective===10?24:18);
   rect("#263b46",-60+x*.13,17-(coarse-50)*.11,105,12);
   rect("#87c2cd",-34+x*.13,14-(coarse-50)*.11,55,4);
   rect(lightValue>60?"#ecc775":"#927951",-34,58,26,12);ctx.restore();
  };
 }
 function draw(){
  const obj=Number(control("objective").value),coarse=Number(control("coarse").value),light=Number(control("light").value);
  const x=Number(control("x").value),y=Number(control("y").value);
  status.textContent=obj+"× objective · stage "+x+", "+y+" · "+(world?"adjustable microscope model":"model loads when visible");
  world?.(Number(rotate.value)*Math.PI/180,obj,coarse,light,x,y);
 }
 const observer=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return;
  world=init3D();
  viewport.dataset.renderer=world?"webgl":"canvas";
  world=world||fallback();draw();observer.disconnect();
 },{rootMargin:"100px"});
 observer.observe(viewport);
 new ResizeObserver(draw).observe(viewport);
 lab.addEventListener("input",draw); lab.addEventListener("micro-optics",draw);
 viewport.addEventListener("pointerdown",e=>{
  if(e.isPrimary){pressed=e.clientX;viewport.setPointerCapture(e.pointerId);}
 });
 viewport.addEventListener("pointermove",e=>{
  if(pressed===undefined)return;
  rotate.value=Math.max(-180,Math.min(180,Number(rotate.value)+(e.clientX-pressed)));
  pressed=e.clientX;draw();
 });
 viewport.addEventListener("lostpointercapture",()=>{pressed=undefined;});
 viewport.addEventListener("keydown",e=>{
  if(!["ArrowLeft","ArrowRight"].includes(e.key))return;
  e.preventDefault();rotate.value=Math.max(-180,Math.min(180,Number(rotate.value)+(e.key==="ArrowLeft"?-10:10)));draw();
 });
 draw();
})();
