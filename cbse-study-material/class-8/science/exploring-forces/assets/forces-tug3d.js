(() => {
  "use strict";
  const panel=document.querySelector("[data-forces-webgl]"),three=window.THREE;
  if(!panel||!three)return;
  const status=panel.querySelector("p"),form=panel.closest("[data-forces-lab]").querySelector("form");
  const setFallback=()=>{panel.dataset.renderer="canvas";status.textContent="The Canvas rope view remains available below.";};
  function setup(){
    let renderer;
    try{renderer=new three.WebGLRenderer({antialias:true,powerPreference:"low-power"});}
    catch{setFallback();return;}
    panel.dataset.renderer="webgl";
    renderer.domElement.setAttribute("role","img");
    renderer.domElement.setAttribute("aria-label","Three-dimensional rope and pull apparatus. Read the force values in the table.");
    panel.append(renderer.domElement);
    renderer.domElement.addEventListener("webglcontextlost",()=>{renderer.domElement.hidden=true;setFallback();});
    const scene=new three.Scene(),group=new three.Group(),camera=new three.PerspectiveCamera(42,1,.1,65);
    scene.background=new three.Color(0xe9f4fa);
    scene.add(group,new three.HemisphereLight(0xffffff,0x47657c,2.1));
    const light=new three.DirectionalLight(0xffe3ad,2);light.position.set(-4,7,5);scene.add(light);
    const material=(color,roughness=.55)=>new three.MeshStandardMaterial({color,roughness});
    function mesh(geom,mat,x,y,z){
      const solid=new three.Mesh(geom,mat);solid.position.set(x,y,z);group.add(solid);return solid;
    }
    mesh(new three.BoxGeometry(10,.18,3),material(0x627e94),0,-.14,0);
    mesh(new three.BoxGeometry(9.6,.035,.055),material(0xdab16b),0,-.038,0);
    const base=material(0x2b5f82),ropeMaterial=material(0x8e5527,.9);
    for(const side of [-1,1]){
      mesh(new three.BoxGeometry(.95,.8,.9),base,side*4.1,.37,0);
      mesh(new three.CylinderGeometry(.23,.23,.47,20),material(0xa6bbc7),side*3.9,.78,0);
    }
    const rope=mesh(new three.CylinderGeometry(.068,.068,7.5,22),ropeMaterial,0,.93,0);
    rope.rotation.z=Math.PI/2;
    const marker=mesh(new three.BoxGeometry(.18,.38,.13),material(0xbf6327),0,.98,0);
    const l=new three.ArrowHelper(new three.Vector3(-1,0,0),new three.Vector3(-1.65,1.57,0),1.2,0x13658a,.28,.2);
    const r=new three.ArrowHelper(new three.Vector3(1,0,0),new three.Vector3(1.65,1.57,0),1.2,0xb4541f,.28,.2);
    group.add(l,r);
    let yaw=.25;
    function frame(){
      if(!panel.clientWidth||renderer.getContext().isContextLost())return;
      const left=Number(form.elements.left.value),right=Number(form.elements.right.value);
      marker.position.x=(right-left)*.068;
      l.visible=left>0;r.visible=right>0;
      l.setLength(.15+left*.060,Math.min(.28,.09+left*.012),.18);
      r.setLength(.15+right*.060,Math.min(.28,.09+right*.012),.18);
      group.rotation.y=yaw;
      const width=panel.clientWidth,height=Math.min(410,Math.max(245,Math.round(width*.58)));
      camera.aspect=width/height;camera.position.set(.4,5.2,12.8);camera.lookAt(0,.5,0);camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(width,height,false);renderer.render(scene,camera);
      status.textContent="3D rope apparatus. Arrow lengths represent opposing pulls and the marker shifts toward the greater pull.";
    }
    form.addEventListener("input",frame);form.addEventListener("reset",()=>setTimeout(frame,0));
    form.addEventListener("click",event=>{
      const a=event.target.closest("[data-forces-action]")?.dataset.forcesAction;
      if(a==="rotate"){yaw+=.32;frame();}
      if(a==="view-reset"){yaw=.25;frame();}
    });
    if("ResizeObserver" in window)new ResizeObserver(frame).observe(panel);
    else window.addEventListener("resize",frame,{passive:true});
    frame();
  }
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(x=>x.isIntersecting)){observer.disconnect();setup();}
    },{rootMargin:"220px"});
    observer.observe(panel);
  }else setup();
})();
