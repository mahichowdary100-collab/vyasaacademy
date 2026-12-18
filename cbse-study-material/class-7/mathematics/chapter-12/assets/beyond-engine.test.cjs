"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const M=require("./beyond-engine.js");
const {worlds,mission}=require("./beyond-missions.js");

test("uses exact place values and retains significant zero placeholders",()=>{
  const cases=[["0.306",3,"306"],["3.9",-2,"0.039"],["0.0058",-4,"0.00000058"],["5.5",3,"5500"]];
  for(const [x,p,out] of cases)assert.equal(M.format(M.shift(x,p)),out);
  assert.equal(M.compare("3.2","3.16"),1);
  assert.equal(M.compare("2.250","2.25"),0);
  assert.equal(M.format(M.product(M.dp("5.96"),M.dp("24.8"))),"147.808");
  assert.equal(M.format(M.product(M.dp("56.50"),M.dp("2.250"))),"127.125");
});
test("scales both sides of decimal division and preserves exact rational answers",()=>{
  for(const [a,b,q] of [["4.68","0.13","36"],["0.06","5","0.012"],["1325","4","331.25"],["234.45","12.6","521/28"],["24.86","1.2","1243/60"],["5.728","1.52","358/95"]]){
    const data=M.scaledDivision(a,b);
    const expected=M.rationalText(q);
    assert.deepEqual(data.quotient,expected);
    const l=M.divide(M.dp(data.dividend),M.dp(data.divisor));
    assert.deepEqual(l,expected);
  }
  assert.throws(()=>M.scaledDivision("25","0.00"));
});
test("detects finite and recurring expansions and accepts equivalent responses",()=>{
  assert.equal(M.terminating(M.rationalText("5/8")),true);
  assert.equal(M.terminating(M.rationalText("1/7")),false);
  assert.equal(M.expansion(M.rationalText("1/7")).text,"0.(142857)");
  assert.equal(M.expansion(M.rationalText("1/17")).text,"0.(0588235294117647)");
  assert.equal(M.expansion(M.rationalText("100/11")).text,"9.(09)");
  assert.equal(M.equivalent("0.1(6)","1/6"),true);
  assert.equal(M.equivalent(".039","39/1000"),true);
  assert.equal(M.equivalent("−.2","-1/5"),true);
  assert.equal(M.equivalent("0.3333","1/3"),false);
  for(const invalid of ["NaN","1/0","0.12()","5 + 4","1e3"])assert.throws(()=>M.rationalText(invalid));
});
test("checks rotating numbers and Gregorian century rules",()=>{
  for(const [m,text,rotation] of [[1,"142857",true],[3,"428571",true],[4,"571428",true],[7,"999999",false]])assert.deepEqual(M.cyclic("142857",m),{result:text,rotation});
  assert.equal(M.leap(1900),false);
  assert.equal(M.leap(2000),true);
  assert.equal(M.leap(2100),false);
  assert.equal(M.calendar(400).leaps,97);
  assert.deepEqual(M.calendar(1000),{leaps:242,days:365242n,model:"365242.2000",difference:"−0.2"});
  assert.equal(M.calendar(10000).difference,"3");
  assert.equal(M.calendar(100,"four").days,36525n);
  assert.equal(M.calendar(100,"century").days,36524n);
});
test("validates original number paths, diagonal moves and incomplete grids",()=>{
  assert.ok(M.hidato([[1,0,3],[0,5,0],[7,0,9]],[[1,2,3],[6,5,4],[7,8,9]],9).valid);
  assert.ok(M.hidato([[1,0],[0,4]],[[1,3],[2,4]],4).valid);
  assert.equal(M.hidato([[1,0,3]],[[1,2,3]],4).valid,false);
  assert.equal(M.hidato([[1,0,0,4]],[[1,3,2,4]],4).valid,false);
  assert.equal(M.hidato([[1,0],[0,4]],[[2,1],[3,4]],4).valid,false);
});
test("all sixty decimal game missions can be solved with exact arithmetic under four seeds",()=>{
  for(const world of Object.keys(worlds))for(let i=0;i<10;i++)for(const seed of [0,1,11,31]){
    const m=mission(world,i,seed);
    if(m.kind==="digits"){
      assert.equal(new Set(m.digits).size,3);
      assert.equal(m.digits[1],m.digits.slice().sort().at(-1));
      assert.equal(m.digits[2],m.digits.slice().sort().at(0));
      assert.ok(M.equivalent(m.target,m.digits[0]+"."+m.digits[1]+m.digits[2]));
    }else if(m.kind==="leap"){
      assert.equal(m.leaps,M.leapsThrough(m.years));
      assert.equal(BigInt(m.target),BigInt(m.years)*365n+BigInt(m.leaps));
    }else if(m.kind==="cycle"){
      assert.ok(M.equivalent(m.target,"1/"+m.divisor));
    }else if(m.kind==="divide"){
      assert.deepEqual(m.ratio,M.scaledDivision(m.a,m.b).quotient);
    }else{
      const a=M.dp(m.a),b=M.dp(m.b);
      const v={multiply:()=>M.product(a,b),add:()=>M.add(a,b),change:()=>M.add(a,b,true),scale:()=>M.shift(m.a,m.places)}[m.kind]();
      assert.ok(M.equivalent(m.target,M.format(v)));
    }
  }
});
