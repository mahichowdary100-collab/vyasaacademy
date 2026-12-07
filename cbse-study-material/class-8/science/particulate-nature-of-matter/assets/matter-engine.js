(function(root){
  "use strict";
  function range(x,min,max,label){
    if(!Number.isFinite(x)||x<min||x>max)throw new RangeError(label);
    return x;
  }
  function thermal(celsius){
    return Math.sqrt((273.15+range(celsius,-100,500,"Temperature"))/293.15);
  }
  function gas(volume,celsius,count=24){
    range(volume,.25,1.5,"Relative volume");range(count,1,100,"Particle count");
    return {count,volume,pressure:(count/24)*thermal(celsius)**2/volume,
      spacing:Math.cbrt(volume*24/count),relativeSpeed:thermal(celsius)};
  }
  function reflect(value,lo,hi){
    const length=hi-lo, p=((value-lo)%(2*length)+2*length)%(2*length);
    return lo+(p>length?2*length-p:p);
  }
  function positions(state,celsius,time,volume=1,count=24){
    if(!["solid","liquid","gas"].includes(state)||!Number.isInteger(count))throw new RangeError("Particle model");
    range(count,1,64,"Particle count");range(time,0,600,"Time");range(volume,.25,1.5,"Relative volume");
    const rate=thermal(celsius), t=time*rate;
    const width=state==="gas"?.8*volume**(1/3):.59;
    return Array.from({length:count},(_,i)=>{
      const x=(i%4+.5)/4,y=(Math.floor(i/4)%3+.5)/3,z=(Math.floor(i/12)+.5)/Math.ceil(count/12);
      if(state==="solid")return [
        .21+.58*x+Math.sin(t*4.5+i)*.012*rate,
        .23+.37*y+Math.sin(t*3.8+i*2)*.008*rate,
        .20+.60*z+Math.cos(t*4.2+i)*.013*rate];
      if(state==="liquid")return [
        reflect(.21+.58*x+Math.sin(i*13+t*.58)*.14,.15,.85),
        reflect(.12+.35*y+Math.cos(i*9+t*.72)*.05,.1,.52),
        reflect(.21+.58*z+Math.sin(t*.55+i*7)*.18,.13,.86)];
      const lo=(1-width)/2,hi=1-lo;
      return [reflect(.15+.7*x+t*.093*Math.sin(i+1),lo,hi),
        reflect(.15+.7*y+t*.115*Math.cos(i+2),lo,hi),
        reflect(.15+.7*z+t*.101*Math.sin(i+3),lo,hi)];
    });
  }
  function diffusion(kind,celsius,steps,dose=10){
    if(!["liquid","gas"].includes(kind)||!Number.isInteger(steps))throw new RangeError("Diffusion model");
    range(steps,0,320,"Diffusion steps");range(dose,.5,100,"Tracer units");
    const cells=12, speed=Math.min(.46,(kind==="gas"?.29:.15)*thermal(celsius)**3);
    let v=Array(cells).fill(0);v[0]=dose;
    for(let t=0;t<steps;t++)v=v.map((x,i)=>x+speed*((v[i-1]??x)-2*x+(v[i+1]??x)));
    const mean=dose/cells;
    return {bins:v,total:v.reduce((a,b)=>a+b,0),mixing:Math.max(0,1-v.reduce((a,b)=>a+Math.abs(b-mean),0)/(2*dose*(1-1/cells)))};
  }
  function dissolving(water,sugar,progress){
    range(water,10,400,"Water");range(sugar,0,70,"Sugar");range(progress,0,1,"Fraction dispersed");
    return {water,sugar,dispersed:sugar*progress,residue:sugar*(1-progress),mass:water+sugar,
      apparent:water+sugar*(.82-.22*progress)};
  }
  function interaction(distance){
    const u=1/range(distance,.8,3.2,"Relative separation");
    const force=24*(2*u**13-u**7);
    return {force,type:Math.abs(force)<.08?"Very weak":force>0?"Repulsion dominates":"Attraction dominates"};
  }
  function stateEnergy(energy){
    range(energy,0,3100,"Heat input");
    if(energy<42)return {phase:"Solid",temperature:-20+energy/2.1,fraction:0};
    if(energy<376)return {phase:"Solid + liquid",temperature:0,fraction:(energy-42)/334};
    if(energy<794)return {phase:"Liquid",temperature:(energy-376)/4.18,fraction:0};
    if(energy<3051)return {phase:"Liquid + gas",temperature:100,fraction:(energy-794)/2257};
    return {phase:"Gas",temperature:100+(energy-3051)/2,fraction:1};
  }
  function evaporation(area,humidity,airflow,celsius){
    range(area,.1,3,"Relative area");range(humidity,0,100,"Humidity");range(airflow,0,3,"Airflow");
    const rate=area*(1-humidity/100)*(1+.45*airflow)*thermal(celsius)**4;
    return {rate,cooling:rate*.65};
  }
  function conservation(liquid,escaped,sealed){
    range(liquid,0,250,"Initial mass");range(escaped,0,liquid,"Transformed mass");
    return {liquid:liquid-escaped,vapour:sealed?escaped:0,escaped:sealed?0:escaped,total:sealed?liquid:liquid-escaped};
  }
  const api={thermal,gas,positions,diffusion,dissolving,interaction,stateEnergy,evaporation,conservation};
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.VyasaMatter=api;
})(globalThis);
