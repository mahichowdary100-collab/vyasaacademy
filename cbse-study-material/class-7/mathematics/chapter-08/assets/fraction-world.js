(function () {
  'use strict';
  const themes={
    pizza:[0xca9c72,0x734b3a,0xd58c38],
    island:[0x9ed2df,0x2f6969,0xe3be75],
    market:[0xc0d6d9,0x557168,0x6cb46b],
    factory:[0x8ba3b6,0x39485f,0xf2af57],
    treasure:[0xc1a48a,0x6c4f3c,0xe3b44e],
    bot:[0x203957,0x1b3045,0x5ea6f1]
  };
  function fallback(host){
    const canvas=document.createElement('canvas');
    canvas.width=720;canvas.height=340;
    canvas.setAttribute('aria-label','Construction tray and stock quantities.');
    host.append(canvas);
    function set(state){
      const {stock,tray,left}=state;
      window.VyasaFractionModels.draw(canvas,{kind:'bars',items:[
        {label:'Starting stock',value:stock},{label:'Amount in tray',value:tray},{label:'Stock outside tray',value:left}
      ]});
    }
    return {label:'Canvas model',canRotate:false,set,dispose(){canvas.remove();}};
  }

  function create(host,type,quality) {
    const T=window.THREE;
    if(!T||quality==='Canvas')return fallback(host);
    let renderer;
    try { renderer=new T.WebGLRenderer({antialias:quality==='High',powerPreference:'low-power'}); }
    catch(_) { return fallback(host); }
    const width=Math.max(300,Math.min(870,host.clientWidth||720));
    const ratio=quality==='High'?Math.min(1.6,devicePixelRatio):quality==='Low'?.67:Math.min(1,devicePixelRatio);
    renderer.setPixelRatio(ratio);renderer.setSize(width,Math.round(width*.53),false);
    renderer.domElement.setAttribute('aria-label','3D workspace showing real selected pieces.');
    host.append(renderer.domElement);
    const [sky,floor,accent]=themes[type];
    const world=new T.Scene();
    world.background=new T.Color(sky);world.fog=new T.Fog(sky,12,44);
    const camera=new T.PerspectiveCamera(42,1/.53,.1,50);
    const directional=new T.DirectionalLight(0xfff0dc,2.15);
    directional.position.set(-4,12,10);
    world.add(directional,new T.HemisphereLight(0xe8f4ff,0x3d344a,1.7));
    const box=new T.BoxGeometry(1,1,1), cylinder=new T.CylinderGeometry(1,1,1,16);
    const mat=(color,metalness=0,roughness=.68)=>new T.MeshStandardMaterial({color,metalness,roughness});
    const floorMat=mat(floor), worktop=mat(type==='factory'?0x809aae:0x916649,.32,.44);
    const frameMat=mat(type==='bot'?0x3c5875:0x394e57,.35,.5), accentMat=mat(accent,.08,.45);
    const pieceMaterials=[mat(0x7bccaf,.19,.48),mat(0x84b7ee,.18,.37),mat(0xffc278,.15,.42)];
    const parts=new T.Group(), decoration=new T.Group(), indicator=new T.Group();
    world.add(decoration,parts,indicator);
    function mesh(group,g,m,x,y,z,w,h,d){
      const result=new T.Mesh(g,m);result.position.set(x,y,z);result.scale.set(w,h,d);group.add(result);return result;
    }
    function cube(group,m,x,y,z,w,h,d){return mesh(group,box,m,x,y,z,w,h,d);}
    cube(decoration,floorMat,0,-.35,0,33,.35,24);
    cube(decoration,worktop,0,.36,0,8.6,.38,4.4);
    cube(decoration,frameMat,0,.03,0,8.2,.32,4.2);
    cube(decoration,frameMat,-1.9,.6,.21,3.65,.1,3.05);
    cube(decoration,frameMat,1.9,.6,.21,3.65,.1,3.05);
    for(let i=0;i<10;i++)cube(indicator,frameMat,-3.64+i*.81,.63,1.93,.61,.055,.16);
    if(type==='pizza'){
      cube(decoration,worktop,0,1.05,-4.8,6,2.1,1.4);
      cube(decoration,frameMat,0,.92,-3.98,2.15,.83,.11);
      for(const x of [-3.3,-2.5,2.5,3.3])mesh(decoration,cylinder,accentMat,x,.91,-2.7,.29,.5,.29);
    }else if(type==='island'){
      for(let i=0;i<7;i++){
        const x=(i-3)*1.6;
        mesh(decoration,cylinder,worktop,x,1.3,-4.6,.075,2.4,.075);
        const crown=cube(decoration,accentMat,x,2.6,-4.6,.96,.17,.33);crown.rotation.y=i*.91;
      }
      cube(decoration,accentMat,0,-.07,-4.9,16,.11,1.8);
    }else if(type==='market'||type==='factory'){
      for(let i=0;i<6;i++){
        const x=(i-2.5)*1.58;
        cube(decoration,frameMat,x,1.08,-4.6,1.3,2.1,.55);
        for(let j=0;j<3;j++)cube(decoration,accentMat,x,.45+j*.58,-4.12,.84,.22,.42);
      }
    }else if(type==='treasure'){
      for(const x of [-4,-2.6,2.6,4])mesh(decoration,cylinder,worktop,x,1.65,-4.3,.3,3.3,.3);
      cube(decoration,frameMat,0,3.21,-4.3,9,.53,.95);
      cube(decoration,accentMat,0,1.29,-4.1,1.44,.81,.85);
    }else{
      for(const x of [-3,3]){
        cube(decoration,frameMat,x,.48,-3.05,1.25,.9,.95);
        cube(decoration,accentMat,x,1.18,-3.05,.69,.55,.53);
        cube(decoration,pieceMaterials[1],x,1.22,-2.76,.38,.09,.04);
      }
    }
    let angle=0,frame=0;
    function render(){
      frame=0;camera.position.set(7.5*Math.sin(angle),6.75,8*Math.cos(angle));
      camera.lookAt(0,.72,-.55);renderer.render(world,camera);
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(render);}
    function set(state){
      const ratioOf=(value,base)=>{
        if(base.n===0n)return 0;
        return Math.min(1,Math.max(0,Number(value.n)/Number(value.d)/(Number(base.n)/Number(base.d))));
      };
      while(parts.children.length)parts.remove(parts.children[0]);
      const remaining=ratioOf(state.left,state.stock);
      if(remaining>0)cube(parts,pieceMaterials[1],-1.9,.75,.23,3.49*remaining,.21,2.62);
      const fixed=Math.max(5,state.chosen.length);
      state.chosen.slice(0,96).forEach((index,i)=>{
        const across=Math.min(8,fixed), row=Math.floor(i/across), column=i%across;
        const x=.44+column*(2.98/across), z=-1.03+row*.225;
        const shape=type==='pizza'?cylinder:box;
        const part=state.pieces[index];
        const size=Math.min(1,Math.sqrt(Number(part.n)/Number(part.d)));
        mesh(parts,shape,pieceMaterials[index%3],x,.75,z,(1.2+size)/across,.2,.12+size*.08);
      });
      for(let i=0;i<indicator.children.length;i++)indicator.children[i].material=i<state.progress?accentMat:frameMat;
      schedule();
    }
    render();
    return {label:'WebGL 3D model',canRotate:true,set,rotate(delta){angle+=delta;schedule();},
      dispose(){cancelAnimationFrame(frame);[box,cylinder].forEach(g=>g.dispose());[floorMat,worktop,frameMat,accentMat,...pieceMaterials].forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();}};
  }
  window.VyasaFractionWorld={create};
})();
