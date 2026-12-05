(() => {
  "use strict";
  const wrapper=document.querySelector("#immunity [data-health-body-view]");
  const T=window.THREE;
  if (!wrapper || !T) return;
  const mount=wrapper.querySelector("[data-model-stage]");
  const fallback=document.querySelector("#immunity [data-health-scene]");
  const status=wrapper.querySelector("[data-model-status]");
  const select=document.querySelector('#immunity select[name="scenario"]');
  let renderer;
  function setup() {
    try {
      renderer=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});
    } catch {
      status.textContent="The 2D body view is available below.";
      return;
    }
    mount.append(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden","true");
    renderer.domElement.addEventListener("webglcontextlost",()=>{
      fallback.hidden=false;
      wrapper.dataset.renderer="canvas";
      mount.hidden=true;
      status.textContent="The 2D body view is available below.";
    },{once:true});
    wrapper.dataset.renderer="webgl";
    fallback.hidden=true;
    const scene=new T.Scene();
    scene.background=new T.Color(0xe8f5f5);
    const camera=new T.PerspectiveCamera(38,1,.1,70);
    const group=new T.Group();
    scene.add(group);
    scene.add(new T.HemisphereLight(0xe9ffff,0x344966,2.4));
    const light=new T.DirectionalLight(0xfff1d0,2.2);
    light.position.set(2,5,5);
    scene.add(light);
    const sphere=new T.SphereGeometry(1,24,18);
    const mat=(color,opacity=1)=>new T.MeshStandardMaterial({color,transparent:opacity<1,opacity,roughness:.55});
    const skin=mat(0x579bab,.42), lungs=mat(0xd58b85,.7), blood=mat(0xa95663), airway=mat(0x3a858e), lymph=mat(0x3b8464);
    function shape(x,y,z,sx,sy,sz,material,angle=0){
      const mesh=new T.Mesh(sphere,material);
      mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.rotation.z=angle;
      group.add(mesh);
      return mesh;
    }
    shape(0,2.05,0,.31,.41,.29,skin);
    shape(0,1.61,0,.16,.2,.15,skin);
    shape(0,.92,0,.62,.75,.33,skin);
    shape(0,.06,0,.42,.32,.26,skin);
    for (const side of [-1,1]){
      shape(side*.66,.84,0,.16,.68,.16,skin,side*.33);
      shape(side*.83,.12,.01,.13,.47,.14,skin,side*.12);
      shape(side*.24,-.6,0,.22,.63,.22,skin,side*.06);
      shape(side*.25,-1.52,.02,.16,.56,.16,skin);
      shape(side*.25,-2.08,.16,.17,.11,.27,skin);
      shape(side*.22,1.02,.13,.17,.39,.13,lungs,side*.09);
    }
    shape(0,1.53,.07,.048,.27,.05,airway);
    shape(0,.4,.22,.033,.48,.035,blood);
    for(const [x,y] of [[-.33,1.2],[.34,1.2],[-.23,.32],[.24,.32]]){
      shape(x,y,.25,.075,.068,.06,lymph);
    }
    const indicator=shape(0,0,0,.09,.09,.09,mat(0xb9601d));
    const stations=[[0,1.93,.27],[.35,1.2,.34],[-.33,1.2,.34],[0,.74,.41],[.24,.32,.34]];
    let zoom=1,yaw=.32;
    function render(){
      const width=mount.clientWidth;
      if(!width || renderer.getContext().isContextLost())return;
      const height=Math.min(440,Math.max(285,Math.round(width*.79)));
      camera.aspect=width/height;
      camera.position.set(0,.12,8.25/zoom);
      camera.lookAt(0,.12,0);
      camera.updateProjectionMatrix();
      group.rotation.y=yaw;
      indicator.position.set(...stations[Number(select.value)]);
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
      renderer.setSize(width,height,false);
      renderer.render(scene,camera);
    }
    const controls=wrapper.querySelector("[data-model-controls]");
    controls.hidden=false;
    controls.addEventListener("click",event=>{
      const action=event.target.closest("button")?.value;
      if(action==="left")yaw-=.32;
      if(action==="right")yaw+=.32;
      if(action==="closer")zoom=Math.min(1.7,zoom+.15);
      if(action==="wider")zoom=Math.max(.8,zoom-.15);
      if(action==="reset"){yaw=.32;zoom=1;}
      if(action)render();
    });
    select.addEventListener("change",render);
    select.closest("form").addEventListener("reset",()=>setTimeout(render,0));
    if ("ResizeObserver" in window) new ResizeObserver(render).observe(mount);
    else window.addEventListener("resize",render,{passive:true});
    status.textContent="3D teaching model. Use the buttons to rotate or zoom. The highlighted locations are illustrative.";
    render();
  }
  if ("IntersectionObserver" in window) {
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();setup();}
    },{rootMargin:"240px"});
    observer.observe(wrapper);
  } else setup();
})();
