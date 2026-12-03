"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const G=require("./pythagoras-engine.js");

test("exact radicals, decimal inputs, signs and fractions",()=>{
  for(const [a,b] of [["3√2","sqrt(18)"],["sqrt(72)/2","3*sqrt(2)"],["2√3/3","sqrt(4/3)"],[".25","1/4"],["5.00","√25"],["-√2","-sqrt(8)/2"]])assert.ok(G.equivalent(a,b));
  assert.equal(G.equivalent("1.414","√2"),false);
  assert.equal(G.equivalent("-√2","√2"),false);
  assert.throws(()=>G.equivalent("1/0","0"));
  assert.throws(()=>G.equivalent("2+2","4"));
});
test("hypotenuse, missing legs, units expressed as fractions",()=>{
  assert.equal(G.radical(G.addSquares("9","12")),"15");
  assert.equal(G.radical(G.addSquares("13","5",true)),"12");
  assert.equal(G.radical(G.addSquares("3/2","7/2")),"√58/2");
  assert.equal(G.radical(G.addSquares("1.5","2")),"5/2");
  assert.throws(()=>G.addSquares("5","5",true));
  assert.throws(()=>G.addSquares("-5","6"));
});
test("primitive triples, scaling, exact large integers and all small triples",()=>{
  const found=[];
  for(let a=1;a<20;a++)for(let b=a;b<20;b++)for(let c=b+1;c<=20;c++)if(G.triple([a,b,c]).valid)found.push([a,b,c]);
  assert.deepEqual(found,[[3,4,5],[5,12,13],[6,8,10],[8,15,17],[9,12,15],[12,16,20]]);
  for(let n=3;n<=101;n+=2){
    const values=G.odd(n);
    const t=G.triple(values);
    assert.ok(t.valid);assert.equal(t.g,1n);
  }
  assert.deepEqual(G.triple([30,24,18]).reduced,[3n,4n,5n]);
  assert.ok(G.triple([3000000,4000000,5000000]).valid);
  assert.throws(()=>G.odd(6));
});
function difference([a,b],[c,d]){return [a-c,b-d];}
function contains([x,y],poly){
  let hit=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [x1,y1]=poly[i],[x2,y2]=poly[j];
    if((y1>y)!==(y2>y)&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)hit=!hit;
  }
  return hit;
}
test("three-piece dissection preserves rigid edges and fills the final square",()=>{
  for(const [a,b] of [[1,1],[2,3],[3,5],[4,4],[2,8],[8,9]]){
    const begin=G.dissection(a,b);
    for(const p of [0,.25,.5,.75,1]){
      const parts=G.dissection(a,b,p);
      assert.equal(parts.reduce((s,poly)=>s+G.polygonArea(poly),0),a*a+b*b);
      parts.forEach((poly,i)=>poly.forEach((pt,j)=>{
        const curr=difference(poly[(j+1)%poly.length],pt);
        const expected=difference(begin[i][(j+1)%poly.length],begin[i][j]);
        assert.deepEqual(curr,expected);
      }));
    }
    const end=G.dissection(a,b,1), square=G.externalSquare([a+b,b],[b,0]);
    assert.equal(G.polygonArea(square),a*a+b*b);
    for(let x=.137;x<2*(a+b);x+=.29)for(let y=.183;y<2*(a+b);y+=.31){
      assert.equal(end.filter(poly=>contains([x,y],poly)).length,+contains([x,y],square));
    }
  }
});
test("external squares use orthogonal equal sides",()=>{
  for(const [a,b] of [[3,4],[5,12],[2,8],[-7,2]]){
    const [o,p,q]=G.externalSquare([0,0],[a,b]);
    const u=difference(p,o),v=difference(q,p);
    assert.equal(u[0]*v[0]+u[1]*v[1],0);
    assert.equal(Math.hypot(...u),Math.hypot(...v));
  }
});
test("fixed-length lotus model including irrational or fractional inputs",()=>{
  assert.deepEqual(G.exactDepth("1","3"),[4n,1n]);
  assert.deepEqual(G.exactDepth("3/2","5/2"),[4n,3n]);
  assert.throws(()=>G.exactDepth("3","2"));
});
