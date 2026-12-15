(function () {
  'use strict';

  const palettes={
    bridge:{sky:0xb9d5dd, ground:0x6a8494, beam:0xb8c8dc, accent:0xf6bb64},
    architect:{sky:0xa8cbea, ground:0x576a79, beam:0x7fd3e5, accent:0xe6d5ab},
    escape:{sky:0x483544, ground:0x685244, beam:0xc39871, accent:0xffbf56},
    survey:{sky:0xbacfe8, ground:0x657882, beam:0xe1b37b, accent:0xffd078},
    engineering:{sky:0x8395ae, ground:0x46556a, beam:0xbfcbd9, accent:0xfcb86a},
    bot:{sky:0x172947, ground:0x223b5f, beam:0x8fc8fe, accent:0xfcb165}
  };

  function schematic(host,type) {
    const canvas=document.createElement('canvas');
    canvas.width=710;canvas.height=370;canvas.setAttribute('aria-label','Lightweight model of the construction');host.append(canvas);
    const ctx=canvas.getContext('2d'), palette=palettes[type];
    let points=null,complete=0,angle=0;
    const color=n=>'#'+n.toString(16).padStart(6,'0');
    function render(){
      const horizon=ctx.createLinearGradient(0,0,0,370);
      horizon.addColorStop(0,color(palette.sky));horizon.addColorStop(1,color(palette.ground));
      ctx.fillStyle=horizon;ctx.fillRect(0,0,710,370);
      ctx.fillStyle=color(palette.ground);ctx.beginPath();ctx.moveTo(0,340);ctx.lineTo(145,180);ctx.lineTo(565,180);ctx.lineTo(710,340);ctx.fill();
      for(let i=0;i<10;i++){
        ctx.fillStyle=i<complete?color(palette.accent):'#243851';ctx.fillRect(20+67*i,340,55,8);
      }
      if(!points)return;
      const [a,b,c]=points;
      const axis=Math.max(1,b.x-a.x,Math.abs(c.y),Math.abs(c.x));
      const xy=(p,depth)=>[185+310*p.x/axis+depth*(65+angle*50),255-145*Math.abs(p.y)/axis-depth*55];
      function triangle(depth){
        const vertices=[a,b,c].map(p=>xy(p,depth));
        ctx.strokeStyle=color(depth?palette.beam:palette.accent);ctx.lineWidth=8;
        ctx.beginPath();ctx.moveTo(...vertices[0]);ctx.lineTo(...vertices[1]);ctx.lineTo(...vertices[2]);ctx.closePath();ctx.stroke();return vertices;
      }
      const back=triangle(1), front=triangle(0);
      ctx.strokeStyle=color(palette.beam);ctx.lineWidth=4;
      front.forEach((q,i)=>{ctx.beginPath();ctx.moveTo(...q);ctx.lineTo(...back[i]);ctx.stroke();});
    }
    render();
    return {label:'Canvas 2D model',set(p,c){points=p;complete=c;render();},rotate(value){angle+=value;render();},dispose(){canvas.remove();}};
  }

  function create(host,type,quality) {
    const T=window.THREE;
    if(!T||quality==='Canvas')return schematic(host,type);
    let renderer;
    try { renderer=new T.WebGLRenderer({antialias:quality!=='Low', alpha:false, powerPreference:'low-power'}); }
    catch(_) { return schematic(host,type); }
    const cssWidth=Math.min(880,Math.max(300,host.clientWidth||710));
    renderer.setPixelRatio(quality==='High'?Math.min(devicePixelRatio,1.65):quality==='Low'?0.8:Math.min(devicePixelRatio,1.25));
    renderer.setSize(cssWidth,Math.round(cssWidth*.55),false);
    renderer.domElement.setAttribute('aria-label','Interactive Three.js model of the current structure');
    host.append(renderer.domElement);
    const scene=new T.Scene(),palette=palettes[type];
    scene.background=new T.Color(palette.sky);
    scene.fog=new T.Fog(palette.sky,12,58);
    const camera=new T.PerspectiveCamera(42,1/.55,.1,80);
    const light=new T.DirectionalLight(0xffe6ce,1.5);light.position.set(3,10,7);scene.add(light,new T.HemisphereLight(0xe4f1ff,0x404964,1.9));
    const mat=(color,metalness=0,roughness=.7)=>new T.MeshStandardMaterial({color,metalness,roughness});
    const environment=new T.Group(), active=new T.Group(), progress=new T.Group();
    scene.add(environment,active,progress);
    const ground=mat(palette.ground), beam=mat(palette.beam,.62,.31), accent=mat(palette.accent,.3,.43);
    const wall=mat(type==='escape'?0x86705c:0x526b82,.12);
    const deep=mat(type==='bridge'?0x28738e:0x33485e,.12,.5);
    const rock=mat(type==='survey'?0xa8b9c9:0x57697b,.05,.92);
    const horizontal=new T.BoxGeometry(1,1,1), hill=new T.ConeGeometry(1,1,5), joint=new T.SphereGeometry(.105,12,8);
    const bar=new T.BoxGeometry(1,1,1);
    function cube(parent,x,y,z,w,h,d,material=wall){
      const mesh=new T.Mesh(horizontal,material);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
    }
    function rod(parent,start,end,material=beam,width=.1){
      const mesh=new T.Mesh(bar,material), axis=end.clone().sub(start);
      mesh.position.copy(start).addScaledVector(axis,.5);
      mesh.scale.set(width,axis.length(),width);
      mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());parent.add(mesh);
    }
    cube(environment,0,-.34,0,36,.35,24,ground);
    if(type==='bridge'){
      cube(environment,0,-.13,0,30,.1,4,deep);
      for(const x of [-3.4,3.4])cube(environment,x,.19,0,1.3,.6,2.9,wall);
    }
    if(type==='survey'||type==='bridge'){
      for(let i=0;i<12;i++){
        const m=new T.Mesh(hill,rock);m.position.set((i-5.5)*3.2,1,-6-(i%3)*2.5);
        m.scale.set(3.4,3+(i*7)%6,3);m.rotation.y=i*.43;environment.add(m);
      }
    }
    if(type==='architect'||type==='engineering'){
      for(let i=0;i<12;i++){
        const x=(i-5.5)*2.1,h=1.1+(i*13%8)/2;
        cube(environment,x,h/2,-7,1.5,h,1.6,wall);
        for(let j=1;j<h;j+=.7)cube(environment,x,j,-6.18,1.1,.29,.03,beam);
      }
    }
    if(type==='escape'){
      for(const x of [-5,-3.7,3.7,5])for(let y=.4;y<4;y+=.82)cube(environment,x,y,-.7,.86,.79,1.4,wall);
      cube(environment,0,4.2,-.7,10.9,.7,1.4,wall);cube(environment,0,1.65,-1.5,5,3.2,.3,deep);
    }
    if(type==='bot'){
      for(const x of [-4,4]){
        cube(environment,x,.18,-.7,2.2,.35,2,deep);
        cube(environment,x,.62,-.7,.65,.65,.56,beam);
        cube(environment,x,1.12,-.7,.79,.29,.56,wall);
        cube(environment,x,1.12,-.4,.43,.08,.06,accent);
      }
    }
    const grid=new T.GridHelper(28,28,palette.beam,palette.ground);
    grid.position.y=-.15;environment.add(grid);
    for(let i=0;i<10;i++)cube(progress,-4.5+i,.09,2,.73,.1,.25,wall);
    let orbit=0,frame=0,draws=0,time=performance.now();
    function render(){
      frame=0;
      camera.position.set(8*Math.sin(orbit),3.65,8*Math.cos(orbit));
      camera.lookAt(0,1.03,-.25);
      renderer.render(scene,camera);draws++;
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(render);}
    function set(points,completed){
      while(active.children.length)active.remove(active.children[0]);
      progress.children.forEach((m,i)=>{m.material=i<completed?accent:wall;});
      if(points) {
        const range=Math.max(1,...points.map(v=>Math.abs(v.x)+Math.abs(v.y)));
        const end=points[1].x/2;
        const rows=[-.75,.75].map(z=>points.map(v=>new T.Vector3((v.x-end)*5.7/range,.38+Math.abs(v.y)*5.1/range,z)));
        for(const lane of rows){
          for(let i=0;i<3;i++)rod(active,lane[i],lane[(i+1)%3],i===0?accent:beam,.145);
          for(const point of lane){const mesh=new T.Mesh(joint,accent);mesh.position.copy(point);active.add(mesh);}
        }
        for(let i=0;i<3;i++)rod(active,rows[0][i],rows[1][i],accent,.1);
        if(type==='architect')for(const lane of rows)for(const point of lane.slice(0,2))
          rod(active,point,new T.Vector3(point.x,-.12,point.z),beam,.2);
      }
      schedule();
    }
    render();
    return {label:'WebGL 3D model',set,rotate(value){orbit+=value;schedule();},
      metrics(){return {draws,elapsed:performance.now()-time};},
      dispose(){cancelAnimationFrame(frame);[horizontal,hill,joint,bar,grid.geometry].forEach(g=>g.dispose());
        [ground,beam,accent,wall,deep,rock,grid.material].forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();}
    };
  }
  window.VyasaTriangleWorld={create};
})();
