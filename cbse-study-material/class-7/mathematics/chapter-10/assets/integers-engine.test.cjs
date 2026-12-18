"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const M=require("./integers-engine.js");
const Games=require("./integers-missions.js");
const Board=require("./integers-terhuchu.js");

test("preserves exact signed integer and fractional expression results",()=>{
  for(const [input,answer] of [
    ["(-3)*(-7)","21"],["5-(-8)","13"],["-16/6","−8/3"],["1/3+1/6","1/2"],
    ["18÷(-3)×2","−12"],["20-8+3","15"],["24÷[-2×(-3)]","4"],["999999999999*999999999999","999999999998000000000001"]
  ])assert.equal(M.evaluate(input).answer,answer);
  for(const input of ["8/0","0/0","4[5]","2+(3]","2a","1 2"])assert.throws(()=>M.evaluate(input));
});
test("computes stops, displacement and total distance independently",()=>{
  assert.deepEqual(M.journey(0,[5,-7]),{position:-2n,distance:12n,stops:[0n,5n,-2n],displacement:-2n});
  assert.deepEqual(M.journey(-8,[4,0,-4]),{position:-8n,distance:8n,stops:[-8n,-4n,-4n,-8n],displacement:0n});
  assert.equal(M.journey(0,[1,-2,3,-4,5,-6,7,-8,9,-10]).distance,55n);
});
test("models every sign combination and zero-pair subtraction",()=>{
  for(let a=-9;a<=9;a++)for(let b=-9;b<=9;b++){
    const tray=M.tokenProduct(a,b);assert.equal(tray.value,(a*b)||0);assert.equal(tray.plus-tray.minus,(a*b)||0);
    const remaining=M.removeTokens(Math.max(0,a),Math.max(0,-a),b);
    assert.equal(remaining.value,a-b);assert.ok(remaining.plus>=0&&remaining.minus>=0);
  }
  assert.deepEqual(M.removeTokens(4,0,-12),{plus:16,minus:0,pairs:12,value:16});
});
test("checks all valid factored grid permutations and reject reused lines",()=>{
  for(const [r,c,target] of [[[2,-3,5],[1,-2,3],180n],[[2,-7,3,5],[4,-2,6,-3],-30240n],[[1,-2,3],[3,0,-2],0n]]){
    const model=M.grid(r,c),picks=M.gridSelections(model);
    assert.equal(picks.length,r.length===3?6:24);
    assert.deepEqual(new Set(picks.map(v=>v.product)),new Set([target]));
    const selection=M.choose([],0,1,r.length);
    assert.equal(M.choose(selection,0,0,r.length),selection);
    assert.equal(M.choose(selection,2,1,r.length),selection);
  }
  const arbitrary=M.grid([2,-3,5],[1,-2,3]);arbitrary[0][0]+=1n;
  assert.equal(new Set(M.gridSelections(arbitrary).map(v=>v.product)).size,2);
  assert.throws(()=>M.grid([1,2],[4,5]));
});
test("uses the stated NCERT modified pattern, including negative even inputs",()=>{
  assert.deepEqual(M.modifiedPattern(11n,2).terms,[11n,-32n]);
  assert.deepEqual(M.modifiedPattern(-6n,15),{terms:[-6n,-3n,10n,5n,-14n,-7n,22n,11n,-32n,-16n,-8n,-4n,-2n,-1n,4n],repeated:null});
  assert.equal(M.modifiedPattern(-21n,40).repeated,4n);
});
test("all sixty game missions have a valid path across four seeds",()=>{
  for(const name of Object.keys(Games.worlds))for(let i=0;i<10;i++)for(const seed of [0,1,13,29]){
    const m=Games.mission(name,i,seed);
    switch(m.kind){
      case "move":case "relay":
        assert.ok(m.targets.length);assert.equal(m.hints.length,m.targets.length);break;
      case "ledger":case "balance":
        assert.ok(m.deltas.some((a,i)=>m.deltas.slice(i+1).some(b=>m.start+a+b===m.target)));break;
      case "tokens":assert.ok(Number.isInteger(m.positive)&&Number.isInteger(m.negative));break;
      case "reverse":assert.equal(m.target-m.start,-m.deltas[1]);break;
      case "repeat":assert.equal(m.target,m.start+m.unitChange*m.count);break;
      case "sign":assert.equal(m.target,Math.sign(Number(M.product(m.factors))));break;
      case "split":assert.equal(m.target*m.groups,m.total);break;
      case "grid":assert.ok(M.gridSelections(M.grid(m.rows,m.cols)).every(x=>x.product===BigInt(m.target)));break;
      case "expand":assert.equal(m.common*m.b+m.common*m.d,m.target);break;
      case "build":{const [a,b,c]=m.numbers;assert.equal(M.evaluate(a+"-"+b+"*("+c+")").result.n,BigInt(m.target));break;}
      default:assert.fail(m.kind);
    }
  }
});
test("Terhüchü has nine coins per side and respects lines, captures and outer skips",()=>{
  const initial=Board.initial();
  assert.equal(initial.filter(value=>value===1).length,9);
  assert.equal(initial.filter(value=>value===-1).length,9);
  assert.ok(Board.hasTurn(initial,1)&&Board.hasTurn(initial,-1));
  const blank=Array(initial.length).fill(0);blank[0]=1;blank[1]=-1;blank[7]=-1;
  const first=Board.move(blank,0,2,1);
  assert.ok(first.canContinue);assert.equal(first.board[1],0);
  const second=Board.move(first.board,2,12,1,true);
  assert.equal(second.board[7],0);assert.equal(second.board[12],1);
  assert.equal(Board.move(blank,0,10,1),null);
  assert.ok(Board.legal(blank,0,1).some(({to})=>Board.points[to][0]<-4));
});
