(function(root) {
  "use strict";
  const temperatures=[0,20,50,70,90];
  const solutes={
    salt:{label:"Sodium chloride",weights:[35,36,37,38,39],formula:"NaCl"},
    sugar:{label:"Sucrose",weights:[180,200,260,320,410],formula:"C12H22O11"},
    soda:{label:"Baking soda",weights:[7,10,14,17,20],formula:"NaHCO3"},
    sand:{label:"Sand (insoluble model)",weights:[0,0,0,0,0],formula:null}
  };
  function valid(value,label,minimum=0) {
    if(typeof value!=="number"||!Number.isFinite(value)||value<minimum)throw new RangeError(label);
    return value;
  }
  function capacityPer100(solute,temp) {
    const entry=solutes[solute];
    if(!entry||!Object.hasOwn(solutes,solute))throw new Error("Select an available solute.");
    valid(temp,"Temperature must be between 0 and 90 °C.");
    if(temp>90)throw new RangeError("Temperature must be between 0 and 90 °C.");
    const next=Math.max(1,temperatures.findIndex(t=>t>=temp));
    const proportion=(temp-temperatures[next-1])/(temperatures[next]-temperatures[next-1]);
    return entry.weights[next-1]+proportion*(entry.weights[next]-entry.weights[next-1]);
  }
  function equilibrium(solute,water,added,temp) {
    valid(water,"Water mass must be positive.",Number.EPSILON);
    valid(added,"Solute mass must be non-negative.");
    const per100=capacityPer100(solute,temp), capacity=water*per100/100;
    const dissolved=Math.min(added,capacity), residue=added-dissolved;
    const status=capacity===0?"Insoluble model":added>=capacity?"Saturated":"Unsaturated";
    return {capacity,per100,dissolved,residue,status,per100Water:100*dissolved/water,massPercent:100*dissolved/(water+dissolved)};
  }
  function timed(solute,water,added,temp,seconds,stir,grain) {
    const atLimit=equilibrium(solute,water,added,temp);
    valid(seconds,"Elapsed time must be non-negative.");
    const k=.033*(1+temp/100)*(stir?1.8:1)*(grain==="fine"?1.7:1);
    const dissolved=atLimit.dissolved*(-Math.expm1(-k*seconds));
    return {...atLimit,dissolved,residue:added-dissolved,eventual:atLimit.dissolved};
  }
  function density(mass,volume) {
    return valid(mass,"Mass must be non-negative.")/valid(volume,"Volume must be positive.",Number.EPSILON);
  }
  function displacement(start,end) {
    valid(start,"Initial reading must be non-negative.");
    valid(end,"Final reading must be at least the initial reading.",start);
    return end-start;
  }
  function floatState(object,liquid) {
    valid(object,"Object density must be non-negative.");
    valid(liquid,"Liquid density must be positive.",Number.EPSILON);
    const ratio=object/liquid;
    return {outcome:Math.abs(ratio-1)<1e-9?"Suspended":ratio<1?"Floats":"Sinks",immersed:Math.min(1,ratio)};
  }
  function saltDensity(water,salt) {
    valid(water,"Water mass must be positive.",Number.EPSILON);
    valid(salt,"Dissolved salt must be non-negative.");
    return density(water+salt,water/.998+.30*salt);
  }
  function gasIndex(temp,pressure) {
    valid(temp,"Temperature must be non-negative.");
    valid(pressure,"Relative gas pressure must be non-negative.");
    return pressure*Math.exp(-.019*(temp-20));
  }
  function crystallise(solute,water,added,temp,remaining,cool) {
    valid(remaining,"Remaining water must be positive.",Number.EPSILON);
    if(remaining>water)throw new RangeError("Remaining water cannot exceed the starting water.");
    const before=equilibrium(solute,water,added,temp);
    const after=equilibrium(solute,remaining,before.dissolved,cool);
    return {initialDissolved:before.dissolved,initialResidue:before.residue,crystals:after.residue,remainingDissolved:after.dissolved,removedWater:water-remaining};
  }
  const api={solutes,temperatures,capacityPer100,equilibrium,timed,density,displacement,floatState,saltDensity,gasIndex,crystallise};
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.VyasaSolutions=api;
})(typeof globalThis==="object"?globalThis:this);
