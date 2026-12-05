(function(root){
  "use strict";
  function number(x,min,max,label){
    if(!Number.isFinite(x)||x<min||x>max)throw new RangeError(label);
    return x;
  }
  function vector(magnitude,degrees){
    const rad=number(degrees,-360,360,"Direction")*Math.PI/180;
    number(magnitude,0,500,"Force");
    return {x:magnitude*Math.cos(rad),y:magnitude*Math.sin(rad)};
  }
  function resultant(vectors){
    const x=vectors.reduce((sum,v)=>sum+v.x,0),y=vectors.reduce((sum,v)=>sum+v.y,0);
    const magnitude=Math.hypot(x,y);
    return {x:Math.abs(x)<1e-10?0:x,y:Math.abs(y)<1e-10?0:y,
      magnitude:magnitude<1e-10?0:magnitude,direction:magnitude<1e-10?null:(Math.atan2(y,x)*180/Math.PI+360)%360};
  }
  function track({force,mass,muStatic,muKinetic,initial,time,g=9.8}){
    number(force,-500,500,"Applied force");number(mass,.1,100,"Mass");
    number(muStatic,0,1.5,"Static coefficient");number(muKinetic,0,muStatic,"Kinetic coefficient");
    number(initial,-40,40,"Initial speed");number(time,0,60,"Model time");number(g,.1,30,"Gravity");
    const normal=mass*g, limit=muStatic*normal, resistance=muKinetic*normal;
    const rest=seconds=>{
      if(Math.abs(force)<=limit)return {position:0,speed:0,acceleration:0,friction:-force,mode:"Static"};
      const friction=-Math.sign(force)*resistance, acceleration=(force+friction)/mass;
      return {position:.5*acceleration*seconds**2,speed:acceleration*seconds,acceleration,friction,mode:"Sliding"};
    };
    if(!initial)return rest(time);
    const friction=-Math.sign(initial)*resistance, acceleration=(force+friction)/mass;
    const stop=initial*acceleration<0?-initial/acceleration:Infinity;
    if(stop<=time){
      const again=rest(time-stop);
      again.position+=initial*stop+.5*acceleration*stop**2;
      return again;
    }
    return {position:initial*time+.5*acceleration*time**2,speed:initial+acceleration*time,acceleration,friction,mode:"Sliding"};
  }
  function brake(speed,grip,g=9.8){
    number(speed,0,40,"Starting speed");number(grip,.005,1.5,"Grip");number(g,.1,30,"Gravity");
    return {time:speed/(grip*g),distance:speed**2/(2*grip*g)};
  }
  function deform(force,stiffness,elasticLimit){
    number(force,0,150,"Load");number(stiffness,10,1000,"Stiffness");number(elasticLimit,1,100,"Elastic limit");
    const permanent=Math.max(0,force-elasticLimit)*.35/stiffness;
    return {extension:Math.min(force,elasticLimit)/stiffness+permanent,permanent};
  }
  function charge(signA,signB,separation){
    number(separation,1,12,"Separation");
    if(![-1,0,1].includes(signA)||![-1,0,1].includes(signB))throw new RangeError("Charges");
    if(!signA&&!signB)return {type:"No interaction in this model",strength:0};
    if(!signA||!signB)return {type:"Attracts by polarisation",strength:.4/separation**4};
    return {type:signA===signB?"Repels":"Attracts",strength:1/separation**2};
  }
  function magnet(poleA,poleB,separation){
    number(separation,1,12,"Separation");
    if(!["N","S"].includes(poleA)||!["N","S","iron","wood"].includes(poleB))throw new RangeError("Magnet configuration");
    if(poleB==="wood")return {type:"No attraction in this model",strength:0};
    return {type:poleA===poleB?"Repels":"Attracts",strength:(poleB==="iron"?.6:1)/separation**3};
  }
  function fall({height,initial,mass,g,drag,time}){
    number(height,0,100,"Height");number(initial,-20,20,"Initial vertical velocity");
    number(mass,.1,100,"Mass");number(g,.1,30,"Gravity");number(drag,0,2,"Drag");number(time,0,15,"Time");
    if(!drag){
      const landing=(initial+Math.sqrt(initial**2+2*g*height))/g;
      const t=Math.min(time,landing);
      const hit=time>=landing;
      return {height:Math.max(0,height+initial*t-g*t*t/2),velocity:hit?0:initial-g*t,weight:mass*g,dragForce:0,hit};
    }
    let y=height,v=initial,t=0,hit=false;
    while(t<time&&!hit){
      const dt=Math.min(.0125,time-t,.25*mass/(drag*Math.max(.1,Math.abs(v))));
      const resistance=-drag*v*Math.abs(v);
      const a=-g+resistance/mass;
      y+=v*dt+.5*a*dt*dt;
      v+=a*dt;
      t+=dt;
      if(y<=0){y=0;v=0;hit=true;}
    }
    return {height:y,velocity:v,weight:mass*g,dragForce:hit?0:-drag*v*Math.abs(v),hit};
  }
  function spring(mass,g,least=.2,max=10){
    number(mass,0,100,"Mass");number(g,.1,30,"Gravity");
    const weight=mass*g;
    return {weight,reading:weight>max?null:Math.round(weight/least)*least,max,least};
  }
  function float(modelDensity,fluidDensity,volume,g){
    number(modelDensity,20,9000,"Object density");number(fluidDensity,20,3000,"Fluid density");
    number(volume,.0001,.1,"Volume");number(g,.1,30,"Gravity");
    const fraction=Math.min(1,modelDensity/fluidDensity), weight=modelDensity*volume*g;
    const state=modelDensity<fluidDensity?"Floats":modelDensity===fluidDensity?"Neutral in this model":"Sinks";
    return {fraction,weight,buoyancy:fluidDensity*volume*fraction*g,state};
  }
  const api={vector,resultant,track,brake,deform,charge,magnet,fall,spring,float};
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.VyasaForces=api;
})(globalThis);
