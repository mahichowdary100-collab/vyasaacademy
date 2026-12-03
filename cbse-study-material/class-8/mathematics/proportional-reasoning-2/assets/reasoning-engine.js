(function(root,make){
  "use strict";
  if(typeof module==="object"&&module.exports)module.exports=make(require("../../proportional-reasoning-1/assets/proportion-engine.js"));
  else root.VyasaReasoning=make(root.VyasaProportion);
})(globalThis,P=>{
  "use strict";
  const zero=P.parse(0),one=P.parse(1),num=P.parse;
  const sub=(a,b)=>P.sum(a,P.negate(b));
  const abs=x=>x[0]<0n?P.negate(x):x;
  const add=(...a)=>a.reduce(P.sum,zero);
  function weights(raw,min=2,max=6,allowZero=false){
    const items=String(raw).split(/[,:;]/);
    if(items.length<min||items.length>max)throw new Error("Enter "+min+" to "+max+" values separated by commas.");
    return items.map(x=>P.positive(x,allowZero));
  }
  function simplify(parts){
    const den=parts.reduce((l,[,d])=>l*d/P.hcf(l,d),1n);
    const integers=parts.map(([n,d])=>n*(den/d));
    const g=integers.reduce(P.hcf);
    if(!g)throw new Error("Use at least one positive value.");
    return integers.map(x=>x/g);
  }
  function distribute(parts,amount,mode="total"){
    const sum=add(...parts);
    let units=sum;
    if(mode==="known")units=parts[0];
    if(mode==="difference")units=abs(sub(parts[0],parts[1]));
    if(!units[0])throw new Error("The two shares must have different weights.");
    const scale=P.divide(amount,units);
    return {scale,shares:parts.map(w=>P.multiply(w,scale)),total:P.multiply(sum,scale)};
  }
  function pie(values){
    const total=add(...values);
    if(total[0]<=0n)throw new Error("Enter at least one positive category value.");
    return {total,ratio:simplify(values),parts:values.map(value=>{
      const fraction=P.divide(value,total);
      return {fraction,angle:P.multiply(fraction,num(360)),percent:P.multiply(fraction,num(100))};
    })};
  }
  function timeline(rate,total,elapsed){
    const finish=P.divide(total,rate), time=P.compare(elapsed,finish)<0?elapsed:finish;
    const done=P.multiply(rate,time);
    return {finish,time,done,left:sub(total,done),ratio:P.divide(done,total),remaining:sub(finish,time)};
  }
  function team(times,elapsed){
    const rates=times.map(t=>P.divide(one,t));
    const result=timeline(add(...rates),one,elapsed);
    return {...result,rates,rate:add(...rates),contributions:rates.map(r=>P.multiply(result.time,r))};
  }
  function rf(mapCentimetres,actualKilometres){
    return P.divide(P.convert(actualKilometres,"km","cm"),mapCentimetres);
  }
  return {P,zero,one,add,sub,weights,simplify,distribute,pie,timeline,team,rf};
});
