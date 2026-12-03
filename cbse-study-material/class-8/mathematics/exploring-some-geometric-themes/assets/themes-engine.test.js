"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const G=require("./themes-engine.js");
test("fractal step counts, perimeter, holes and area",()=>{
  assert.deepEqual([0,1,2,3].map(n=>G.recur("carpet",n).holes),[0,1,9,73]);
  assert.deepEqual([0,1,2,3].map(n=>G.recur("gasket",n).pieces),[1,3,9,27]);
  assert.deepEqual(G.recur("carpet",3).area,[512,729]);
  assert.deepEqual(G.recur("koch",2).perimeter,[48,9]);
  assert.equal(G.recur("koch",1).area[0]/G.recur("koch",1).area[1],4/3);
  assert.throws(()=>G.recur("gasket",8),/step/i);
});
test("Euler counts for many prisms and pyramids",()=>{
  for(let n=3;n<15;n++)for(const k of ["prism","pyramid"]){
    const m=G.solidCounts(n,k);
    assert.equal(m.faces-m.edges+m.vertices,2);
  }
  assert.deepEqual(G.solidCounts(10,"prism"),{faces:12,edges:30,vertices:20});
});
test("enumerates all 11 free cube nets, closes faces with no duplicate normals",()=>{
  const nets=G.cubeNets();
  assert.equal(nets.length,11);
  assert.equal(new Set(nets.map(JSON.stringify)).size,11);
  for(const net of nets){
    assert.ok(G.validateNet(net));
    const frames=G.fold(net);
    assert.equal(new Set(frames.map(x=>x.w.join(","))).size,6);
    assert.equal(new Set(frames.map(x=>x.center.join(","))).size,6);
    for(const f of frames)assert.equal(Math.hypot(...f.w),1);
  }
  assert.equal(G.validateNet([[0,0],[1,0],[2,0],[3,0],[4,0],[5,0]]),false);
  assert.equal(G.validateNet([[0,0],[0,1],[1,0],[1,1],[2,0],[2,1]]),false);
});
test("all six exercise layouts agree with their assigned folds",()=>{
  const exercise=[
    [[0,0],[1,0],[1,1],[2,1],[3,1],[4,1]],[[0,0],[1,0],[2,0],[2,1],[3,1],[4,1]],
    [[0,0],[1,0],[1,1],[2,1],[2,2],[3,2]],[[0,1],[1,1],[2,1],[3,1],[2,0],[2,2]],
    [[0,0],[1,0],[2,0],[3,0],[1,1],[1,2]],[[0,1],[1,1],[2,1],[3,1],[2,0],[1,2]]];
  assert.deepEqual(exercise.map(G.validateNet),[false,true,true,true,false,true]);
});
test("comparison of opposite-vertex unfolded paths",()=>{
  assert.deepEqual(G.shortest(8,4,3).map(x=>x.squared),[113,137,153]);
  assert.deepEqual(G.shortest(4,4,4).map(x=>x.squared),[80,80,80]);
  assert.ok(G.shortest(8,4,3).every(x=>x.width>x.seam));
  assert.throws(()=>G.shortest(3,0,1),/positive/i);
});
test("projections drop the right coordinate and hidden cubes overlap",()=>{
  const blocks=[[0,0,0],[0,0,1],[1,0,0],[1,1,0]];
  assert.deepEqual(G.views(blocks),{top:[[0,0],[1,0],[1,1]],front:[[0,0],[0,1],[1,0]],side:[[0,0],[0,1],[1,0]]});
  assert.deepEqual(G.project([4,6,3],"front"),[4,3]);
});
test("isometric unit scales and a false apparent join",()=>{
  for(const axis of [[1,0,0],[0,1,0],[0,0,1]])assert.ok(Math.abs(Math.hypot(...G.iso(axis))-1)<1e-12);
  assert.deepEqual(G.iso([1,1,1]),[0,0]);
  assert.equal(G.close([[1,0,0],[0,1,0],[0,0,1]]),false);
  assert.equal(G.close([[1,0,0],[-1,0,0]]),true);
});

test("arbitrary endpoints recover the textbook ant route and all squared distances",()=>{
  const routes=G.cuboidRoutes([30,12,12],{face:0,u:1/2,v:1/12},{face:1,u:1/2,v:11/12});
  assert.equal(routes.length,16);
  assert.equal(routes[0].squared,1600);
  assert.deepEqual([...new Set(routes.map(r=>r.squared))],[1600,1658,1764,1864,2258,3280]);
  assert.deepEqual(routes[0].pointA,[0,6,1]);
  assert.deepEqual(routes[0].pointB,[30,6,11]);
});
test("general unfolding and opposite corner formula agree across dimensions",()=>{
  for(const dims of [[1,1,1],[16,4,3],[2,5,7],[6.5,3.25,9.5],[12,30,12]]){
    for(let axis=0;axis<3;axis++){
      const candidates=G.cuboidRoutes(dims,{face:axis*2,u:0,v:0},{face:axis*2+1,u:1,v:1});
      assert.equal(candidates[0].squared,G.shortest(...dims)[0].squared);
    }
  }
});
test("same-face, adjacent-face and zero-distance boundary endpoints",()=>{
  const adjacent=G.cuboidRoutes([8,4,4],{face:1,u:.5,v:.5},{face:2,u:.75,v:0});
  assert.equal(adjacent[0].squared,20);
  const same=G.cuboidRoutes([8,4,4],{face:5,u:.25,v:0},{face:5,u:.75,v:1});
  assert.equal(same[0].squared,32);
  assert.deepEqual(same[0].faces,[5]);
  const shared=G.cuboidRoutes([8,4,4],{face:0,u:0,v:0},{face:2,u:0,v:0});
  assert.equal(shared[0].squared,0);
  assert.throws(()=>G.cuboidRoutes([8,4,4],{face:7,u:.5,v:.5},{face:3,u:0,v:0}),/select a face/i);
});
