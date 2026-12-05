const {test}=require("node:test");
const assert=require("node:assert/strict");
const E=require("./electric-engine.js");
const C=require("../../../../class-7/science/chapter-03/circuit-model.js");
test("the reused graph handles a lit, broken, reversed and shorted circuit",()=>{
  assert.equal(C.analyse(C.preset("closed")).lit.length,1);
  assert.equal(C.analyse(C.preset("open")).lit.length,0);
  assert.equal(C.analyse(C.preset("reverse")).lit.length,0);
  assert.equal(C.analyse(C.preset("led")).lit.length,1);
  const short=C.preset("closed");
  short.wires.push(C.terminals(short.parts[0]));
  assert.equal(C.analyse(short).short,true);
});
test("field reverses, vanishes at zero current and decays with distance",()=>{
  assert.equal(E.compassAngle(0,2),0);
  assert.equal(E.compassAngle(1,2),-E.compassAngle(-1,2));
  assert.ok(E.compassAngle(1,2)>E.compassAngle(1,4));
});
test("coil turns and core strengthen the ideal effect and reversal swaps poles",()=>{
  assert.ok(E.coilField(20,1,"iron").relative>E.coilField(20,1,"air").relative);
  assert.ok(E.coilField(40,1,"iron").relative>E.coilField(20,1,"iron").relative);
  assert.equal(E.coilField(20,-1,"iron").endA,E.coilField(20,1,"iron").endB);
  assert.equal(E.coilField(20,0,"iron").relative,0);
});
test("heating follows fixed-current and fixed-voltage relations independently",()=>{
  assert.equal(E.heating("current",.5,4,10).energy,10);
  assert.equal(E.heating("current",1,4,10).energy,40);
  assert.equal(E.heating("voltage",2,4,10).energy,10);
  assert.equal(E.heating("voltage",2,8,10).energy,5);
  assert.equal(E.heating("current",1,4,0).energy,0);
});
test("load networks conserve branch current and recognise an open network",()=>{
  assert.deepEqual(E.resistiveNetwork(6,[3,3],"series"),{equivalent:6,current:1,loads:[1,1]});
  assert.deepEqual(E.resistiveNetwork(6,[3,3],"parallel"),{equivalent:1.5,current:4,loads:[2,2]});
  assert.equal(E.resistiveNetwork(6,[3],"open").current,0);
  assert.throws(()=>E.resistiveNetwork(6,[0],"parallel"),RangeError);
});
test("bell opens its own contact, while the unpowered bell stays at rest",()=>{
  assert.equal(E.bell(1,true).strikes,true);
  assert.equal(E.bell(2,true).contact,false);
  assert.equal(E.bell(2,true).field,false);
  assert.equal(E.bell(1,false).strikes,false);
});
test("virtual faults open protection and only the relevant cleared-state action restores it",()=>{
  assert.equal(E.protection({kind:"fuse",open:false},"short","replace").open,true);
  assert.equal(E.protection({kind:"fuse",open:true},"normal","reset").open,true);
  assert.equal(E.protection({kind:"fuse",open:true},"normal","replace").conducting,true);
  assert.equal(E.protection({kind:"breaker",open:true},"overload","reset").open,true);
  assert.equal(E.protection({kind:"breaker",open:true},"normal","reset").conducting,true);
});
test("the teaching crane picks up iron at the target and releases when off",()=>{
  assert.equal(E.crane(true,"iron",true,false).held,true);
  assert.equal(E.crane(true,"aluminium",true,false).held,false);
  assert.equal(E.crane(false,"iron",true,true).released,true);
});
