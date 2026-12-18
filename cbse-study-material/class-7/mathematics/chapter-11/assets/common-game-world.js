(() => {
  "use strict";
  const colors={railway:0x637b8b,factory:0xb89865,city:0x96bbc9,galaxy:0x25274b,temple:0xa27246,bot:0x254964};
  const actorColors={railway:0xec483a,factory:0x8aebc5,city:0xf4b540,galaxy:0xcde2ff,temple:0xffdc94,bot:0x7adeff};

  function canvasMode(host,world,poster) {
    const canvas=document.createElement("canvas");
    canvas.width=900;canvas.height=380;canvas.setAttribute("aria-label","Live model of the current mission position");
    canvas.setAttribute("role","img");host.append(canvas);
    const ctx=canvas.getContext("2d"),image=new Image();
    let position=0,target=0,closed=false;
    const model={
      type:"Canvas mode",
      update(next,goal){position=next;target=goal;draw();},
      dispose(){closed=true;canvas.remove();}
    };
    function draw(){
      if(closed)return;
      ctx.fillStyle="#132842";ctx.fillRect(0,0,900,380);
      if(image.complete&&image.naturalWidth){
        const scale=Math.max(900/image.width,380/image.height);
        ctx.drawImage(image,(900-image.width*scale)/2,(380-image.height*scale)/2,image.width*scale,image.height*scale);
      }
      ctx.fillStyle="#071729da";ctx.fillRect(0,270,900,110);
      const range=Math.max(8,Math.abs(position),Math.abs(target));
      const p=x=>450+x*352/range;
      ctx.strokeStyle="#d0e8ff";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(70,324);ctx.lineTo(830,324);ctx.stroke();
      ctx.strokeStyle="#f6c65e";ctx.lineWidth=3;ctx.strokeRect(p(target)-11,305,22,38);
      ctx.fillStyle="#65e6d0";ctx.beginPath();ctx.arc(p(position),324,12,0,Math.PI*2);ctx.fill();
      ctx.font="20px system-ui";ctx.fillStyle="white";ctx.textAlign="left";ctx.fillText("Workspace "+String(position).replace("-","−"),72,301);
      ctx.textAlign="right";ctx.fillText("Goal "+String(target).replace("-","−"),830,301);
    }
    image.onload=draw;image.src=poster;draw();return model;
  }
  function threeMode(host,world){
    const T=window.THREE;
    if(!T)throw new Error("WebGL library unavailable");
    const view=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:"low-power"});
    const scene=new T.Scene();scene.background=new T.Color(colors[world]);
    scene.fog=new T.FogExp2(colors[world],world==="city"?0.021:0.023);
    const camera=new T.PerspectiveCamera(42,1,0.2,120);
    const ambient=new T.HemisphereLight(0xe5edff,0x685464,2.15);scene.add(ambient);
    const sun=new T.DirectionalLight(0xffecd2,2.65);sun.position.set(12,16,3);scene.add(sun);
    const light=new T.DirectionalLight(0x7cafff,1);light.position.set(-14,3,-8);scene.add(light);
    const mat=(color,metalness=0.12)=>new T.MeshStandardMaterial({color,metalness,roughness:.52});
    const stone=mat(world==="temple"?0xa2764c:0x344657),dark=mat(0x202735),white=mat(0xe6edf0);
    const accent=mat(actorColors[world],.4),glass=mat(0x193c65,.65),gold=mat(0xffbd5a,.3);
    function solid(parent,geometry,material,x,y,z) {
      const item=new T.Mesh(geometry,material);item.position.set(x,y,z);parent.add(item);return item;
    }
    const box=(parent,x,y,z,w,h,d,m)=>solid(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
    const sphere=(parent,x,y,z,r,m)=>solid(parent,new T.SphereGeometry(r,22,14),m,x,y,z);
    const ring=(parent,x,y,z,r,t,m)=>solid(parent,new T.TorusGeometry(r,t,10,28),m,x,y,z);
    const cylinder=(parent,x,y,z,r,h,m)=>solid(parent,new T.CylinderGeometry(r,r,h,16),m,x,y,z);
    const ground=mat({railway:0x444952,factory:0x706654,city:0x556e79,galaxy:0x24293f,temple:0x7b6547,bot:0x274157}[world]);
    if(world!=="galaxy")box(scene,0,-.24,0,68,.4,world==="city"?39:18,ground);
    for(let i=-7;i<=7;i++){
      const x=i*4;
      if(world==="railway"){
        for(const z of [-2.8,-1.2,1.2,2.8])box(scene,x,.03,z,4,.07,.055,white);
        for(const z of [-2,2]) {
          box(scene,x,.09,z,.22,.2,2.3,stone);
          box(scene,x+2,.09,z,.22,.2,2.3,stone);
        }
        if(i%2===0){box(scene,x,1.6,-4.5,.16,3.2,.16,stone);box(scene,x,3.2,-3.65,.22,.12,1.9,white);}
      } else if(world==="factory"){
        for(const z of [-4,4]){
          box(scene,x,1.1,z,2.8,2.2,.65,dark);
          for(let h=0;h<3;h++){
            box(scene,x,.42+h*.58,z+.14,2.9,.08,1.05,stone);
            for(let j=0;j<4;j++)box(scene,x-1+j*.64,.63+h*.58,z+.38,.42,.35,.55,[gold,accent,glass,white][(j+h+Math.abs(i))%4]);
          }
        }
        box(scene,x,4.4,0,1.5,.07,.7,white);
      } else if(world==="city"){
        for(let j=0;j<5;j++)box(scene,x,.025,j-2.1,3.93,.07,.96,[(i+j)%2===0?white:stone][0]);
        for(const z of [-10,10]){
          const h=4+(i+7)%6;
          box(scene,x,h/2,z,2.8,h,3.2,stone);
          for(let j=0;j<h-1;j++)box(scene,x,j+.7,z+(z<0?1.66:-1.66),2.48,.31,.09,glass);
        }
      } else if(world==="galaxy"){
        sphere(scene,x,.2+(i+7)%7,-6-(i+7)%4,.45+(i+7)%3*.36,stone);
        if(i%5===0){ring(scene,x,1,-2,1.1,.083,gold).rotation.y=Math.PI/2;}
      } else {
        for(const z of [-3.1,3.1]){
          if(i%2===0){
            box(scene,x,1.75,z,.46,3.5,.5,stone);
            box(scene,x,3.56,z,1.9,.3,.7,world==="temple"?gold:accent);
          }
          box(scene,x,.03,z,2.8,.15,.45,world==="temple"?stone:glass);
        }
      }
    }
    if(world==="galaxy"){
      const planet=sphere(scene,-13,9,-22,6.5,mat(0xb8977b));planet.rotation.z=.2;
      ring(scene,-13,9,-22,8.2,.32,mat(0xc7aa83)).rotation.x=1.22;
      for(let i=0;i<80;i++)sphere(scene,Math.sin(i*2.78)*38,Math.cos(i*1.65)*21,-20-(i%5)*5,.04,white);
    }
    const target=new T.Group();scene.add(target);
    if(world==="city")ring(target,0,0,0,1.18,.095,gold);
    else ring(target,0,.86,0,1.2,.11,gold).rotation.y=Math.PI/2;
    const pawn=new T.Group();scene.add(pawn);
    if(world==="railway"){
      for(const x of [-2.15,.4,2.95]){
        box(pawn,x,.57,0,2.46,.81,1.27,white);
        box(pawn,x,1.0,0,2.4,.16,1.2,accent);
        box(pawn,x,.7,.66,2.22,.28,.05,glass);
        box(pawn,x,.7,-.66,2.22,.28,.05,glass);
        for(const offset of [-.72,.72])for(const z of [-.57,.57]){
          const wheel=cylinder(pawn,x+offset,.2,z,.2,.13,dark);wheel.rotation.x=Math.PI/2;
        }
      }
      box(pawn,4.14,.52,0,.15,.34,1.15,accent);
    } else if(world==="factory"){
      box(pawn,0,.52,0,1.4,.54,1.1,accent);box(pawn,0,.92,0,1.12,.23,.97,gold);
      box(pawn,-.68,.73,0,.13,.7,1.12,white);
      for(const x of [-.54,.54])for(const z of [-.41,.41])sphere(pawn,x,.23,z,.15,dark);
    } else if(world==="city"){
      for(let x=0;x<3;x++)for(let z=0;z<3;z++)box(pawn,x*.62-.62,.24,z*.62-.62,.59,.18,.59,(x+z)%2?accent:white);
      box(pawn,0,.13,0,2.05,.12,2.05,stone);
    } else if(world==="galaxy"){
      const keel=sphere(pawn,0,.52,0,1,accent);keel.scale.set(world==="city"?2.1:1.75,.57,.64);
      const cockpit=sphere(pawn,.62,.69,0,.49,glass);cockpit.scale.set(1.25,.85,1.1);
      if(world==="city"){box(pawn,-.4,1.12,0,.58,.48,.38,accent);cylinder(pawn,-.44,1.48,0,.05,.42,white);}
      for(const z of [-.85,.85])box(pawn,-.55,.48,z,1.17,.23,1.05,world==="city"?glass:accent);
    } else {
      const body=cylinder(pawn,0,.58,0,.48,.85,accent);body.rotation.z=world==="temple"?Math.PI/2:0;
      if(world==="temple"){ring(pawn,0,.69,.1,.56,.06,gold);box(pawn,0,.23,0,1.6,.38,1.1,stone);}
      else {
        sphere(pawn,0,1.24,0,.43,white);box(pawn,.33,1.27,0,.3,.14,.65,glass);
        for(const z of [-.56,.56]){box(pawn,0,.66,z,.23,.52,.18,white);box(pawn,0,.18,z*.6,.5,.24,.24,glass);}
      }
    }
    const pixelRatio=Math.min(1.5,devicePixelRatio||1);
    view.setPixelRatio(pixelRatio);
    const canvas=view.domElement;canvas.setAttribute("role","img");canvas.setAttribute("aria-label","Animated 3D mission model");host.append(canvas);
    let frame=0,disposed=false,now=0,dest=0,wanted=0;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    function render(){
      frame=0;if(disposed)return;
      const width=Math.max(300,host.clientWidth);
      const height=Math.floor(Math.min(420,Math.max(215,width*.49)));
      if(canvas.width!==Math.floor(width*pixelRatio)||canvas.height!==Math.floor(height*pixelRatio)){
        view.setSize(width,height,true);camera.aspect=width/height;camera.updateProjectionMatrix();
      }
      now=reduced?dest:now+(dest-now)*.22;
      pawn.position.set(now,world==="galaxy"?1.6:0,0);target.position.set(wanted,world==="galaxy"?1:0,0);
      camera.position.set(now*.16+3.7,world==="city"?7:6,13);camera.lookAt(now*.24,world==="city"?3.5:1.0,0);
      view.render(scene,camera);
      if(!reduced&&Math.abs(dest-now)>.01)frame=requestAnimationFrame(render);
    }
    const resize=new ResizeObserver(()=>{if(!frame)frame=requestAnimationFrame(render);});resize.observe(host);
    const model={type:"WebGL 3D",
      update(position,goal){
        const scale=9/Math.max(9,Math.abs(position),Math.abs(goal));dest=scale*position;wanted=scale*goal;
        if(!frame)frame=requestAnimationFrame(render);
      },
      dispose(){disposed=true;resize.disconnect();cancelAnimationFrame(frame);scene.traverse(mesh=>{mesh.geometry?.dispose();mesh.material?.dispose();});view.dispose();view.forceContextLoss();canvas.remove();}
    };
    render();return model;
  }
  window.VyasaFactorWorld=(host,world,poster,mode)=>{
    if(mode!=="canvas"){
      try { return threeMode(host,world); } catch {}
    }
    return canvasMode(host,world,poster);
  };
})();
