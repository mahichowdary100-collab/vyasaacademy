(() => {
  "use strict";
  const panel=document.querySelector("[data-matter-gl]"),T=window.THREE,M=window.VyasaMatter;
  if(!panel||!T||!M)return;
  const status=panel.querySelector("p"),form=panel.closest("[data-matter-lab]").querySelector("form");
  const fallback=()=>{panel.dataset.renderer="canvas";status.textContent="The Canvas arrangement remains available below.";};
  function start(){
    let webgl;
    try{webgl=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}catch{fallback();return;}
    panel.dataset.renderer="webgl";
    const canvas=webgl.domElement;
    canvas.setAttribute("role","img");canvas.setAttribute("aria-label","Three-dimensional particle arrangement. The selected state and readings appear in the results.");
    panel.append(canvas);
    canvas.addEventListener("webglcontextlost",()=>{canvas.hidden=true;fallback();},{once:true});
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(41,1,.1,50),group=new T.Group();
    scene.background=new T.Color(0xe6f2f8);scene.add(group);
    scene.add(new T.HemisphereLight(0xffffff,0x47677c,2.45));
    const light=new T.DirectionalLight(0xffe7c9,2.1);light.position.set(1,6,5);scene.add(light);
    const bounds=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(5,4,4)),new T.LineBasicMaterial({color:0x43667c}));
    group.add(bounds);
    const spheres=new T.InstancedMesh(new T.SphereGeometry(.16,24,16),new T.MeshStandardMaterial({roughness:.38}),24);
    spheres.frustumCulled=false;
    const ghost=new T.Object3D();
    for(let i=0;i<24;i++)spheres.setColorAt(i,new T.Color(i%4===0?0xb75d24:0x176b95));
    group.add(spheres);
    let yaw=.45;
    function render(){
      if(!panel.clientWidth||webgl.getContext().isContextLost())return;
      const phase=form.elements.phase.value,temp=Number(form.elements.temp.value),time=Number(form.elements.time.value)*.22;
      M.positions(phase,temp,time).forEach(([x,y,z],i)=>{
        ghost.position.set((x-.5)*5,(y-.5)*4,(z-.5)*4);
        ghost.updateMatrix();spheres.setMatrixAt(i,ghost.matrix);
      });
      spheres.instanceMatrix.needsUpdate=true;group.rotation.y=yaw;
      const width=panel.clientWidth,height=Math.min(405,Math.max(244,Math.round(width*.62)));
      camera.aspect=width/height;camera.position.set(6,5,10.8);camera.lookAt(0,0,0);camera.updateProjectionMatrix();
      webgl.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));webgl.setSize(width,height,false);webgl.render(scene,camera);
      status.textContent="Rotatable 3D model. Particle size and count stay fixed. The positions show the selected "+phase+" state.";
    }
    form.addEventListener("input",render);form.addEventListener("reset",()=>setTimeout(render,0));
    form.addEventListener("click",event=>{
      const a=event.target.closest("[data-matter-action]")?.dataset.matterAction;
      if(a==="rotate"){yaw+=.35;render();}
      if(a==="reset-view"){yaw=.45;render();}
    });
    if("ResizeObserver" in window)new ResizeObserver(render).observe(panel);
    else window.addEventListener("resize",render,{passive:true});
    render();
  }
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){observer.disconnect();start();}
    },{rootMargin:"210px"});
    observer.observe(panel);
  }else start();
})();
