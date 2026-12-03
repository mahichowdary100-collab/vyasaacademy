"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const R=require("./reasoning-engine.js"),P=R.P,N=P.parse;
const names=a=>a.map(P.show);
test("ordered ratios simplify using a common denominator and GCD",()=>{
  assert.deepEqual(R.simplify(R.weights("4,2,1,0.5")),[8n,4n,2n,1n]);
  assert.deepEqual(R.simplify(R.weights("1:1.5:3")),[2n,3n,6n]);
  assert.throws(()=>R.weights("1,0,2"),/positive/i);
  assert.throws(()=>R.weights("1,,2"),/number/i);
});
test("distribution shares sum exactly and reverse models recover the same whole",()=>{
  const r=R.weights("1,1.5,3");
  for(const [amount,mode] of [["110","total"],["20","known"],["10","difference"]]){
    const s=R.distribute(r,N(amount),mode);
    assert.deepEqual(names(s.shares),["20","30","60"]);
    assert.equal(P.show(s.total),"110");
  }
  assert.throws(()=>R.distribute(R.weights("1,1"),N(4),"difference"),/different/);
});
test("pie sector math preserves the whole with fractional and empty categories",()=>{
  const m=R.pie(R.weights("12,10,8,6,4"));
  assert.deepEqual(names(m.parts.map(p=>p.angle)),["108","90","72","54","36"]);
  const n=R.pie(R.weights("1/3,1,0",2,6,true));
  assert.equal(P.show(R.add(...n.parts.map(p=>p.angle))),"360");
  assert.equal(P.show(R.add(...n.parts.map(p=>p.percent))),"100");
  assert.throws(()=>R.pie([N(0),N(0)]),/positive/);
});
test("map RF converts map centimetres and ground kilometres consistently",()=>{
  assert.equal(P.show(R.rf(N(6),N(3))),"50000");
  assert.equal(P.show(R.rf(N(1),N(60))),"6000000");
  assert.throws(()=>R.rf(N(0),N(3)),/denominator/i);
});
test("team rates use exact fractions and cap contributions at completion",()=>{
  const m=R.team(R.weights("3,2"),N("3/4"));
  assert.equal(P.show(m.rate),"5/6");
  assert.equal(P.show(m.finish),"6/5");
  assert.equal(P.show(m.done),"5/8");
  assert.deepEqual(names(m.contributions),["1/4","3/8"]);
  const end=R.team(R.weights("3,2"),N(8));
  assert.equal(P.show(R.add(...end.contributions)),"1");
  assert.equal(P.show(end.remaining),"0");
});
test("fixed distance, reciprocal scaling, and equivalent responses",()=>{
  const m=R.timeline(N(80),N(120),N(1));
  assert.equal(P.show(m.finish),"3/2");
  assert.equal(P.show(m.done),"80");
  assert.ok(P.equivalent("1.5","3/2"));
  assert.ok(P.equivalent("25:100","1/4"));
});
