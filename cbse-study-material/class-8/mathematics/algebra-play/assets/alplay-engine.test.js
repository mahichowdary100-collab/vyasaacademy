"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const E=require("./alplay-engine.js"),P=E.P,N=P.parse,S=P.show;
test("constant, invertible and invalid trick instructions",()=>{
  const constant=E.affine("*2,+4,/2,-x").at(-1);
  assert.equal(S(constant.a),"0");assert.equal(S(constant.b),"2");
  assert.equal(S(E.affine("*3,+18,*2,/6,-x").at(-1).b),"6");
  const linear=E.affine("*4,-3").at(-1);
  assert.equal(S(E.inverse(N(25),linear.a,linear.b)),"7");
  assert.equal(S(E.affine("*2,+1/3,/2,-x").at(-1).b),"1/6");
  assert.throws(()=>E.inverse(N(2),constant.a,constant.b),/constant/);
  assert.throws(()=>E.affine("/0"),/zero/);
  assert.throws(()=>E.affine("^2"),/steps/);
});
test("valid dates and place-value boundaries",()=>{
  assert.deepEqual(E.decodeDate(291,false),{code:126,month:1,day:26});
  assert.equal(E.decodeDate(1390,false).day,25);
  assert.equal(E.decodeDate(394,true).day,29);
  assert.throws(()=>E.decodeDate(394,false),/valid date/);
  assert.throws(()=>E.decodeDate(596,false),/valid date/);
});
test("pyramid coefficients match row-by-row computation and solve unknowns exactly",()=>{
  assert.deepEqual(E.weights(4),[1n,3n,3n,1n]);
  assert.equal(S(E.pyramid([8,19,21,13].map(N)).at(-1)[0]),"141");
  assert.equal(S(E.missing([N(12),null,N(8)],N(60)).answer),"20");
  assert.equal(S(E.missing([N(4),null,N(2)],N(11)).answer),"5/2");
  for(let n=2;n<20;n++){
    const row=Array.from({length:n},(_,i)=>i+1);
    const total=E.weights(n).reduce((s,x,i)=>s+x*BigInt(row[i]),0n);
    assert.equal(S(E.pyramid(row.map(N)).at(-1)[0]),String(total));
  }
});
test("Virahāṅka-Fibonacci top by index agrees with a 29-row build",()=>{
  const base=Array.from({length:29},(_,i)=>N(E.fib(i+1)));
  assert.equal(S(E.pyramid(base).at(-1)[0]),"591286729879");
  assert.equal(E.fib(57),591286729879n);
});
test("calendar rejects blocks crossing month or week edges and finds offset formulas",()=>{
  const b=E.calendarBlock({start:5,rows:2,cols:2,weekday:5,days:31});
  assert.deepEqual(b.grid,[[5,6],[12,13]]);assert.equal(b.total,36);
  assert.equal(E.calendarBlock({start:5,rows:2,cols:3,weekday:5,days:31}).total,57);
  assert.throws(()=>E.calendarBlock({start:9,rows:2,cols:2,weekday:5,days:31}),/crosses/);
  assert.throws(()=>E.calendarBlock({start:28,rows:2,cols:2,weekday:5,days:31}),/crosses/);
});
test("shape grids return unique exact values and reject dependent clues",()=>{
  const g=E.shapeGrid(...[2,1,1,2,27,21].map(N));
  assert.deepEqual([S(g.x),S(g.y)],["11","5"]);
  assert.throws(()=>E.shapeGrid(...[1,1,2,2,5,10].map(N)),/unique/);
});
test("digits including zero and repeats retain every tied maximum",()=>{
  for(let a=0;a<10;a++)for(let b=a;b<10;b++)for(let c=b;c<10;c++){
    if(b===0&&c===0)continue;
    const records=E.products([a,b,c]);
    assert.ok(records.every(q=>q.factor>=10));
    assert.equal(records[0].product,(10*b+a)*c||0);
  }
  assert.deepEqual(E.products([0,3,7]).filter(r=>r.product===210).map(r=>r.key),["30×7","70×3"]);
  assert.deepEqual(E.digits("026"),[0,2,6]);
});
test("repeated coin fees meet the balance constraints",()=>{
  assert.deepEqual(E.rounds(7n,8n,3),[7n,6n,4n,0n]);
  assert.deepEqual(E.rounds(7n,7n,3),[7n,7n,7n,7n]);
  assert.throws(()=>E.rounds(7n,9n,3),/cover the fee/);
});
