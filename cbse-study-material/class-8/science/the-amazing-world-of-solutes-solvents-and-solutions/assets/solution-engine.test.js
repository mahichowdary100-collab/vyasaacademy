"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const S=require("./solution-engine.js");

test("capacity interpolates between the given educational data points",()=>{
  assert.equal(S.capacityPer100("soda",20),10);
  assert.equal(S.capacityPer100("soda",35),12);
  assert.equal(S.capacityPer100("soda",70),17);
  assert.equal(S.capacityPer100("salt",90),39);
});

test("capacity scales with water and exact equality is saturated",()=>{
  const before=S.equilibrium("salt",50,17,20);
  const boundary=S.equilibrium("salt",50,18,20);
  const after=S.equilibrium("salt",50,23,20);
  assert.equal(before.status,"Unsaturated");
  assert.equal(boundary.status,"Saturated");
  assert.equal(after.capacity,18);
  assert.equal(after.dissolved,18);
  assert.equal(after.residue,5);
  assert.equal(after.dissolved+after.residue,23);
  assert.equal(S.equilibrium("sand",50,12,20).residue,12);
});

test("concentration bases use solvent mass and solution mass respectively",()=>{
  const sample=S.equilibrium("salt",90,10,20);
  assert.equal(sample.massPercent,10);
  assert.ok(Math.abs(sample.per100Water-100/9)<1e-9);
  assert.equal(S.equilibrium("salt",180,10,20).dissolved,10);
  assert.equal(S.equilibrium("salt",180,10,20).per100Water,sample.per100Water/2);
});

test("stirring and smaller grains change rate while preserving the endpoint",()=>{
  const slow=S.timed("salt",100,60,20,15,false,"coarse");
  const fast=S.timed("salt",100,60,20,15,true,"fine");
  assert.ok(fast.dissolved>slow.dissolved);
  assert.equal(fast.eventual,slow.eventual);
  assert.equal(fast.dissolved+fast.residue,60);
  assert.equal(S.timed("salt",100,60,20,0,true,"fine").dissolved,0);
});

test("invalid model inputs fail clearly",()=>{
  assert.throws(()=>S.capacityPer100("toString",20));
  assert.throws(()=>S.capacityPer100("salt",95));
  assert.throws(()=>S.equilibrium("salt",0,2,20));
  assert.throws(()=>S.equilibrium("salt",1,-2,20));
  assert.throws(()=>S.density(1,0));
  assert.throws(()=>S.displacement(50,40));
  assert.throws(()=>S.crystallise("salt",10,1,20,11,10));
});

test("density and displacement reproduce the recorded stone example",()=>{
  assert.equal(S.displacement(50,55),5);
  assert.ok(Math.abs(S.density(16.4,5)-3.28)<1e-10);
  assert.equal(S.density(400,40),10);
});

test("floating model distinguishes sinking, neutral buoyancy and partial immersion",()=>{
  assert.deepEqual(S.floatState(1.2,1),{outcome:"Sinks",immersed:1});
  assert.deepEqual(S.floatState(1,1),{outcome:"Suspended",immersed:1});
  assert.deepEqual(S.floatState(.8,1),{outcome:"Floats",immersed:.8});
});

test("salt density can move the same model egg across its floating threshold",()=>{
  assert.equal(S.floatState(1.06,S.saltDensity(100,0)).outcome,"Sinks");
  assert.equal(S.floatState(1.06,S.saltDensity(100,20)).outcome,"Floats");
});

test("gas index responds to temperature and relative pressure independently",()=>{
  assert.ok(S.gasIndex(10,1)>S.gasIndex(30,1));
  assert.equal(S.gasIndex(20,.5),.5);
  assert.equal(S.gasIndex(20,1),1);
});

test("crystallisation conserves solute including original residue",()=>{
  const sample=S.crystallise("soda",100,25,70,50,20);
  assert.equal(sample.initialDissolved,17);
  assert.equal(sample.initialResidue,8);
  assert.equal(sample.crystals,12);
  assert.equal(sample.remainingDissolved,5);
  assert.equal(sample.removedWater,50);
  assert.equal(sample.initialResidue+sample.crystals+sample.remainingDissolved,25);
});