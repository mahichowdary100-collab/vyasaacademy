(function(root,factory){
  "use strict";
  if(typeof module==="object"&&module.exports)module.exports=factory(require("./common-engine.js"));
  else root.VyasaFactorMissions=factory(root.VyasaCommonGround);
})(globalThis,M=>{
  "use strict";
  const worlds={
    city:{title:"Factor City: Master Architect",names:["Build Your First House","Square Tile Workshop","Luxury Villa Challenge","Shopping Mall Architect","Garden Designer","Construction Warehouse","City Plaza Master","Building Maintenance Planner","Smart City Mathematics","Build the Ultimate Factor City"],kinds:["tile","tile","tile","tile","jump","pack","tile","schedule","pair","tile"]},
    galaxy:{title:"Prime Galaxy: Space Explorer",names:["Prime Planet Academy","Asteroid Factor Mining","Prime Reactor","Factor Tree Galaxy","Prime Crystal Collection","Factor Assembly Station","Common Energy Portal","Galactic Synchronisation","Co-prime Space Gate","Master of the Prime Galaxy"],kinds:["sieve","jump","primes","division","primes","primes","jump","schedule","pair","primes"]},
    railway:{title:"LCM Railway Empire",names:["Station Master Academy","Two Train Synchronisation","Three Train Junction","Passenger Timetable Challenge","Freight Distribution","Maintenance Schedule Planner","Prime Factor Control Room","Express Network Expansion","Railway Mathematics Championship","Build the Ultimate Railway Empire"],kinds:["schedule","schedule","schedule","schedule","pack","schedule","division","schedule","pair","schedule"]},
    factory:{title:"Factory Tycoon: The Common Factor",names:["Open Your First Factory","Packaging Department","Maximum Capacity Challenge","Identical Gift Bundles","Agricultural Warehouse","Prime Factor Production","Conveyor Synchronisation","Machine Maintenance","Efficient Factory Mathematics","Industrial Empire Championship"],kinds:["pack","pack","pack","pack","pack","primes","schedule","jump","division","pack"]},
    temple:{title:"The Lost Temple of Numbers",names:["The Prime Gate","The Factor Bridge","The Tree of Numbers","The Hall of Common Factors","The Square Tile Temple","The Clock Chamber","The Co-prime Vault","The Division Ladder","The Hidden Number Pair","The Secret of Common Ground"],kinds:["sieve","jump","primes","jump","tile","schedule","pair","division","pair","jump"]},
    bot:{title:"Beat the Factor Bot: World Championship",names:["Divisor Duel","Prime Mining","Prime Factor Tree Championship","Common Factor Arena","Largest Tile Race","LCM Showdown","Co-prime Challenge","Division Ladder Tournament","Missing Partner Match","Grand Factorverse Championship"],kinds:["jump","sieve","primes","pack","tile","schedule","pair","division","pair","schedule"]}
  };
  function mission(world,index,seed=0){
    const data=worlds[world],kind=data.kinds[index],step=1+Math.abs(seed)%7;
    const p=3+(index+step)%6,q=p+1,group=2+(index*3+step)%10;
    const amounts=[group*p,group*q];
    const name=data.names[index];
    const object={city:"floor",galaxy:"reactor",railway:"platform",factory:"conveyor",temple:"stone gate",bot:"arena"}[world];
    if(kind==="tile")return {kind,name,object,amounts,target:group,text:"Design the largest whole square tile that covers the entire footprint. Test the placement before approving the build."};
    if(kind==="pack"){
      if(index>=2)amounts.push(group*(q+2));
      return {kind,name,object,amounts,target:group,text:"Set the number of identical mixed packs. Split every supply evenly and meet the greatest feasible pack count."};
    }
    if(kind==="schedule"){
      const periods=index>=2&&index%2===0?[p,q,group]:[p,q];
      return {kind,name,object,periods,origin:index%3?5+index+step:0,target:Number(M.lcm(periods)),
        text:"Dispatch the services at the first positive time when all schedules align."};
    }
    if(kind==="jump"){
      return {kind,name,object,amounts,target:group,text:"Program fixed-length jumps. The longest setting that reaches both checkpoints without overshooting opens the route."};
    }
    if(kind==="primes"||kind==="division"){
      const goal=2**(2+index%3)*3**(1+step%2)*[5,7,11][(index+step)%3];
      const primes=M.primeFactors(goal).map(Number);
      return {kind,name,object,goal,primes,palette:[2,3,5,7,11,13],target:kind==="division"?1:goal,
       text:kind==="division"?"Select one exact prime divisor at a time. Drive the remaining quotient down to 1.":"Attach prime crystals to assemble exactly the requested product. Add and remove copies as you build."};
    }
    if(kind==="sieve"){
      const count=24+2*step+index;
      const options=Array.from({length:count-10},(_,i)=>i+11);
      const selected=options.filter(value=>M.isPrime(value));
      return {kind,name,object,options,selected,target:selected.length,
        text:"Activate exactly the prime-number beacons. Test factors up to the square root before opening the gate."};
    }
    const a=group*p,h=group,l=group*p*q;
    return {kind,name,object,a,h,l,target:group*q,text:"Build the missing number by fitting its prime parts, then verify the resulting HCF and LCM."};
  }
  return {worlds,mission};
});
