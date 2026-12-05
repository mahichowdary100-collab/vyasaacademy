(() => {
  "use strict";
  const panel=document.querySelector("[data-electric-webgl]"), T=window.THREE;
  if(!panel||!T)return;
  const lab=panel.closest("[data-electric-lab]");
  const status=panel.querySelector("[data-field-status]");
  const form=lab.querySelector("form");
  function setup(){
    let renderer;
    try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}
    catch{status.textContent="The Canvas compass and wire model below is available on this device.";return;}
    renderer.domElement.setAttribute("aria-label","Three-dimensional magnetic field model. Current and deflection are available in the table.");
    renderer.domElement.setAttribute("role","img");
    panel.append(renderer.domElement);
    panel.dataset.renderer="webgl";
    renderer.domElement.addEventListener("webglcontextlost",()=>{
      panel.dataset.renderer="canvas";
      renderer.domElement.hidden=true;
      status.textContent="The Canvas compass and wire model below remains available.";
    });
    const scene=new T.Scene();
    scene.background=new T.Color(0xe8f3fb);
    const camera=new T.PerspectiveCamera(40,1,.1,40);
    const group=new T.Group(), windings=new T.Group(), field=new T.Group();
    scene.add(group);
    group.add(windings,field);
    scene.add(new T.HemisphereLight(0xf7fdff,0x4c5a68,2.5));
    const light=new T.DirectionalLight(0xffe5b9,2);
    light.position.set(3,5,3);scene.add(light);
    const copper=new T.MeshStandardMaterial({color:0xaf631e,metalness:.46,roughness:.34});
    const wire=new T.Mesh(new T.CylinderGeometry(.085,.085,4.9,24),copper);
    group.add(wire);
    const coilPoints=Array.from({length:240},(_,index)=>{
      const theta=index/239*14*Math.PI;
      return new T.Vector3(Math.cos(theta)*.72,index/239*3.75-1.875,-Math.sin(theta)*.72);
    });
    const coil=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(coilPoints),224,.045,8,false),copper);
    windings.add(coil);
    const fieldParts=[];
    for(const y of [-1.35,0,1.35])for(const r of [.72,1.27,1.85]){
      const ring=new T.Mesh(new T.TorusGeometry(r,.017,8,80),new T.MeshBasicMaterial({color:0x176785}));
      ring.rotation.x=Math.PI/2;ring.position.y=y;field.add(ring);
      const cone=new T.Mesh(new T.ConeGeometry(.071,.21,12),new T.MeshBasicMaterial({color:0x176785}));
      cone.position.set(r,y,0);field.add(cone);
      fieldParts.push([ring,cone]);
    }
    const axial=new T.ArrowHelper(new T.Vector3(0,1,0),new T.Vector3(0,-1.85,0),3.7,0x14698e,.26,.16);
    group.add(axial);
    let yaw=.7,elevation=.43;
    function render(){
      const width=panel.clientWidth;
      if(width<1||renderer.getContext().isContextLost())return;
      const height=Math.min(435,Math.max(290,Math.round(width*.73)));
      const amp=form.elements.on.checked?Number(form.elements.current.value):0;
      const isCoil=form.elements.geometry.value==="coil";
      group.rotation.y=yaw;
      wire.visible=!isCoil;windings.visible=isCoil;
      field.visible=Boolean(amp)&&!isCoil;
      axial.visible=Boolean(amp)&&isCoil;
      axial.position.set(0,amp>0?-1.85:1.85,0);
      axial.setDirection(new T.Vector3(0,amp>0?1:-1,0));
      const chosen=Number(form.elements.distance.value);
      fieldParts.forEach(([ring,cone],i)=>{
        const tone=[0x155e7a,0x247c99,0x3995ad][(i+Math.round(chosen/4))%3];
        ring.material.color.setHex(tone);cone.material.color.setHex(tone);
        cone.rotation.x=amp>0?-Math.PI/2:Math.PI/2;
      });
      camera.position.set(6*Math.cos(elevation),6*Math.sin(elevation),3.45*Math.cos(elevation)+.12);
      camera.lookAt(0,0,0);camera.aspect=width/height;camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
      renderer.setSize(width,height,false);
      renderer.render(scene,camera);
      status.textContent=isCoil?"Copper winding and illustrative axial field in the chosen model. The Canvas compass below illustrates a straight wire separately.":"Concentric rings surround the straight wire. Reversing current reverses the directional markers. The rings are schematic.";
    }
    form.addEventListener("input",render);
    form.addEventListener("reset",()=>setTimeout(render,0));
    form.addEventListener("click",event=>{
      const action=event.target.closest("[data-electric-action]")?.dataset.electricAction;
      if(action==="left")yaw-=.3;
      else if(action==="right")yaw+=.3;
      else if(action==="top")elevation=1.55;
      else if(action==="reset-view"){yaw=.7;elevation=.43;}
      else return;
      render();
    });
    if("ResizeObserver" in window)new ResizeObserver(render).observe(panel);
    else window.addEventListener("resize",render,{passive:true});
    render();
  }
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(x=>x.isIntersecting)){observer.disconnect();setup();}
    },{rootMargin:"180px"});
    observer.observe(panel);
  }else setup();
})();
