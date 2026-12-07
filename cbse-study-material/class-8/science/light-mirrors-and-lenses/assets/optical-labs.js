(() => {
  "use strict";
  const O=window.VyasaOptics;
  const colours={incident:"#ad5a07",reflected:"#14616c",transmitted:"#275bac",virtual:"#765298",axis:"#526d86",object:"#9f3b5d"};
  const noteKey="vyasa:class8:optics:observations";
  const fmt=n=>Number(n.toFixed(2)).toString();
  const rad=n=>n*Math.PI/180;
  function stored(){
    try {const data=JSON.parse(localStorage.getItem(noteKey)||"[]");return Array.isArray(data)?data:[];}
    catch {return [];}
  }
  function persist(data){
    try {localStorage.setItem(noteKey,JSON.stringify(data));return true;}
    catch {return false;}
  }
  function exportNotes(){
    const href=URL.createObjectURL(new Blob([JSON.stringify(stored(),null,2)],{type:"application/json"}));
    const link=document.createElement("a");link.href=href;link.download="optical-research-observations.json";link.click();
    setTimeout(()=>URL.revokeObjectURL(href),1000);
  }
  function line(ctx,a,b,colour,{dash=false,arrow=false,width=2}={}){
    ctx.lineWidth=width;ctx.strokeStyle=colour;ctx.setLineDash(dash?[5,4]:[]);
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.setLineDash([]);
    if(arrow){
      const theta=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const arrowAt=[.44*a[0]+.56*b[0],.44*a[1]+.56*b[1]];
      ctx.beginPath();ctx.moveTo(...arrowAt);
      for(const sign of [-1,1])ctx.lineTo(arrowAt[0]-8*Math.cos(theta+sign*.48),arrowAt[1]-8*Math.sin(theta+sign*.48));
      ctx.fillStyle=colour;ctx.closePath();ctx.fill();
    }
  }
  function label(ctx,x,y,value,colour="#193752"){
    ctx.font="600 12px system-ui";ctx.textAlign="center";ctx.fillStyle=colour;ctx.fillText(value,x,y);
  }
  function renderCanvas(canvas,draw){
    const w=canvas.clientWidth;
    if(!w)return;
    const h=Math.min(320,Math.max(195,Math.round(w*.42))),dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.height=h+"px";
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    ctx.scale(dpr,dpr);ctx.fillStyle="#edf5fc";ctx.fillRect(0,0,w,h);draw(ctx,w,h);
  }
  function mirrorAngles(ctx,w,h,angle,tilt,guides,guess){
    const model=O.reflectAngle(angle,tilt),centre=[w*.5,h*.55],len=Math.min(w*.32,h*.41);
    const convert=([x,y],scale=1)=>[centre[0]+x*len*scale,centre[1]-y*len*scale];
    line(ctx,convert(model.tangent,-1.4),convert(model.tangent,1.4),colours.axis,{width:5});
    line(ctx,convert(model.incoming,-1),centre,colours.incident,{arrow:true});
    line(ctx,centre,convert(model.outgoing),colours.reflected,{arrow:true});
    if(guides){
      line(ctx,centre,convert(model.normal,1.17),colours.axis,{dash:true});
      label(ctx,...convert(model.normal,1.31),"Normal");
      if(angle>0){
        const start=Math.atan2(-model.normal[1],model.normal[0]);
        for(const s of [-1,1]){
          ctx.beginPath();
          ctx.strokeStyle=colours.axis;ctx.lineWidth=1;
          ctx.arc(...centre,len*.25,Math.min(start,start+s*rad(angle)),Math.max(start,start+s*rad(angle)));
          ctx.stroke();
        }
      }
    }
    if(guess!==null)line(ctx,centre,convert(O.reflectAngle(guess,tilt).outgoing,1.2),colours.virtual,{dash:true,arrow:true});
    label(ctx,w*.5,h-12,"Incident "+angle+"° · reflected "+fmt(model.r)+"° to normal");
  }
  function interfaceView(ctx,w,h,i,r,guides,slabWidth=0,answer=null){
    const interfaceX=w*.46,cy=h*.54,len=Math.min(w*.30,h*.44);
    const across=slabWidth?Math.max(w*.075,Math.min(w*.27,slabWidth*w/52)):w-interfaceX;
    ctx.fillStyle="#d6eaf9";ctx.fillRect(interfaceX,0,across,h);
    line(ctx,[interfaceX,18],[interfaceX,h-27],colours.axis,{width:3});
    if(guides)line(ctx,[14,cy],[w-14,cy],colours.axis,{dash:true});
    const hit=[interfaceX,cy],incoming=[interfaceX-len*Math.cos(rad(i)),cy+len*Math.sin(rad(i))];
    line(ctx,incoming,hit,colours.incident,{arrow:true});
    if(r===null)line(ctx,hit,[interfaceX-len*Math.cos(rad(i)),cy-len*Math.sin(rad(i))],colours.reflected,{arrow:true});
    else if(slabWidth){
      const end=[interfaceX+across,cy-across*Math.tan(rad(r))];
      line(ctx,[interfaceX+across,18],[interfaceX+across,h-27],colours.axis,{width:3});
      line(ctx,hit,end,colours.transmitted,{arrow:true});
      line(ctx,end,[end[0]+len*Math.cos(rad(i)),end[1]-len*Math.sin(rad(i))],colours.transmitted,{arrow:true});
    }else line(ctx,hit,[interfaceX+len*Math.cos(rad(r)),cy-len*Math.sin(rad(r))],colours.transmitted,{arrow:true});
    if(answer!==null)line(ctx,hit,[interfaceX+len*Math.cos(rad(answer)),cy-len*Math.sin(rad(answer))],colours.virtual,{dash:true,arrow:true});
    label(ctx,w*.5,h-9,r===null?"Total internal reflection":"Actual ray path · angles from the normal");
  }
  function rig(ctx,w,h,result,screen,dashed){
    const d=-result.object,virtual=result.kind==="Virtual",active=O.project(result,screen),f=Math.abs(result.f??0);
    const range=Math.max(d+7,f*2+4,Math.min(65,screen+4),Math.min(62,Math.abs(result.distance??0)+5),33);
    const scale=Math.min((w-22)/(range*2),h/15),x0=w*.50,y0=h*.5,p=([x,y])=>[x0+x*scale,y0-y*scale];
    const mirror=O.types[result.type].mirror;
    line(ctx,[12,y0],[w-12,y0],colours.axis,{dash:true});
    ctx.beginPath();
    ctx.strokeStyle="#325770";ctx.lineWidth=4;
    if(result.type==="plane"){ctx.moveTo(x0,32);ctx.lineTo(x0,h-30);}
    else if(mirror){
      const lateral=O.types[result.type].diverging?13:-13;
      ctx.moveTo(x0+lateral,36);ctx.quadraticCurveTo(x0-lateral,y0,x0+lateral,h-35);
    }else{
      const diverging=O.types[result.type].diverging,edge=diverging?10:3,centre=diverging?-4:16;
      ctx.moveTo(x0-edge,36);ctx.quadraticCurveTo(x0-centre,y0,x0-edge,h-35);
      ctx.lineTo(x0+edge,h-35);ctx.quadraticCurveTo(x0+centre,y0,x0+edge,36);ctx.closePath();
    }
    ctx.stroke();
    const endX=range*result.direction;
    for(const ray of O.rayPaths(result)){
      line(ctx,p(ray.start),p(ray.hit),colours.incident,{arrow:true});
      line(ctx,p(ray.hit),p([endX,ray.hit[1]+endX*ray.slope]),mirror?colours.reflected:colours.transmitted,{arrow:true});
      if(dashed&&ray.extension)line(ctx,p(ray.hit),p(ray.extension),colours.virtual,{dash:true});
    }
    function upright(x,height,word,colour){
      const top=p([x,height]);
      if(top[0]<18||top[0]>w-18||top[1]<17||top[1]>h-15)return;
      line(ctx,p([x,0]),top,colour,{width:4});
      label(ctx,top[0],top[1]+(height>=0?-8:17),word,colour);
    }
    upright(result.object,3,"Object",colours.object);
    if(result.image)upright(...result.image,virtual?"Virtual image":"Real image",virtual?colours.virtual:colours.object);
    if(f && p([result.direction*f,0])[0]>17){
      const [x,y]=p([result.direction*f,0]);label(ctx,x,y+17,"F");
    }
    if(p([result.direction*screen,0])[0]>11&&p([result.direction*screen,0])[0]<w-11){
      const [x]=p([result.direction*screen,0]);
      line(ctx,[x,29],[x,h-26],active.sharp?"#144f37":"#8393a9",{width:2,dash:true});label(ctx,x,21,"Screen");
    }
  }
  function ordinaryBundle(ctx,w,h,type,f){
    const mirror=O.types[type].mirror,sign=mirror?-1:1,conv=type==="concaveMirror"||type==="convexLens";
    const divergence=O.types[type].diverging;
    const cx=w*.51,cy=h*.50,half=Math.min(w*.35,h*.56),focal=Math.min(w*.24,Math.max(30,f*w/78));
    line(ctx,[w*.1,cy],[w*.89,cy],colours.axis,{dash:true});
    line(ctx,[cx,22],[cx,h-28],colours.axis,{width:4});
    for(const offset of [-32,0,32]){
      line(ctx,[cx-half,cy+offset],[cx,cy+offset],colours.incident,{arrow:true});
      const slope=conv?-offset/focal:divergence?offset/focal:0;
      line(ctx,[cx,cy+offset],[cx+sign*half,cy+offset+slope*half],mirror?colours.reflected:colours.transmitted,{arrow:true});
      if(divergence)line(ctx,[cx,cy+offset],[cx-sign*focal,cy],colours.virtual,{dash:true});
    }
    if(conv||divergence)label(ctx,cx+sign*focal*(conv?1:-1),cy+16,"F");
    label(ctx,cx,h-9,O.types[type].name);
  }
  const descriptions={
    plane:{classification:"mirror",reading:"A mirror reflects light at its surface."},
    lens:{classification:"transmit",reading:"The convex lens transmits and bends the rays."},
    water:{classification:"transmit",reading:"At an angled water boundary, transmitted rays refract."},
    screen:{classification:"stop",reading:"The opaque card blocks transmission. Some light may reflect or be absorbed."}
  };
  for(const panel of document.querySelectorAll("[data-opt-lab]")){
    const mode=panel.dataset.optLab,form=panel.querySelector("form"),output=panel.querySelector("[data-reading]"),canvas=panel.querySelector("canvas");
    const choice=name=>form.elements.namedItem(name)?.value;
    const numeric=name=>Number(choice(name));
    const checked=name=>form.elements.namedItem(name)?.checked??false;
    const show=(...lines)=>{output.replaceChildren(...lines.map(text=>Object.assign(document.createElement("p"),{textContent:text})));};
    const draw=fn=>renderCanvas(canvas,fn);
    let flipped=false,predictionShown=false,attempted=false,angle3d=.45,bench;
    function render(action=""){
      if(mode==="museum"){
        const exhibit=choice("exhibit"),card=descriptions[exhibit];
        if(action==="check")predictionShown=true;
        show(card.reading,predictionShown?(choice("prediction")===card.classification?"Prediction supported.":"Recheck what happens to transmitted light."):"Make a prediction, then compare with the ray view.");
        if(exhibit==="water")draw((c,w,h)=>interfaceView(c,w,h,35,O.refract(35,1,1.333).angle,true));
        else if(exhibit==="screen")draw((c,w,h)=>{
          line(c,[w*.2,h/2],[w*.56,h/2],colours.incident,{arrow:true});
          line(c,[w*.56,h*.22],[w*.56,h*.78],colours.axis,{width:8});label(c,w*.56,h*.87,"Opaque card");
        });
        else draw((c,w,h)=>ordinaryBundle(c,w,h,exhibit==="plane"?"plane":"convexLens",10));
        return;
      }
      if(mode==="reflection"||mode==="construction"){
        const experiment=choice("experiment");
        if(mode==="construction"){
          const screenMode=experiment==="convexLens"||experiment==="concaveMirror";
          for(const name of ["angle","guides","answer","target"]){
            form.elements.namedItem(name).closest("label").hidden=(name==="target")!==screenMode;
          }
          if(screenMode){
            if(action==="validate")attempted=true;
            const result=O.image(experiment,30,10), target=numeric("target"),screen=O.project(result,target);
            show(O.types[experiment].name+" · object 30 cm from the element · focal distance 10 cm.",
              attempted?(screen.sharp?"Correct. The solid rays meet at the screen.":"The screen misses the ray intersection by "+fmt(screen.error)+" cm."):"Move your proposed screen to the point where actual rays meet.");
            draw((c,w,h)=>rig(c,w,h,result,target,false));
            return;
          }
        }
        const i=numeric("angle"),tilt=numeric("tilt")||0,normal=checked("guides"),onRefraction=experiment==="refraction";
        const expected=onRefraction?O.refract(i,1,1.5).angle:O.reflectAngle(i,tilt).r;
        if(action==="validate")attempted=true;
        const answer=mode==="construction"?numeric("answer"):null;
        show("Incidence "+i+"° · "+(onRefraction?"refraction ":"reflection ")+fmt(expected)+"° from the normal.",mode==="construction"?(attempted?(O.checkAngle(answer,expected)?"Correct within 1°.":"Use the normal and compare the predicted ray with the calculated angle."):"Set the proposed angle, then check the construction."):("Mirror tilt "+tilt+"°. "+(choice("sheet")==="folded"?"The folded extension is outside the plane, so the beam does not trace along it.":"The reflected path lies in the same plane as incidence and the normal.")));
        draw((c,w,h)=>onRefraction?interfaceView(c,w,h,i,expected,normal,0,answer):mirrorAngles(c,w,h,i,tilt,normal,answer));
        return;
      }
      if(mode==="diffuse"){
        const variation=numeric("rough");
        show("Variation in local surface tilt: "+variation+"°. "+(variation?"The individual reflected rays spread.":"The identically oriented normals keep the reflected rays parallel."),"The law i = r applies to each contact point.");
        draw((c,w,h)=>{
          for(let i=0;i<7;i++){
            const cx=w*(i+1)/8,cy=h*.62,a=(i%3-1)*variation;
            const normal=[Math.sin(rad(a)),Math.cos(rad(a))],tangent=[normal[1],-normal[0]],size=Math.min(w/23,19);
            const input=[Math.sin(rad(20)),-Math.cos(rad(20))],output=O.vectorReflection(input,normal);
            line(c,[cx-tangent[0]*size,cy+tangent[1]*size],[cx+tangent[0]*size,cy-tangent[1]*size],colours.axis,{width:4});
            line(c,[cx-input[0]*60,cy+input[1]*60],[cx,cy],colours.incident,{arrow:true});
            line(c,[cx,cy],[cx+output[0]*65,cy-output[1]*65],colours.reflected,{arrow:true});
          }
        });
        return;
      }
      if(mode==="lateral"){
        if(action==="flip")flipped=!flipped;
        const word=choice("word");
        show(flipped?"Viewing the writing from the second orientation.":"Viewing the reflected writing.","The mirror reverses the direction perpendicular to its surface. The changed letter order is an appearance when comparing viewpoints.");
        draw((c,w,h)=>{
          label(c,w/2,35,"Original");
          c.font="bold "+Math.min(43,w/9)+"px system-ui";c.textAlign="center";c.fillStyle=colours.object;c.fillText(word,w/2,h*.42);
          line(c,[22,h*.52],[w-22,h*.52],colours.axis,{dash:true});
          c.save();if(!flipped){c.translate(w,0);c.scale(-1,1);}
          c.fillStyle=colours.virtual;c.fillText(word,w/2,h*.80);c.restore();
        });
        return;
      }
      if(mode==="multiple"){
        const upper=numeric("upper"),lower=numeric("lower"),wedge=numeric("wedge");
        const trace=O.periscope(upper,lower), angle=rad(wedge/2),images=O.wedgeCopies([Math.cos(angle),Math.sin(angle)],wedge);
        show("Periscope: "+trace.reflections+" reflection"+(trace.reflections===1?"":"s")+". "+(trace.reached?"The ray reached the exit.":"The ray missed the exit. Standard alignment is 45° and 45°."),"Mirror pair "+wedge+"° · "+(images.length-1)+" images for the supported symmetric arrangement.");
        draw((c,w,h)=>{
          const f=Math.min(w/12,h/6),p=([x,y])=>[w*.23+x*f,h*.15+y*f];
          for(let i=1;i<trace.points.length;i++)line(c,p(trace.points[i-1]),p(trace.points[i]),i===1?colours.incident:colours.reflected,{arrow:true});
          [[0,upper],[4,lower]].forEach(([y,t])=>{
            const angle=rad(t);line(c,p([-.65*Math.cos(angle),y-.65*Math.sin(angle)]),p([.65*Math.cos(angle),y+.65*Math.sin(angle)]),colours.axis,{width:4});
          });
          for(const [x,y] of images){
            c.beginPath();c.fillStyle=colours.virtual;c.arc(w*.74+x*h*.25,h*.45-y*h*.25,3,0,Math.PI*2);c.fill();
          }
          label(c,w*.74,h-12,"Mirror-pair copies");
        });
        return;
      }
      if(mode==="spherical"){
        const type=choice("element"),f=numeric("focus");
        show(O.types[type].name+". "+(type==="concaveMirror"?"Parallel rays converge in front.":type==="convexMirror"?"Parallel rays diverge. Their dashed extensions meet behind the mirror.":"A reflected parallel bundle remains parallel."),"Near-axis model at focal length magnitude "+f+" cm for curved mirrors.");
        draw((c,w,h)=>ordinaryBundle(c,w,h,type,f));
        return;
      }
      if(mode==="refraction"||mode==="slab"){
        const i=numeric("angle"),first=mode==="slab"?1:O.refractiveIndices[choice("from")],second=mode==="slab"?1.5:O.refractiveIndices[choice("to")];
        const slabWidth=numeric("width")||0,a=mode==="slab"?O.slab(i,first,second,slabWidth):O.refract(i,first,second);
        const lines=["Incidence "+i+"°. "+(a.tir?"Total internal reflection.":"Refraction angle "+fmt(a.angle)+"°. "), "Refractive indices "+first+" and "+second+"."];
        if(a.critical!==null)lines.push("Critical angle: "+fmt(a.critical)+"° for these media.");
        if(mode==="slab")lines.push("Emergent angle "+fmt(a.emergent)+"° · lateral offset "+fmt(a.shift)+" cm.","Near-normal apparent depth in water: "+fmt(O.apparentDepth(numeric("depth")))+" cm.");
        show(...lines);
        draw((c,w,h)=>interfaceView(c,w,h,i,a.angle,checked("guides"),slabWidth));
        return;
      }
      const type=mode==="plane"?"plane":choice("element"),distance=numeric("distance"),focus=numeric("focus")||10,
        screen=numeric("screen")||25,result=O.image(type,distance,focus),projected=O.project(result,screen);
      const outcome=result.image?result.kind+" · "+result.orientation+" · "+result.size+". Image distance "+fmt(Math.abs(result.distance))+" cm on the "+(result.image[0]<0?"left":"right")+" side.": "At the focal distance. The outgoing rays are parallel and there is no finite image.";
      const lines=[O.types[type].name+" · Object distance "+distance+" cm.",outcome];
      if(mode==="plane")lines.push("Object-to-image separation "+(2*distance)+" cm.");
      else if(mode==="convex-mirror"){
        const eye=numeric("eye"),plane=O.fieldOfView(4,eye),convex=O.fieldOfView(4,eye,2*focus);
        lines.push("Angular field model for a 4 cm mirror and eye "+eye+" cm from the vertex: plane "+fmt(plane)+"°, convex "+fmt(convex)+"°.","These fields compare a centred point observer and a spherical or flat reflector of equal width.");
      }
      else lines.push(projected.available?(projected.sharp?"Sharp screen image in the model.":"Screen is "+fmt(projected.error)+" cm from the image plane."):"A screen cannot collect a finite real image in this setting.");
      if(result.mag!==null&&mode!=="plane")lines.push("Signed magnification: "+fmt(result.mag)+".");
      if(mode==="research"){
        if(action==="launch"&&!bench)window.VyasaOpticalBench?.(panel,controller=>{bench=controller;render();});
        if(action==="rotate")angle3d+=.4;
        if(bench)bench({result,angle:angle3d,screen,dashed:checked("dashed")});
        if(action==="save"){
          const note=choice("note").trim();
          const saved=note&&persist([...stored(),{note,type,distance,focus,screen,kind:result.kind}].slice(-50));
          lines.push(saved?"Observation saved in this browser.":"Enter a note and allow local browser storage.");
          if(saved)form.elements.namedItem("note").value="";
        }
        if(action==="clear")persist([]);
        if(action==="export")exportNotes();
        panel.querySelector("[data-notebook]").replaceChildren(...stored().map(row=>Object.assign(document.createElement("li"),{textContent:row.type+" · "+row.distance+" cm · "+row.note})));
      }
      show(...lines);
      draw((c,w,h)=>rig(c,w,h,result,screen,checked("dashed")));
    }
    form.addEventListener("submit",event=>event.preventDefault());
    form.addEventListener("input",event=>{
      if(event.target.type==="textarea")return;
      if(mode==="museum")predictionShown=false;
      if(mode==="construction")attempted=false;
      render();
    });
    form.addEventListener("click",event=>{
      const button=event.target.closest("[data-action]");
      if(button)render(button.dataset.action);
    });
    if("ResizeObserver" in window){
      const observer=new ResizeObserver(()=>render());
      observer.observe(panel);
      window.addEventListener("pagehide",event=>{if(!event.persisted)observer.disconnect();},{once:true});
    }
    render();
  }
})();
