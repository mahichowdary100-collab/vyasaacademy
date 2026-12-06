(function(root){
  "use strict";
  const forces=typeof module==="object"&&module.exports?require("../../exploring-forces/assets/forces-engine.js"):root.VyasaForces;
  const G=9.81;
  function bound(value,min,max,label){
    if(!Number.isFinite(value)||value<min||value>max)throw new RangeError(label);
    return value;
  }
  function pressure(force,area){
    return bound(force,0,1e6,"Normal force")/bound(area,.0001,50,"Positive contact area");
  }
  function liquid(density,depth,baseArea=1){
    const gauge=bound(density,1,1500,"Liquid density")*G*bound(depth,0,100,"Liquid depth");
    return {gauge,baseForce:gauge*bound(baseArea,.001,50,"Base area")};
  }
  function jet(waterLevel,outletHeight){
    const depth=bound(waterLevel,0,4,"Water level")-bound(outletHeight,0,4,"Outlet height");
    if(depth<=0)return {active:false,head:0,speed:0,range:0};
    const speed=Math.sqrt(2*G*depth);
    return {active:true,head:depth,speed,range:speed*Math.sqrt(2*outletHeight/G)};
  }
  function airAt(altitude){
    return 101325*Math.exp(-bound(altitude,0,10000,"Altitude")/8400);
  }
  function seal(area,gap,sealed){
    bound(gap,0,100,"Pressure difference in kPa");
    return {difference:sealed?gap:0,force:pressure(sealed?gap*1000:0,1)*bound(area,.0001,.2,"Seal area")};
  }
  function breeze(land,water){
    const difference=bound(land,-10,55,"Land temperature")-bound(water,-10,55,"Water temperature");
    return {difference,name:difference>0?"Sea breeze":difference<0?"Land breeze":"No thermal preference",towards:difference>0?"land":difference<0?"sea":null};
  }
  function flow(left,right,distance){
    const drop=bound(left,850,1100,"Left pressure")-bound(right,850,1100,"Right pressure");
    const gradient=drop/bound(distance,1,1000,"Distance");
    const arrow=forces.resultant([forces.vector(Math.abs(gradient),gradient<0?180:0)]);
    return {drop,gradient,arrow,direction:gradient>0?"Left to right":gradient<0?"Right to left":"No pressure-driven preference"};
  }
  function storm(moisture,lift,step){
    bound(moisture,0,100,"Model moisture");bound(lift,0,100,"Model lift");
    if(!Number.isInteger(step))throw new RangeError("Model time stage");
    bound(step,0,4,"Model time stage");
    const supports=moisture>=55&&lift>=55;
    const phases=["Warm moist air near the surface","Air rises and cools","Condensation builds the cloud","Deep cloud with strong air currents","Charge separation and a possible thunderstorm"];
    const index=step===0?0:supports?step:Math.min(step,1);
    return {index,supports,text:!supports&&step>1?"This model lacks enough moisture or lift to sustain a deep storm cloud.":phases[index]};
  }
  function sound(delay){
    return bound(delay,0,30,"Simulated sound delay")*343/1000;
  }
  function cyclone({water,moisture,shear,latitude,surface,stage}){
    bound(water,18,36,"Sea temperature");bound(moisture,0,100,"Moisture");bound(shear,0,70,"Model shear");
    bound(latitude,-45,45,"Latitude");bound(stage,0,4,"Stage");
    if(!Number.isInteger(stage)||!["ocean","land"].includes(surface))throw new RangeError("Model stage or surface");
    const rotation=latitude>=5?"Counterclockwise":latitude<=-5?"Clockwise":"Too close to the equator in this model";
    const favourable=water>=26.5&&moisture>=60&&shear<=24&&Math.abs(latitude)>=5;
    const names=["Tropical disturbance","Moist air repeatedly rises","Rotating low begins to organise","Organised tropical storm","Mature teaching cyclone"];
    const effective=favourable?(surface==="land"?Math.max(0,stage-2):stage):Math.min(1,stage);
    return {favourable,rotation,effective,eye:effective===4,text:surface==="land"?"Inland scenario: loss of ocean moisture can weaken the circulation. Flooding can persist.":favourable?names[effective]:"The selected scenario does not support organised development in this teaching model."};
  }
  const tracks={
    bend:[[.12,.79],[.27,.68],[.43,.50],[.57,.42],[.68,.24]],
    coast:[[.09,.71],[.24,.61],[.42,.53],[.61,.44],[.82,.38]],
    offshore:[[.10,.80],[.29,.75],[.52,.72],[.73,.65],[.88,.52]]
  };
  function track(scenario,stage){
    if(!Object.hasOwn(tracks,scenario)||!Number.isInteger(stage))throw new RangeError("Training track");
    bound(stage,0,4,"Track stage");
    return {positions:tracks[scenario].map(point=>point.slice()),stage,band:.06+.029*stage,hour:stage*6};
  }
  function coast(surge,tide,height){
    const level=bound(surge,0,5,"Virtual surge")+bound(tide,0,4,"Virtual tidal level");
    return {level,excess:Math.max(0,level-bound(height,0,8,"Virtual ground level"))};
  }
  const api={pressure,liquid,jet,airAt,seal,breeze,flow,storm,sound,cyclone,track,coast};
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.VyasaWeather=api;
})(globalThis);
