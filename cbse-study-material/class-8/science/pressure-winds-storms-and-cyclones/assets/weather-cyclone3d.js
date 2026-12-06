(() => {
  "use strict";
  const panel=document.querySelector("[data-weather-gl]"),T=window.THREE,W=window.VyasaWeather;
  if(!panel||!T||!W)return;
  const status=panel.querySelector("p"),form=panel.closest("[data-weather-lab]").querySelector("form");
  const useCanvas=()=>{panel.dataset.renderer="canvas";status.textContent="The Canvas cyclone model remains available below.";};
  function open(){
    let renderer;
    try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}catch{useCanvas();return;}
    panel.dataset.renderer="webgl";
    const canvas=renderer.domElement;
    canvas.setAttribute("role","img");canvas.setAttribute("aria-label","Three-dimensional schematic cyclone. Stage and rotation are listed in the table.");
    panel.append(canvas);
    canvas.addEventListener("webglcontextlost",()=>{canvas.hidden=true;useCanvas();},{once:true});
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.1,55);
    scene.background=new T.Color(0xe2edf6);
    scene.add(new T.HemisphereLight(0xffffff,0x66869c,2.5));
    const sun=new T.DirectionalLight(0xffedc5,2.2);sun.position.set(5,8,4);scene.add(sun);
    const group=new T.Group();scene.add(group);
    const ocean=new T.Mesh(new T.CylinderGeometry(4.8,4.8,.12,72),new T.MeshStandardMaterial({color:0x28627d,roughness:.83}));
    group.add(ocean);
    const land=new T.Mesh(new T.BoxGeometry(2.1,.13,4.4),new T.MeshStandardMaterial({color:0xc4a77b}));
    land.position.set(2.15,.07,-.4);group.add(land);
    const shape=new T.SphereGeometry(1,16,12);
    const cloud=new T.InstancedMesh(shape,new T.MeshStandardMaterial({color:0xf4f7fb,roughness:.92}),160);
    cloud.frustumCulled=false;group.add(cloud);
    const dummy=new T.Object3D();
    let yaw=.48;
    const value=name=>form.elements.namedItem(name).value;
    function render(){
      if(!panel.clientWidth||renderer.getContext().isContextLost())return;
      const d=W.cyclone({water:Number(value("water")),moisture:Number(value("moisture")),shear:Number(value("shear")),latitude:Number(value("latitude")),surface:value("surface"),stage:Number(value("stage"))});
      const arms=d.effective+1,n=16+d.effective*28,sign=d.rotation==="Clockwise"?1:-1;
      cloud.count=n;
      for(let i=0;i<n;i++){
        const u=Math.floor(i/arms)/Math.max(1,Math.ceil(n/arms)-1);
        const angle=(i%arms)*2*Math.PI/arms+sign*u*5.5;
        const radius=(d.eye?.6:.2)+u*(3.7-.10*d.effective);
        const size=.22+.32*(1-u)+.12*Math.sin(i*8.27)**2;
        dummy.position.set(Math.cos(angle)*radius,.35+(1-u)*(.8+d.effective*.17)+.12*Math.cos(i*2.1),Math.sin(angle)*radius);
        dummy.scale.set(size*1.55,size*.5,size);
        dummy.rotation.y=angle;dummy.updateMatrix();
        cloud.setMatrixAt(i,dummy.matrix);
      }
      cloud.instanceMatrix.needsUpdate=true;
      land.visible=value("surface")==="land";
      group.rotation.y=yaw;
      const width=panel.clientWidth,height=Math.min(420,Math.max(245,Math.round(width*.6)));
      camera.aspect=width/height;camera.position.set(5.4,10,9.4);camera.lookAt(0,.5,0);camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(width,height,false);renderer.render(scene,camera);
      status.textContent=d.eye?"Mature model with a central eye and surrounding cloud bands.":"3D classroom cloud bands at the selected stage.";
    }
    form.addEventListener("input",render);
    form.addEventListener("reset",()=>setTimeout(render,0));
    form.addEventListener("click",e=>{
      const a=e.target.closest("[data-weather-action]")?.dataset.weatherAction;
      if(a==="rotate"){yaw+=.36;render();}
      if(a==="view-reset"){yaw=.48;render();}
    });
    if("ResizeObserver" in window)new ResizeObserver(render).observe(panel);
    else window.addEventListener("resize",render,{passive:true});
    render();
  }
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){observer.disconnect();open();}
    },{rootMargin:"220px"});
    observer.observe(panel);
  }else open();
})();
