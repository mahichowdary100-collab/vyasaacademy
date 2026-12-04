(function(root){
  "use strict";
  const label="Illustrative simulated data";
  function validate(values,factors){
    if(values.length!==factors.length||values.some((v,i)=>!Number.isInteger(v)||v<0||v>=factors[i].length-1))throw new Error("Choose a valid setting for every factor.");
  }
  function fair(a,b,target,factors){
    validate(a,factors);validate(b,factors);
    if(!Number.isInteger(target)||target<0||target>=factors.length)throw new Error("Choose an investigation factor.");
    const changed=a.map((v,i)=>v!==b[i]?i:-1).filter(i=>i>=0);
    return {fair:changed.length===1&&changed[0]===target,changed:changed.map(i=>factors[i][0])};
  }
  function locked(a,b,target,factors){
    validate(a,factors);validate(b,factors);
    return b.map((v,i)=>i===target?v:a[i]);
  }
  function simulate(key,v,trial,factors){
    validate(v,factors);
    if(!Number.isInteger(trial)||trial<1||trial>12)throw new Error("Run between one and twelve paired trials.");
    const hash=v.reduce((s,n,i)=>s+n*(i+3),0);
    const wobble=(trial*19+hash*11)%7-3;
    const rules={
      "fair-test":()=>25+14*v[0]-5*v[1]+2*v[2]+wobble,
      ramp:()=>25+14*v[0]-5*v[1]+2*v[2]+wobble,
      plant:()=>Math.max(0,2+2*v[0]+v[1]-v[2]+wobble/4),
      dissolve:()=>Math.max(1,22-4*v[0]-3*v[1]+3*v[2]+wobble),
      repeats:()=>24+5*v[0]+2*v[1]+wobble,
      research:()=>Math.max(0,11-2*v[0]+4*v[1]+3*v[2]+wobble)
    };
    if(key==="puri"){
      const puff=(trial*7+hash*5)%13 > 1+v[4]+v[0];
      return {value:puff?Math.max(1,8+2*v[0]+v[1]+v[3]+wobble):null,notes:puff?
        "Puffed · illustrative walls "+(2+v[0])+" and "+(3+v[0]+v[2])+" mm":"Did not puff within the simulation window",label};
    }
    if(!Object.hasOwn(rules,key))throw new Error("Unknown simulation.");
    return {value:rules[key](),notes:"Observed in the illustrative model",label};
  }
  const meters={
    ruler:{name:"Ruler",unit:"cm",min:0,max:20,start:5,step:1},
    cylinder:{name:"Measuring cylinder",unit:"mL",min:0,max:100,start:40,step:10},
    thermometer:{name:"Thermometer",unit:"°C",min:0,max:50,start:20,step:5},
    stopwatch:{name:"Stopwatch",unit:"s",min:0,max:60,start:20,step:5},
    balance:{name:"Electronic balance",unit:"g",min:0,max:100,start:25,step:5},
    spring:{name:"Spring balance",unit:"N",min:0,max:10,start:3,step:1}
  };
  function measure(name,index){
    const m=meters[name];
    if(!m||!Number.isInteger(index)||index<0)throw new Error("Select a valid instrument sample.");
    return {...m,value:m.start+(index%4)*m.step};
  }
  const agrees=(meter,input)=>typeof input==="number"&&Number.isFinite(input)&&Math.abs(meter.value-input)<1e-8;
  const api={label,fair,locked,simulate,measure,agrees};
  if(typeof module==="object"&&module.exports)module.exports=api;else root.VyasaInquiry=api;
})(globalThis);
