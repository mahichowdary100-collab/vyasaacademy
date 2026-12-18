"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const M=require("./common-engine.js");
const {worlds,mission}=require("./common-missions.js");

test("preserves positive input domain and exact bounded factorisation",()=>{
  for(const bad of [0,-1,2.5,"2.5","3e4","NaN","",1000000001,2**54])assert.throws(()=>M.positive(bad));
  assert.equal(M.isPrime(1),false);
  assert.equal(M.isPrime(2),true);
  assert.equal(M.isPrime(49),false);
  assert.deepEqual(M.factors(1),[1n]);
  assert.deepEqual(M.factors(12),[1n,2n,3n,4n,6n,12n]);
  assert.equal(M.factors(36).length,9);
  assert.equal(M.factors(360).length,24);
  assert.equal(M.factors(840).length,32);
  assert.equal(M.format(M.primeFactors(180)),"2² × 3² × 5");
  assert.equal(M.format(M.primeFactors(360)),"2³ × 3² × 5");
});
test("matches every requested HCF and LCM calculation",()=>{
  for(const [inputs,hcf] of [[[12,16],4],[[84,108],12],[[72,120],24],[[24,36,60],12],[[8,15],1],[[14,15],1],[[18,20],2],[[12,18],6],[[1,48],1]])assert.equal(M.hcf(inputs),BigInt(hcf));
  for(const [inputs,lcm] of [[[1,48],48],[[6,8],24],[[18,24],72],[[96,360],1440],[[72,120],360],[[12,18,30],180],[[3,5,7],105],[[8,15],120]])assert.equal(M.lcm(inputs),BigInt(lcm));
  const large=[999999937,999999929,999999893].map(BigInt);
  assert.equal(M.lcm(large),large.reduce((n,m)=>n*m));
});
test("division trees and both ladder policies preserve products",()=>{
  function leaves(tree){return tree.left?[...leaves(tree.left),...leaves(tree.right)]:[tree.value];}
  for(const root of [90,120,360,840]){
    const expected=M.primeFactors(root);
    for(const first of M.factors(root).slice(1,-1))assert.deepEqual(leaves(M.factorTree(root,first)).sort((a,b)=>Number(a-b)),expected);
    const steps=M.division(root);
    assert.equal(steps[0].before,BigInt(root));
    assert.equal(steps.at(-1).after,1n);
  }
  for(const nums of [[1,1],[84,180],[630,770],[105,195,65],[12,18,30],[24,36,60]]){
    assert.equal(M.ladder(nums,"hcf").product,M.hcf(nums));
    assert.equal(M.ladder(nums,"lcm").product,M.lcm(nums));
    assert.ok(M.ladder(nums,"lcm").rest.every(n=>n===1n));
  }
  assert.throws(()=>M.factorTree(90,7));
  assert.throws(()=>M.ladder([84,180],"unknown"));
});
test("validates compatible and impossible missing partners",()=>{
  assert.equal(M.missing(24,12,72),36n);
  assert.equal(M.missing(4,3,12),null);
  assert.equal(M.missing(5,4,15),null);
  assert.deepEqual(M.pairs(1,66),[[1n,66n],[2n,33n],[3n,22n],[6n,11n]]);
  assert.deepEqual(M.pairs(10,9),[]);
  for(let a=1;a<50;a++)for(let b=1;b<50;b++)assert.equal(M.hcf([a,b])*M.lcm([a,b]),BigInt(a*b));
  assert.equal(M.hcf([4,6,8])*M.lcm([4,6,8]),48n);
});
test("models floors, packaging, prime assembly, jumps and repeated events exactly",()=>{
  assert.deepEqual(M.allocate([12,16],4),{unit:4n,counts:[3n,4n],remainder:[0n,0n],exact:true});
  assert.deepEqual(M.allocate([84,108],8).remainder,[4n,4n]);
  assert.deepEqual(M.jumps(14,[28,42]).reachable,[true,true]);
  assert.deepEqual(M.jumps(13,[28,42]).reachable,[false,false]);
  assert.deepEqual(M.meeting([6,8],4),{interval:24n,next:28n});
  assert.equal(M.construction([{prime:2,power:3},{prime:7,power:1}]),56n);
  assert.throws(()=>M.construction([{prime:9,power:1}]));
});
test("all 60 missions satisfy exact model checks under multiple seeds",()=>{
  for(const id of Object.keys(worlds))for(let i=0;i<10;i++)for(const seed of [0,1,13,29]){
    const m=mission(id,i,seed);
    if(["tile","pack","jump"].includes(m.kind)){
      assert.equal(BigInt(m.target),M.hcf(m.amounts));
      assert.equal(M.allocate(m.amounts,m.target).exact,true);
    }else if(m.kind==="schedule"){
      assert.equal(BigInt(m.target),M.lcm(m.periods));
    }else if(m.kind==="primes"||m.kind==="division"){
      assert.equal(m.goal,m.primes.reduce((a,b)=>a*b));
      assert.ok(m.primes.every(n=>m.palette.includes(n)));
    }else if(m.kind==="sieve"){
      assert.equal(m.selected.length,m.target);
      assert.deepEqual(m.selected,m.options.filter(n=>M.isPrime(n)));
    }else if(m.kind==="pair"){assert.equal(M.missing(m.a,m.h,m.l),BigInt(m.target));}
    else assert.fail(m.kind);
  }
});
