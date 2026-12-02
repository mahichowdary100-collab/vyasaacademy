(() => {
  "use strict";
  const root = new URL("./", document.currentScript.src);
  const sources = ["earth.webp","moon.webp"];
  const vertex = "attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}";
  const fragment = `
    precision highp float;
    uniform vec2 size, pan, shadows;
    uniform vec3 right, up, toward, lunar, realMoon;
    uniform float view, zoom, rotation, atmosphere, textures;
    uniform sampler2D earthMap, moonMap;
    const float pi=3.14159265;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float hit(vec3 o,vec3 d,vec3 c,float r){
      vec3 q=o-c; float b=dot(q,d), s=b*b-dot(q,q)+r*r;
      return s<0.?999.: -b-sqrt(s);
    }
    vec2 uv(vec3 n,float spin){return vec2(fract(atan(n.z,n.x)/(2.*pi)+.5+spin), .5-asin(clamp(n.y,-1.,1.))/pi);}
    vec3 moonColor(vec3 n){
      vec3 f=normalize(-realMoon);
      vec3 side=normalize(cross(f,vec3(0.,1.,0.)));
      vec3 local=vec3(dot(n,f),n.y,dot(n,side));
      float terrain=texture2D(moonMap,uv(local,0.)).r;
      float fallback=.46+.19*sin(22.*n.y+2.*cos(12.*n.z))*.3;
      terrain=mix(fallback,terrain,textures);
      float diffuse=max(0.,dot(n,vec3(-1.,0.,0.)));
      float offset=length(realMoon.yz+n.yz*1737.);
      float tint=realMoon.x>0.?1.-smoothstep(shadows.x-35.,shadows.x+35.,offset):0.;
      float daylight=realMoon.x>0.?smoothstep(shadows.x,shadows.y,offset):1.;
      vec3 neutral=vec3(.93,.9,.85)*(.7*pow(diffuse,.55)*daylight+.026);
      vec3 copper=mix(vec3(.52,.205,.105),vec3(.27,.071,.040),atmosphere);
      return (neutral+copper*tint)*(.24+terrain*1.23);
    }
    void main(){
      vec2 pixel=gl_FragCoord.xy;
      vec2 q=(pixel-.5*size)/size.y;
      vec2 starCell=floor(pixel/3.);
      float star=step(.9975,hash(starCell))*hash(starCell+5.)*(1.-min(1.,length(fract(pixel/3.)-.5)*1.5));
      vec3 color=vec3(.019,.03,.067)+vec3(.026,.036,.073)*max(0.,1.-length(q)*.8)+star*vec3(.56,.61,.72);
      vec3 o,d; vec3 sc=vec3(-3.38,0.,0.),ec=vec3(-.76,0.,0.),mc=lunar;
      float sr=.85,er=.61,mr=.3;
      if(view>0.5){
        vec3 observer=normalize(-realMoon);
        vec3 horizontal=normalize(cross(observer,vec3(0.,1.,0.)));
        vec3 vertical=cross(horizontal,observer);
        o=observer*8.+(horizontal*q.x+vertical*q.y)*2.55/zoom;
        d=-observer;mc=vec3(0.);mr=.85;sc.x=30.;ec.x=30.;sr=.001;er=.001;
      }else{
        o=toward*9.+(right*(q.x-pan.x)+up*(q.y-pan.y))*3.5/zoom;
        d=-toward;
      }
      float s=hit(o,d,sc,sr),e=hit(o,d,ec,er),m=hit(o,d,mc,mr);
      float halo=max(0.,1.-length(cross(o-sc,d))/(sr*2.65));
      if(view<.5)color+=pow(halo,3.)*vec3(.64,.25,.055);
      if(s<e&&s<m){
        vec3 n=normalize(o+d*s-sc);
        float grain=sin(n.x*76.+rotation*62.)*sin(n.y*89.+sin(n.z*94.));
        color=vec3(1.,.55,.16)*(.89+.14*grain)+vec3(.15,.12,.02)*max(0.,dot(n,-d));
      }else if(e<m&&e<999.){
        vec3 n=normalize(o+d*e-ec);
        vec3 map=texture2D(earthMap,uv(n,rotation)).rgb;
        vec3 earth=mix(vec3(.12,.34,.54),map,textures);
        float daylight=pow(max(0.,-n.x),.62);
        float cloud=smoothstep(.43,.79,sin(27.*n.y+6.*sin(n.z*7.+rotation*9.))*.4+sin(34.*n.z+rotation*15.)*.28+.2);
        color=mix(earth,vec3(.82,.9,.96),cloud*.36)*(.058+daylight*.95);
        color+=vec3(.09,.27,.48)*pow(1.-max(0.,dot(n,-d)),3.)*(.24+daylight*.76);
      }else if(m<999.){
        color=moonColor(normalize(o+d*m-mc));
      }
      gl_FragColor=vec4(color,1.);
    }`;
  function shader(gl,type,source) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  function gpu(update) {
    if(new URLSearchParams(location.search).has("canvas")) return null;
    const canvas=document.createElement("canvas");
    const gl=canvas.getContext("webgl",{alpha:false, antialias:false, preserveDrawingBuffer:true});
    if(!gl)return null;
    canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();update();});
    canvas.addEventListener("webglcontextrestored",()=>update(true));
    const program=gl.createProgram();
    gl.attachShader(program,shader(gl,gl.VERTEX_SHADER,vertex));
    gl.attachShader(program,shader(gl,gl.FRAGMENT_SHADER,fragment));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(program,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const nameList="size pan shadows right up toward lunar realMoon view zoom rotation atmosphere textures earthMap moonMap".split(" ");
    const u=Object.fromEntries(nameList.map(name=>[name,gl.getUniformLocation(program,name)]));
    let loaded=0;
    sources.forEach((file,index)=>{
      const texture=gl.createTexture();
      const bind=()=>{gl.activeTexture(gl.TEXTURE0+index);gl.bindTexture(gl.TEXTURE_2D,texture);};
      bind();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([120,120,120,255]));
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      const image=new Image();image.onload=()=>{
        bind();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);loaded++;
        update();
      };image.src=new URL("assets/"+file,root).href;
      gl.uniform1i(index?u.moonMap:u.earthMap,index);
    });
    return (width,height,state,settings,basis,moon)=>{
      if(gl.isContextLost())return null;
      const w=Math.min(width,1400),h=Math.round(w*height/width);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
      gl.uniform2f(u.size,w,h);gl.uniform2fv(u.pan,settings.pan);
      gl.uniform2f(u.shadows,state.shadow.umbra,state.shadow.penumbra);
      gl.uniform3fv(u.right,basis[0]);gl.uniform3fv(u.up,basis[1]);gl.uniform3fv(u.toward,basis[2]);
      gl.uniform3fv(u.lunar,moon);gl.uniform3f(u.realMoon,state.x,state.z,state.y);
      gl.uniform1f(u.view,settings.view==="observer"?1:0);
      gl.uniform1f(u.zoom,settings.zoom);gl.uniform1f(u.rotation,state.minutes/1440);
      gl.uniform1f(u.atmosphere,settings.air/2);gl.uniform1f(u.textures,loaded===2?1:0);
      gl.drawArrays(gl.TRIANGLES,0,3);return canvas;
    };
  }
  const dot=(a,b)=>a.reduce((acc,v,i)=>acc+v*b[i],0);
  function camera(settings){
    const yaw=settings.view==="space"?settings.yaw:0;
    const pitch=settings.view==="top"?Math.PI/2:settings.view==="space"?settings.pitch:0;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    return [[cy,0,-sy],[-sy*sp,cp,-cy*sp],[sy*cp,sp,cy*cp]];
  }
  const palette={none:"#e6dfd0",penumbral:"#c1aa92",partial:"#98826c",total:"#b65f39"};
  let nearMoon=null;
  function makeRenderer(canvas,change,forceFallback=false){
    const ctx=canvas.getContext("2d");
    let backend, attempted=false;
    const image=new Image();image.onload=()=>{nearMoon=image;change();};
    image.src=new URL("assets/moon-disc.webp",root).href;
    let status="";
    function title(string,x,y,color="#e6ebfa",size=14){
      ctx.fillStyle=color;ctx.font="600 "+size+"px system-ui";ctx.textAlign="center";ctx.fillText(string,x,y);
    }
    function circle(x,y,r,fill){
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
    }
    function shading(x,y,r,bright,dark){
      const g=ctx.createRadialGradient(x-.31*r,y-.25*r,.04*r,x,y,r);
      g.addColorStop(0,bright);g.addColorStop(1,dark);circle(x,y,r,g);
    }
    function overview(w,h,state,s,project,points) {
      if(s.shadow){
        const ratio=38/s.lunarDistance, farDistance=s.lunarDistance*1.25;
        const shadow=window.AstronomyGeometry.earthShadow(farDistance,6371,696340,s.solarDistance);
        for(const [radius,color] of [[shadow.penumbra,"rgba(91,150,222,.16)"],[shadow.umbra,"rgba(43,70,127,.28)"]]){
          const start=6371*ratio,end=radius*ratio;
          const vertical=[0,start*Math.cos(s.view==="top"?Math.PI/2:s.pitch),start*Math.sin(s.view==="top"?Math.PI/2:s.pitch)];
          const slice=[0,end*Math.cos(s.view==="top"?Math.PI/2:s.pitch),end*Math.sin(s.view==="top"?Math.PI/2:s.pitch)];
          const vertices=[[-.76,vertical[1],vertical[2]],[2.8,slice[1],slice[2]],[2.8,-slice[1],-slice[2]],[-.76,-vertical[1],-vertical[2]]].map(project);
          ctx.beginPath();vertices.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();
        }
      }
      if(s.path){
        ctx.save();ctx.setLineDash([5,7]);ctx.strokeStyle="#537da8";ctx.beginPath();
        const tilt=s.incline*Math.PI/180, node=(s.node-s.bearing)*Math.PI/180;
        for(let i=0;i<=120;i++){
          const a=i*Math.PI/60,c=Math.cos(a),d=Math.sin(a);
          const [x,y]=project([-.76+2.85*(c*Math.cos(node)-d*Math.cos(tilt)*Math.sin(node)),d*Math.sin(tilt)*38,(c*Math.sin(node)+d*Math.cos(tilt)*Math.cos(node))*38]);
          if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
        }
        ctx.stroke();ctx.restore();
      }
      if(s.planes){
        const [x,y]=project([-.76,0,0]),[z,t]=project([2.76,0,0]);
        ctx.strokeStyle="#b69a71";ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(z,t);ctx.stroke();
        title("Earth orbit plane",Math.min(w-90,z),t+23,"#e7bd81",12);
        const node=(s.node-s.bearing)*Math.PI/180;
        for(const [sign,name] of [[1,"Ascending node"],[-1,"Descending node"]]){
          const [nx,ny]=project([-.76+2.85*sign*Math.cos(node),0,38*sign*Math.sin(node)]);
          if(nx>25&&nx<w-25&&ny>25&&ny<h-25){circle(nx,ny,4,"#f3ce86");title(name,nx,ny-10,"#e7bd81",11);}
        }
      }
      if(s.labels)points.forEach(([x,y,r,name])=>{
        if(x>15&&x<w-15)title(name,x,Math.min(h-10,y+r+22));
      });
    }
    return (state,s)=>{
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const density=Math.min(1.8,devicePixelRatio||1);
      if(canvas.width!==Math.round(w*density)||canvas.height!==Math.round(h*density)){canvas.width=Math.round(w*density);canvas.height=Math.round(h*density);}
      ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
      const basis=camera(s), physical=s.lunarDistance;
      const moon=[-.76+(state.x>=0?2.85:2.0)*state.x/physical,38*state.z/physical,38*state.y/physical];
      const project=point=>[w/2+h*(dot(point,basis[0])*s.zoom/3.5+s.pan[0]),h/2-h*(dot(point,basis[1])*s.zoom/3.5+s.pan[1])];
      const scale=h*s.zoom/3.5;
      const points=[[...project([-3.38,0,0]),.85*scale,"Sun"],[...project([-.76,0,0]),.61*scale,"Earth"],[...project(moon),.30*scale,"Moon"]];
      const special=["moon","scale"].includes(s.view);
      if(!attempted&&!special){
        attempted=true;
        if(!forceFallback){try{backend=gpu(reset=>{if(reset){backend=null;attempted=false;}change();});}catch{/* Canvas is available on more devices. */}}
      }
      const layer=!special&&backend?.(canvas.width,canvas.height,state,s,basis,moon);
      const mode=layer?"WebGL":special?"Canvas diagram":"Canvas fallback";
      if(status!==mode){status=mode;canvas.dataset.renderer=mode;}
      if(layer)ctx.drawImage(layer,0,0,w,h);
      else {
        ctx.fillStyle="#080f23";ctx.fillRect(0,0,w,h);
        for(let i=0;i<65;i++)circle((i*79.27)%w,(i*43.71)%h,i%13===0?1.2:.55,"#7584a6");
        if(s.view==="observer"){
          const r=Math.min(w*.34,h*.36)*s.zoom,cx=w/2,cy=h/2;
          shading(cx,cy,r,palette[state.type],"#292339");
          if(nearMoon){
            ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
            const textureR=r/.908;
            ctx.drawImage(nearMoon,cx-textureR,cy-textureR,textureR*2,textureR*2);
            if(state.lit<.998){
              const shadedRight=state.y>=0;
              ctx.fillStyle="rgba(5,9,22,.94)";
              for(let dy=-r;dy<=r;dy++){
                const x=Math.sqrt(Math.max(0,r*r-dy*dy)), terminator=x*(2*state.lit-1);
                if(shadedRight)ctx.fillRect(cx+terminator,cy+dy,x-terminator,1.2);
                else ctx.fillRect(cx-x,cy+dy,x-terminator,1.2);
              }
            }
            if(state.x>0&&state.offset<state.shadow.penumbra+1737){
              const offsetX=state.y/1737*r,offsetY=state.z/1737*r;
              const shadowX=cx+offsetX,shadowY=cy+offsetY;
              circle(shadowX,shadowY,state.shadow.penumbra/1737*r,"rgba(16,17,43,.29)");
              const alpha=[.62,.71,.81][s.air];
              circle(shadowX,shadowY,state.shadow.umbra/1737*r,"rgba(124,43,21,"+alpha+")");
            }
            ctx.restore();
          }
        } else if(s.view==="moon"){
          const scale=Math.min(w*.17,h*.17)/.95;
          const sunRadius=Math.asin(696340/(s.solarDistance+state.x))*180/Math.PI;
          const earthRadius=Math.asin(6371/s.lunarDistance)*180/Math.PI;
          circle(w*.46,h*.47,scale*sunRadius,"#f9bd61");
          const separation=Math.atan2(state.offset,state.x)*180/Math.PI;
          const x=w*.46+scale*separation;
          if(x-scale*earthRadius<w){
            shading(x,h*.47,scale*earthRadius,"#1a2b49","#080a17");
            if(state.type==="total"){
              ctx.strokeStyle="#d27d50";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,h*.47,scale*earthRadius,0,2*Math.PI);ctx.stroke();
            }
            title("Earth crosses the Sun from the Moon",w/2,h-24);
          }else title("Earth is outside this Sun-facing field",w/2,h-24);
        } else if(s.view==="scale"){
          const r=Math.min(w*.24,h*.27),c=w*.32, y=h*.47;
          shading(c,y,r,"#ffc04f","#9b401d");
          circle(w*.69,y,r*6371/696340,"#76c6dd");
          circle(w*.84,y,r*1737/696340,"#d4c7be");
          title("Sun",c,h*.83);title("Earth",w*.69,h*.83);title("Moon",w*.84,h*.83);
        } else {
          points.forEach(([x,y,r],i)=>shading(x,y,r,["#ffc44f","#62aabe",palette[state.type]][i],["#922b1c","#0c1537","#242230"][i]));
        }
      }
      if(!special&&s.view!=="observer")overview(w,h,state,s,project,points);
      if(s.view==="observer"&&s.labels)title("Earth observer · north up",w/2,h-20);
    };
  }
  window.LunarLabRender=makeRenderer;
})();
