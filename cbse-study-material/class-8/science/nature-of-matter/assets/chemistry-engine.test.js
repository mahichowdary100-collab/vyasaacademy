"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const E=require("./chemistry-engine.js");

test("periodic table lists 118 unique atomic numbers and symbols",()=>{
  assert.deepEqual(E.elements.map(e=>e.number),Array.from({length:118},(_,i)=>i+1));
  assert.equal(new Set(E.elements.map(e=>e.symbol)).size,118);
  assert.equal(new Set(E.elements.map(e=>e.row+":"+e.column)).size,118);
  assert.equal(E.bySymbol.get("Co").name,"Cobalt");
  assert.equal(E.bySymbol.get("Og").weight,null);
});

test("formula counts implicit and explicit subscripts and the coefficient separately",()=>{
  assert.deepEqual(E.parseFormula("3H₂O"),{coefficient:3,atoms:{H:2,O:1},totalByElement:{H:6,O:3},total:9});
  assert.deepEqual(E.parseFormula("Ca(OH)2",true).atoms,{Ca:1,O:2,H:2});
  assert.deepEqual(E.parseFormula("K4(ON(SO3)2)2",true).atoms,{K:4,O:14,N:2,S:4});
});

test("malformed, unknown, oversized and unsupported formulas are rejected",()=>{
  for(const text of ["","h2O","Xx","Na0","H-2","H01","Ca(OH2","CaOH)2","()","H2O+","Na9999","H2 O","999(H999)999","H2".repeat(61)]){
    assert.throws(()=>E.parseFormula(text,true),undefined,text);
  }
  assert.throws(()=>E.parseFormula("Ca(OH)2"));
});

test("matching atom identities alone do not establish a curated structure",()=>{
  assert.equal(E.identify(["H","O","H"],[[0,1,1],[1,2,1]]).name,"Water");
  assert.equal(E.identify(["H","O","H"],[[0,1,1],[0,2,1]]),null);
  assert.equal(E.identify(["C","O","O"],[[0,1,1],[0,2,1]]),null);
  assert.equal(E.identify(["O","O"],[[0,1,2],[1,0,2]]),null);
});

test("water and carbon dioxide coordinates distinguish bent and linear shape",()=>{
  const angle=([x,y,z],[a,b,c])=>Math.acos((x*a+y*b+z*c)/(Math.hypot(x,y,z)*Math.hypot(a,b,c)))*180/Math.PI;
  assert.ok(Math.abs(angle(...E.molecules[3].points.slice(1))-104.5)<1);
  assert.equal(angle(...E.molecules[4].points.slice(1)),180);
});

test("classifies elemental molecules, compounds and mixtures by their identities",()=>{
  for(const [key,expected] of Object.entries({oxygen:"Pure element",water:"Pure compound",air:"Uniform mixture",solution:"Uniform mixture",iron:"Non-uniform mixture",oil:"Non-uniform mixture"})){
    assert.equal(E.classify(E.samples[key]),expected);
    assert.equal(E.samples[key].components.reduce((a,b)=>a+b[2],0),24);
  }
});

test("stoichiometric counters preserve both atoms and account for leftovers",()=>{
  for(const [iron,sulfur] of [[0,7],[2,8],[8,2],[5,5]]){
    const result=E.combine(iron,sulfur);
    assert.equal(result.units,Math.min(iron,sulfur));
    assert.equal(result.iron+result.units,iron);
    assert.equal(result.sulfur+result.units,sulfur);
  }
  assert.throws(()=>E.combine(-1,3));
});

const start=name=>({components:E.mixtures[name].components,recovered:{},escaped:{},settled:false});
test("ordinary filtration passes dissolved salt and evaporation accounts for vapour",()=>{
  let state=E.separationStep(start("brine"),"filter");
  assert.deepEqual(state.components,start("brine").components);
  state=E.separationStep(state,"evaporate");
  assert.deepEqual(state.components.map(x=>x[0]),["Salt"]);
  assert.deepEqual(state.escaped,{Water:36});
  assert.deepEqual(state.recovered,{});
});

test("settling keeps matter in the vessel and allows virtual decanting of water",()=>{
  const initial=start("muddy");
  assert.deepEqual(E.separationStep(initial,"decant").recovered,{});
  const settled=E.separationStep(initial,"settle");
  assert.deepEqual(settled.components,initial.components);
  assert.deepEqual(E.separationStep(settled,"decant").recovered,{Water:30});
});

test("multi-stage recovery conserves every initial model unit",()=>{
  let state=start("multis");
  for(const method of ["magnet","filter","distil","distil"]) state=E.separationStep(state,method);
  assert.deepEqual(state.recovered,{Iron:8,Sand:12,Water:22});
  assert.deepEqual(state.components.map(x=>x.slice(0,2)),[["Salt",6]]);
  assert.deepEqual(state.escaped,{});
});