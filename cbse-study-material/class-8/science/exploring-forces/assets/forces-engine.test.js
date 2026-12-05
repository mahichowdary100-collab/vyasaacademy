const {test}=require("node:test");
const assert=require("node:assert/strict");
const F=require("./forces-engine.js");
const near=(a,b,limit=1e-8)=>assert.ok(Math.abs(a-b)<limit,a+" ≠ "+b);
test("forces add as vectors and a zero result has no direction",()=>{
  const r=F.resultant([F.vector(3,0),F.vector(4,90)]);
  near(r.magnitude,5);near(r.x,3);near(r.y,4);
  assert.deepEqual(F.resultant([F.vector(11,0),F.vector(11,180)]),{x:0,y:0,magnitude:0,direction:null});
});
test("an ideal balanced cart keeps moving",()=>{
  const r=F.track({force:0,mass:1,muStatic:0,muKinetic:0,initial:2,time:3});
  near(r.position,6);near(r.speed,2);
});
test("static friction balances a small pull and a sliding object stops without reversal",()=>{
  const inputs={force:1,mass:1,muStatic:.3,muKinetic:.2,initial:0,time:3};
  assert.equal(F.track(inputs).friction,-1);
  const stopped=F.track({...inputs,force:0,initial:2});
  near(stopped.speed,0);
  near(stopped.position,4/(2*.2*9.8));
  assert.ok(F.track({...inputs,force:9}).speed>0);
});
test("ideal braking distance rises with speed and decreases with grip",()=>{
  near(F.brake(10,.5).distance*4,F.brake(20,.5).distance);
  assert.ok(F.brake(10,.7).distance<F.brake(10,.3).distance);
});
test("elastic range returns to the original shape",()=>{
  near(F.deform(5,100,20).extension,.05);
  assert.equal(F.deform(5,100,20).permanent,0);
  assert.ok(F.deform(35,100,20).permanent>0);
});
test("contact-free models distinguish attraction, repulsion and neutral polarisation",()=>{
  assert.equal(F.magnet("N","N",3).type,"Repels");
  assert.equal(F.magnet("N","S",3).type,"Attracts");
  assert.equal(F.charge(-1,0,1).type,"Attracts by polarisation");
  assert.ok(F.charge(1,-1,1).strength>F.charge(1,-1,4).strength);
});
test("vacuum fall is mass independent and gravity stays down at the peak",()=>{
  const p={height:2,initial:4.9,mass:1,g:9.8,drag:0,time:.5};
  near(F.fall(p).velocity,0);
  assert.equal(F.fall(p).weight,9.8);
  near(F.fall(p).height,F.fall({...p,mass:4}).height);
  assert.ok(F.fall({...p,time:5}).hit);
});
test("air resistance changes a fall but never lets the state cross the floor",()=>{
  const p={height:8,initial:0,mass:1,g:9.8,time:.5};
  assert.ok(F.fall({...p,drag:.3}).height>F.fall({...p,drag:0}).height);
  const landing=F.fall({...p,drag:.2,time:8});
  assert.equal(landing.height,0);
  assert.ok(landing.hit);
});
test("same mass reads less on the Moon and the scale detects overload",()=>{
  near(F.spring(1,9.8).reading,9.8);near(F.spring(1,1.6).reading,1.6);
  assert.equal(F.spring(2,9.8).reading,null);
});
test("floating equilibrium balances weight while a dense object sinks",()=>{
  const r=F.float(550,1000,.002,9.8);
  near(r.fraction,.55);near(r.weight,r.buoyancy);
  assert.equal(F.float(1000,1000,.002,9.8).state,"Neutral in this model");
  const d=F.float(1300,1000,.002,9.8);
  assert.equal(d.state,"Sinks");assert.ok(d.weight>d.buoyancy);
});
