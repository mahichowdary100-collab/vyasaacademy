'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const G=require('./triangle-engine.js');
const M=require('./triangle-missions.js');
const p=(x,y)=>({x,y});
const O=p(0,0);

test('triangle inequality distinguishes positive, impossible, flat and invalid lengths',()=>{
  const samples=[
    [5,5,5,'valid'],[4,5,6,'valid'],[5,5,8,'valid'],[2,3,6,'impossible'],[3,4,7,'degenerate'],
    [0,4,5,'invalid'],[-2,4,5,'invalid'],[Infinity,1,1,'invalid'],[1,1,2-1e-10,'valid'],
    [1,1,2+1e-10,'impossible'],[1e-200,1e-200,1e-215,'valid']
  ];
  for(const [a,b,c,kind] of samples)assert.equal(G.feasibility(a,b,c),kind);
  assert.deepEqual(G.thirdSide(5,8),{lower:3,upper:13});
});
test('circle contacts and crossings handle nesting, concentric and coincident cases',()=>{
  for(const [r,s,d,expected,n] of [
    [5,5,6,'two intersections',2],[5,5,10,'external tangent',1],[5,2,3,'internal tangent',1],
    [5,2,8,'separate',0],[5,2,1,'nested',0],[5,5,0,'coincident',0],[5,2,0,'concentric',0]
  ]){
    const B=p(d,0),res=G.circles(O,r,B,s);
    assert.equal(res.kind,expected);assert.equal(res.points.length,n);
    for(const c of res.points){
      assert.ok(Math.abs(G.distance(O,c)-r)<1e-12);
      assert.ok(Math.abs(G.distance(B,c)-s)<1e-12);
    }
  }
});
test('circle intersections stay finite near tangency and across length scales',()=>{
  for(const factor of [1e-200,1,1e200]){
    const A=O,B=p(6*factor,0);
    const {points}=G.circles(A,5*factor,B,5*factor);
    assert.equal(points.length,2);
    for(const C of points){
      assert.ok(Math.abs(G.distance(A,C)/factor-5)<1e-12);
      assert.ok(Math.abs(G.distance(B,C)/factor-5)<1e-12);
    }
  }
  assert.equal(G.circles(O,1,p(2-1e-10,0),1).points.length,2);
  assert.equal(G.circles(O,1,p(2+1e-10,0),1).points.length,0);
});
test('SSS, SAS and ASA construct the expected geometric measurements',()=>{
  assert.equal(G.measure(G.sss(5,5,5)).sides,'equilateral');
  assert.equal(G.measure(G.sss(5,5,8)).sides,'isosceles');
  assert.equal(G.measure(G.sss(4,5,6)).sides,'scalene');
  assert.equal(G.sss(3,4,7),null);
  assert.equal(G.sas(5,3,0),null);
  assert.equal(G.sas(5,3,180),null);
  assert.equal(G.asa(5,90,90),null);
  assert.equal(G.asa(5,-1,65),null);
  assert.equal(G.thirdAngle(50,60),70);
  assert.equal(G.thirdAngle(90,85),5);
  assert.equal(G.measure(G.asa(3,45,45)).anglesType,'right');
  assert.equal(G.measure(G.asa(3,30,40)).anglesType,'obtuse');
  assert.equal(G.measure(G.asa(3,30,30)).anglesType,'obtuse');
  assert.equal(G.measure(G.asa(3,60,60)).anglesType,'acute');
  for(const triangle of [G.sas(6,4,60),G.asa(7,50,60),G.sss(6,4,5,true)]){
    const sum=G.measure(triangle).angles.reduce((a,b)=>a+b,0);
    assert.ok(Math.abs(sum-180)<1e-10);
  }
});
test('constraints accept reflection, translations and rotations, and reject wrong measurements',()=>{
  const shape=G.sss(5,4,6);
  const transformed=shape.map(({x,y})=>({x:-y+20,y:x+3}));
  const mirrored=G.sss(5,4,6,true);
  for(const points of [shape,transformed,mirrored])assert.equal(G.validate(points,{lengths:[5,6,4]}),true);
  assert.equal(G.validate(shape,{lengths:[5,4,4]}),false);
});
test('line intersections, supporting lines and perpendicular feet are consistent',()=>{
  const edge=G.segment(O,p(6,0));
  assert.equal(G.segment(O,O),null);
  assert.equal(G.lines(edge,G.segment(p(0,2),p(3,2))).kind,'parallel');
  assert.equal(G.lines(edge,G.segment(p(2,0),p(8,0))).kind,'coincident');
  assert.equal(G.lines(edge,G.segment(p(8,1),p(8,4)),'segment').kind,'outside');
  assert.deepEqual(G.altitude(p(3,4),O,p(6,0)).foot,p(3,0));
  assert.equal(G.altitude(p(-3,4),O,p(6,0)).kind,'extension');
  assert.equal(G.altitude(p(0,4),O,p(6,0)).kind,'endpoint');
  assert.equal(G.altitude(p(3,4),O,O),null);
  const right=G.measure([O,p(6,0),p(0,4)]);
  const foot=right.altitudes[0].foot;
  assert.equal(right.altitudes[0].kind,'inside');
  assert.ok(Math.abs(G.angle(foot,O,p(6,0))-90)<1e-10);
  const obtuse=G.measure([O,p(6,0),p(-2,4)]);
  assert.equal(obtuse.altitudes.filter(x=>x.kind==='extension').length,2);
});
test('sixty missions accept valid constructions across four seeds and reject unrelated settings',()=>{
  for(const [world,info] of Object.entries(M.worlds)){
    assert.equal(info.names.length,10);
    for(let i=0;i<10;i++)for(let seed=0;seed<4;seed++){
      const q=M.challenge(world,i,seed);
      const s={...q.target,base:2,marks:[]};
      let points=null;
      if(q.mode==='tools')s.marks.push({...s,instrument:'Compass'});
      if(['sss','equilateral','bridge','classification','missing'].includes(q.mode))points=G.sss(s.a,s.b,s.c);
      if(q.mode==='sas')points=G.sas(s.a,s.b,s.c);
      if(q.mode==='asa')points=G.asa(s.a,s.b,s.c);
      if(q.mode==='altitude')points=[O,p(s.a,0),p(s.b,s.c)];
      if(q.mode==='lines')points=[O,p(4,0),p(2,2)];
      assert.equal(q.evaluate(s,points,q.choice),true,world+': '+q.title+' seed '+seed);
      assert.equal(!!q.evaluate({a:99,b:99,c:99,base:1,marks:[]},null,''),false);
    }
  }
});
