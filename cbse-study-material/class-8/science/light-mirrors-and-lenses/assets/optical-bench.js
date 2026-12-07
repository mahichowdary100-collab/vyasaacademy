(() => {
  "use strict";
  let load;
  function library(){
    if(window.THREE)return Promise.resolve(window.THREE);
    if(!load)load=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="/maths-games/3d-snakes-and-ladders/vendor/three.min.js";
      script.onload=()=>resolve(window.THREE);script.onerror=reject;document.head.append(script);
    });
    return load;
  }
  window.VyasaOpticalBench=(panel,callback)=>{
    const host=panel.querySelector("[data-webgl]");
    if(host.dataset.pending)return;
    host.dataset.pending="true";
    const status=document.createElement("p");
    status.setAttribute("role","status");status.textContent="Loading the 3D bench.";
    host.replaceChildren(status);
    function fallback(){status.textContent="Use the 2D Canvas model and numerical readout below.";callback(null);}
    library().then(T=>{
      let renderer;
      try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}
      catch{fallback();return;}
      const scene=new T.Scene(),group=new T.Group(),rays=new T.Group();
      const camera=new T.PerspectiveCamera(42,1,.1,60);
      camera.position.set(8,6,9);camera.lookAt(0,.75,0);
      const light=new T.DirectionalLight(0xffffff,2.1);light.position.set(4,6,4);
      scene.background=new T.Color(0xe7f1fa);
      scene.add(group,new T.HemisphereLight(0xf8fcff,0x566679,2.4),light);
      group.add(rays);
      const solid=(shape,colour,options={})=>new T.Mesh(shape,new T.MeshStandardMaterial({color:colour,...options}));
      const platform=solid(new T.BoxGeometry(11.7,.22,3),0x455c71);platform.position.y=-.12;group.add(platform);
      const element=solid(new T.CylinderGeometry(.72,.72,.11,48),0x3297c0,{transparent:true,opacity:.46,depthWrite:false});
      element.rotation.z=Math.PI/2;element.position.y=1.35;group.add(element);
      const mount=solid(new T.BoxGeometry(.14,.7,.18),0x2e475d);mount.position.y=.32;group.add(mount);
      const source=solid(new T.BoxGeometry(.13,.6,.13),0xb43a5f);source.position.y=1.05;group.add(source);
      const receiver=solid(new T.BoxGeometry(.10,1.85,1.15),0xb5d4dd,{transparent:true,opacity:.53,depthWrite:false});receiver.position.y=1.18;group.add(receiver);
      const canvas=renderer.domElement;
      canvas.setAttribute("role","img");canvas.setAttribute("aria-label","3D optical bench with the same calculated rays as the 2D view.");
      host.append(canvas);
      status.textContent="Rotate the bench to change the viewing angle. The labelled Canvas diagram uses the same model.";
      function free(parent){
        for(const mesh of [...parent.children]){
          if(mesh===rays){free(rays);continue;}
          mesh.geometry?.dispose();mesh.material?.dispose();parent.remove(mesh);
        }
      }
      window.addEventListener("pagehide",event=>{if(!event.persisted){free(group);renderer.dispose();}},{once:true});
      canvas.addEventListener("webglcontextlost",()=>{canvas.hidden=true;fallback();},{once:true});
      callback(({result,angle,screen,dashed})=>{
        free(rays);
        const range=Math.max(23,-result.object,screen,Math.min(65,Math.abs(result.distance??0)));
        const unit=5/range;
        const point=([x,y])=>new T.Vector3(x*unit,1.24+y*.115,0);
        function beam(a,b,colour,virtual=false){
          const material=virtual?new T.LineDashedMaterial({color:colour,dashSize:.13,gapSize:.09}):new T.LineBasicMaterial({color:colour});
          const path=new T.Line(new T.BufferGeometry().setFromPoints([point(a),point(b)]),material);
          if(virtual)path.computeLineDistances();
          rays.add(path);
        }
        const mirror=window.VyasaOptics.types[result.type].mirror;
        element.material.color.set(mirror?0x829bad:0x3297c0);
        element.material.opacity=mirror?.83:.47;
        source.position.x=result.object*unit;
        receiver.position.x=result.direction*screen*unit;
        const end=result.direction*range;
        for(const ray of window.VyasaOptics.rayPaths(result)){
          beam(ray.start,ray.hit,0xca7f23);
          beam(ray.hit,[end,ray.hit[1]+end*ray.slope],mirror?0x12716c:0x376bcc);
          if(dashed&&ray.extension&&Math.abs(ray.extension[0])<=range*1.1)beam(ray.hit,ray.extension,0x815198,true);
        }
        group.rotation.y=angle;
        const width=host.clientWidth,height=Math.min(360,Math.max(190,width*.48));
        if(width){
          camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(width,height);renderer.render(scene,camera);
        }
      });
    }).catch(fallback);
  };
})();
