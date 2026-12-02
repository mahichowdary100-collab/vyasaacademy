"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./power-math.js");

test("all exponent laws are consistent for small signed rational bases", () => {
  for (const a of ["-3","-2/3","1/2","4"]) {
    const p=M.rational(a);
    assert.equal(M.show(M.power(p,0)),"1");
    for(let m=-3;m<=3;m++) for(let n=-3;n<=3;n++) {
      const x=M.power(p,m), y=M.power(p,n);
      assert.deepEqual(M.multiply(x,y),M.power(p,m+n));
      assert.deepEqual(M.divide(x,y),M.power(p,m-n));
      assert.deepEqual(M.power(x,n),M.power(p,m*n));
      const q=M.rational("3/5");
      assert.deepEqual(M.multiply(M.power(p,n),M.power(q,n)),M.power(M.multiply(p,q),n));
      assert.deepEqual(M.divide(M.power(p,n),M.power(q,n)),M.power(M.divide(p,q),n));
      assert.deepEqual(M.power(p,-n),M.divide(M.rational("1"),M.power(p,n)));
    }
  }
  assert.equal(M.show(M.power(M.rational("0"),3)),"0");
  assert.throws(()=>M.power(M.rational("0"),0),/undefined/);
  assert.throws(()=>M.power(M.rational("0"),-1),/undefined/);
  assert.throws(()=>M.rational("1/0"),/denominator/);
});

test("decimal strings normalize and compare exactly", () => {
  assert.deepEqual(M.scientific(".0000720"),{ordinary:"0.000072",coefficient:"7.2",exponent:-5});
  assert.deepEqual(M.scientific("36×10^5"),{ordinary:"3600000",coefficient:"3.6",exponent:6});
  assert.deepEqual(M.scientific("-0.000"),{ordinary:"0",coefficient:"0",exponent:null});
  assert.equal(M.scientific("10e-14").exponent,-13);
  assert.equal(M.compareDecimal("1.1000000000000000002e25","11000000000000000001000000"),1);
  assert.equal(M.compareDecimal("-2.2e4","-2.19e4"),-1);
  assert.equal(M.compareDecimal("3000","3.000e3"),0);
  assert.throws(()=>M.scientific("3e999999"),/shift/);
  assert.throws(()=>M.rational("alert(1)"),/decimal/);
});

test("fold thickness is exact at the NCERT 45-to-46 fold crossing", () => {
  const result=M.folding(".01",46);
  assert.equal(result.layers,70368744177664n);
  assert.equal(M.show(M.divide(result.mm,M.rational("1000000"))),"274877906944/390625");
  const km = n => {
    const val=M.folding(".01",n).mm;
    return Number(val.n)/Number(val.d)/1000000;
  };
  assert.ok(km(45)<384400 && km(46)>384400);
  assert.throws(()=>M.folding(".01",51),/50/);
});

test("choice counts, crossover stages and biological capacity are kept separate", () => {
  assert.equal(M.combinations(10,5,true),100000n);
  assert.equal(M.combinations(26,6,true),308915776n);
  assert.equal(M.combinations(4,3,false),24n);
  assert.equal(M.combinations(4,8,false),0n);
  assert.equal(M.growth(2,6,2,4).find(row=>row.exponential>row.linear).n,4);
  assert.equal(M.growth(10,0,2,3)[3].exponential,80);
});

test("bounded expression parsing implements precedence, exact decimals and safety", () => {
  assert.equal(M.show(M.expression("(1/3 + 1/6) × 2")),"1");
  assert.equal(M.show(M.expression("−2^2")),"-4");
  assert.equal(M.show(M.expression("(-2)^2")),"4");
  assert.equal(M.show(M.expression("2^-3")),"1/8");
  assert.equal(M.show(M.expression("2^3^2")),"512");
  assert.equal(M.show(M.expression("1.2e-3 + 0.0008")),"1/500");
  assert.throws(()=>M.expression("2^(maximum())"),/arithmetic/);
  assert.throws(()=>M.expression("2^101"),/exponent/);
  assert.throws(()=>M.expression("9/(2-2)"),/denominator/);
  assert.throws(()=>M.expression("(2+3"),/parenthesis/);
});
