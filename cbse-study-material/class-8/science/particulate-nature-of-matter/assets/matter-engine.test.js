const {test}=require("node:test");
const assert=require("node:assert/strict");
const M=require("./matter-engine.js");
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+" vs "+b);
test("heating raises the model mean speed",()=>{ near(M.thermal(20),1); assert.ok(M.thermal(70)>M.thermal(5)); });
test("compression preserves count and changes pressure with volume at fixed temperature",()=>{
  const a=M.gas(1,20),b=M.gas(.5,20);
  assert.equal(a.count,b.count);near(b.pressure,2*a.pressure);assert.ok(b.spacing<a.spacing);
  assert.throws(()=>M.gas(0,20),RangeError);
});
test("all model positions are confined to the chamber and count stays fixed",()=>{
  for(const phase of ["solid","liquid","gas"])for(const time of [0,1,100,599]){
    const points=M.positions(phase,60,time,.4,32);
    assert.equal(points.length,32);
    assert.ok(points.flat().every(x=>x>=0&&x<=1));
  }
});
test("solids vibrate while gas covers a larger three dimensional region",()=>{
  const first=M.positions("solid",20,0),next=M.positions("solid",20,1);
  assert.notDeepEqual(first,next);
  assert.ok(first.every((point,i)=>point.every((x,j)=>Math.abs(x-next[i][j])<.04)));
  const compressed=M.positions("gas",20,30,.3).flat(),expanded=M.positions("gas",20,30,1.2).flat();
  assert.ok(Math.max(...compressed)-Math.min(...compressed)<Math.max(...expanded)-Math.min(...expanded));
});
test("diffusion conserves tracer mass and spreads faster in the warmer and gas models",()=>{
  const cold=M.diffusion("liquid",8,30),warm=M.diffusion("liquid",50,30),gas=M.diffusion("gas",50,30);
  for(const r of [cold,warm,gas]){near(r.total,10);assert.ok(r.bins.every(n=>n>=0));}
  assert.ok(cold.mixing<warm.mixing&&warm.mixing<gas.mixing);
  near(M.diffusion("liquid",20,0).mixing,0);
});
test("dissolving reduces visible residue without loss of mass",()=>{
  const a=M.dissolving(100,10,0),b=M.dissolving(100,10,1);
  near(a.mass,b.mass);near(b.residue,0);near(b.dispersed,10);assert.ok(b.apparent<a.apparent);
});
test("the relative interaction changes sign and weakens at long separation",()=>{
  assert.match(M.interaction(.9).type,/Repulsion/);
  assert.match(M.interaction(1.4).type,/Attraction/);
  assert.match(M.interaction(3.1).type,/weak/);
});
test("energy model has melting and boiling plateaus",()=>{
  assert.equal(M.stateEnergy(100).phase,"Solid + liquid");near(M.stateEnergy(200).temperature,0);
  near(M.stateEnergy(376+4.18*20).temperature,20);near(M.stateEnergy(1800).temperature,100);
  assert.equal(M.stateEnergy(3080).phase,"Gas");
});
test("evaporation rate responds to humidity, area and air movement",()=>{
  assert.equal(M.evaporation(1,100,3,35).rate,0);
  assert.ok(M.evaporation(2,40,2,35).rate>M.evaporation(1,60,0,35).rate);
});
test("open and closed system balances differ by escaped material",()=>{
  assert.equal(M.conservation(100,25,true).total,100);
  const d=M.conservation(100,25,false);
  near(d.total,75);near(d.escaped,25);near(d.total+d.escaped,100);
});
