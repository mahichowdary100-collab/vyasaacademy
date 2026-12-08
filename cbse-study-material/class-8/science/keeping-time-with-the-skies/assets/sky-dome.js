(() => {
  "use strict";
  let loading;
  function library(){
    if(window.THREE)return Promise.resolve(window.THREE);
    if(!loading)loading=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="/maths-games/3d-snakes-and-ladders/vendor/three.min.js";
      script.onload=()=>resolve(window.THREE);script.onerror=reject;document.head.append(script);
    });
    return loading;
  }
  window.VyasaSkyDome=(panel,callback)=>{
    const host=panel.querySelector("[data-webgl]");
    if(host.dataset.started)return;
    host.dataset.started="true";
    const status=document.createElement("p");
    status.setAttribute("role","status");status.textContent="Loading the 3D sky.";
    host.append(status);
    function fallback(){status.textContent="Use the labelled Canvas sky map and readings below.";callback(null);}
    library().then(T=>{
      let renderer;
      try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}
      catch{fallback();return;}
      const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.2,100);
      const world=new T.Group(),guide=new T.Group(),starmarks=new T.Group(),radius=5;
      scene.background=new T.Color(0x101d36);scene.add(world);world.add(guide,starmarks);
      const ground=new T.Mesh(new T.CircleGeometry(radius,80),new T.MeshBasicMaterial({color:0x203957,side:T.DoubleSide,transparent:true,opacity:.55,depthWrite:false}));
      ground.rotation.x=-Math.PI/2;world.add(ground);
      const circle=(points,colour,parent)=>{
        const shape=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:colour}));
        parent.add(shape);
      };
      for(const altitude of [0,30,60]){
        const a=altitude*Math.PI/180;
        const points=Array.from({length:73},(_,i)=>new T.Vector3(radius*Math.cos(a)*Math.sin(i*Math.PI/36),radius*Math.sin(a),radius*Math.cos(a)*Math.cos(i*Math.PI/36)));
        circle(points,0x415a79,guide);
      }
      for(const bearing of [0,90,180,270]){
        const b=bearing*Math.PI/180;
        const points=Array.from({length:19},(_,i)=>{
          const a=i*Math.PI/36;
          return new T.Vector3(radius*Math.cos(a)*Math.sin(b),radius*Math.sin(a),radius*Math.cos(a)*Math.cos(b));
        });
        circle(points,0x384963,guide);
      }
      const markerGeometry=new T.SphereGeometry(.063,12,8);
      const markerMaterial=new T.MeshBasicMaterial({color:0xf6e7c4});
      const markers=new Map(window.VyasaSky.stars.map(([name,ra,dec,mag])=>{
        const marker=new T.Mesh(markerGeometry,markerMaterial);
        marker.scale.setScalar(Math.max(.5,1.43-mag*.18));
        starmarks.add(marker);
        return [name,marker];
      }));
      const figures=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x7796b7}));
      world.add(figures);
      const canvas=renderer.domElement;
      canvas.setAttribute("role","img");
      canvas.setAttribute("aria-label","Rotatable 3D sky hemisphere. The 2D map and text report the same star positions.");
      host.append(canvas);
      status.textContent="The geometric horizon is the bottom circle. Rotate the dome to inspect the meridians and above-horizon stars.";
      canvas.addEventListener("webglcontextlost",()=>{canvas.hidden=true;fallback();},{once:true});
      window.addEventListener("pagehide",event=>{
        if(event.persisted)return;
        markerGeometry.dispose();markerMaterial.dispose();
        ground.geometry.dispose();ground.material.dispose();
        figures.geometry.dispose();figures.material.dispose();
        guide.children.forEach(item=>{item.geometry.dispose();item.material.dispose();});
        renderer.dispose();
      },{once:true});
      callback((view,azimuth,showLines)=>{
        for(const star of view.stars){
          const marker=markers.get(star.name);
          marker.visible=star.altitude>=0;
          marker.position.set(radius*star.east,radius*star.up,-radius*star.north);
        }
        const segments=[];
        if(showLines)for(const [a,b] of window.VyasaSky.lines){
          const first=markers.get(a),second=markers.get(b);
          if(first.visible&&second.visible)segments.push(first.position,second.position);
        }
        figures.geometry.dispose();
        figures.geometry=new T.BufferGeometry().setFromPoints(segments);
        const w=host.clientWidth,h=Math.min(390,Math.max(230,w*.58));
        if(!w)return;
        camera.position.set(13*Math.sin(azimuth),9,13*Math.cos(azimuth));
        camera.lookAt(0,2,0);
        camera.aspect=w/h;camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
        renderer.setSize(w,h);renderer.render(scene,camera);
      });
    }).catch(fallback);
  };
})();