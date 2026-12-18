'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const G=require('./twins-engine.js');
const M=require('./twins-missions.js');
global.window={VyasaTwins:G};
global.document={querySelectorAll:()=>[]};
require('./twins-labs.js');
const Lab=global.window.VyasaTwinsWorkshop;
const close=(a,b,tol=1e-8)=>Math.abs(a-b)<tol;

test('rigid motion and explicit reflection align all labelled vertices',()=>{
  const ref=G.sss(6,5,7);
  const moved=G.transform(ref,{dx:120,dy:-12,rotation:107,reflect:true});
  assert.deepEqual(G.match(ref,moved),[[0,1,2]]);
  assert.ok(G.align(ref,moved,[0,1,2],true).error<1e-9);
  assert.ok(G.align(ref,moved,[0,1,2],false).error>1);
  assert.deepEqual(G.match(ref,G.transform(ref,{scale:1.4})),[]);
  assert.equal(G.align(ref,moved,[2,2,1],true),null);
});
test('correspondence admits symmetry while checking the named order',()=>{
  assert.equal(G.match(G.sss(4,4,4),G.sss(4,4,4,true)).length,6);
  assert.equal(G.match(G.sss(6,4,4),G.sss(6,4,4,true)).length,2);
  const first=G.sss(5,4,6), moved=[first[1],first[2],first[0]];
  assert.deepEqual(G.match(first,moved),[[2,0,1]]);
  assert.deepEqual(G.match(null,moved),[]);
});
test('construct SSS, SAS, ASA, AAS and RHS with the specified measurements',()=>{
  assert.ok(G.match(G.sss(6,4,8),G.sss(6,4,8,true)).length);
  assert.equal(G.sss(4,4,10),null);
  assert.deepEqual(G.measure(G.sas(6,5,30)).lengths.map(n=>Math.round(n)),[6,3,5]);
  assert.ok(close(G.measure(G.asa(5,50,30)).angles[2],100));
  const aas=G.measure(G.aas(4,35,75));
  assert.ok(close(aas.angles[1],70)&&close(aas.angles[2],75));
  assert.equal(G.aas(4,90,90),null);
  const rhs=G.measure(G.rhs(5,4));
  assert.equal(rhs.anglesType,'right');
  assert.ok(close(rhs.lengths[1],5));
  assert.equal(G.rhs(4,4),null);
});
test('ambiguous SSA distinguishes no crossing, contact and two distinct constructions',()=>{
  assert.equal(G.ssa(6,2,30).length,0);
  assert.equal(G.ssa(6,3,30).length,1);
  const two=G.ssa(6,4,30);
  assert.equal(two.length,2);
  assert.equal(G.match(two[0],two[1]).length,0);
  for(const part of two){
    const m=G.measure(part);
    assert.ok(close(m.angles[0],30)&&close(m.lengths[1],4));
  }
  assert.equal(G.ssa(6,3,125).length,0);
  assert.equal(G.ssa(6,8,125).length,1);
  assert.deepEqual(G.ssa(-6,2,30),[]);
});
test('rule recognition respects incidence of the angle and side vertices',()=>{
  for(const [s,a,r,rule] of [
    [[0,1,2],[],false,'SSS'],[[1,2],[0],false,'SAS'],[[0,1],[0],false,'SSA'],
    [[2],[0,1],false,'ASA'],[[0],[0,1],false,'AAS'],[[0,1],[0],true,'RHS'],
    [[1,2],[0],true,'SAS'],[[],[0,1,2],false,'AAA'],[[0],[0],false,'Insufficient']
  ])assert.equal(G.rule(s,a,r),rule);
});
test('four deterministic seeds solve all 60 missions through the laboratory model',()=>{
  for(const [world,data] of Object.entries(M.worlds)){
    assert.equal(data.names.length,10);
    for(let i=0;i<10;i++)for(let seed=0;seed<4;seed++){
      const mission=M.challenge(world,i,seed);
      const answer=Lab.dataFor(mission.mode,mission.target);
      assert.equal(mission.evaluate(mission.target,answer),true,world+' '+mission.title+' '+seed);
      assert.ok(!mission.evaluate(mission.initial,Lab.dataFor(mission.mode,mission.initial)),world+' initial '+mission.title+' '+seed);
    }
  }
});
test('the six puzzle regions are congruent four-cell L shapes',()=>{
  const board=['FFCCC','FECDD','FE·DB','AEEDB','AAABB'];
  const canonical=shape=>{
    const keys=[];
    for(const sw of [false,true])for(const dx of [-1,1])for(const dy of [-1,1]){
      const turned=shape.map(([x,y])=>[dx*(sw?y:x),dy*(sw?x:y)]);
      const minX=Math.min(...turned.map(p=>p[0])),minY=Math.min(...turned.map(p=>p[1]));
      keys.push(turned.map(([x,y])=>(x-minX)+','+(y-minY)).sort().join(';'));
    }
    return keys.sort()[0];
  };
  const expected=canonical([[0,0],[0,1],[0,2],[1,0]]);
  for(const char of 'ABCDEF'){
    const shape=board.flatMap((row,i)=>[...row].flatMap((cell,j)=>cell===char?[[i,j]]:[]));
    assert.equal(shape.length,4);
    assert.equal(canonical(shape),expected);
  }
  assert.equal(board[2][2],'·');
});
