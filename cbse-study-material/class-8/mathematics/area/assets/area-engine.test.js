const assert = require("node:assert/strict");
const {test} = require("node:test");
const G = require("./area-engine");
function close(a,b) {
  assert.ok(Math.abs(a-b)<1e-8, a+" differs from "+b);
}
test("rectangle, right triangle and trapezium share perpendicular measurements",()=>{
  close(G.rectangle(5.5,3),16.5);
  close(G.triangle(7,3.2),11.2);
  close(G.trapezium(24,36,14),420);
  assert.throws(()=>G.trapezium(0,3,4));
});
test("asymmetric internal and external borders subtract the inner area",()=>{
  assert.deepEqual(G.path(16,10,2,1,2,1),{outer:[19,13],inner:[16,10],area:87});
  assert.deepEqual(G.path(16,10,2,1,2,1,true),{outer:[16,10],inner:[13,7],area:69});
  assert.throws(()=>G.path(10,7,2,2,3,4,true),/remains/);
});
test("ear clipping covers concave plots in either orientation",()=>{
  const polygon=G.parsePoints("0,0;10,0;10,5;6,3;0,7");
  for(const plot of [polygon,[...polygon].reverse()]){
    const parts=G.triangulate(plot);
    assert.equal(parts.length,3);
    close(parts.reduce((acc,t)=>acc+G.area(t),0),46);
    close(G.area(plot),46);
  }
});
test("invalid survey boundaries are rejected",()=>{
  assert.throws(()=>G.parsePoints("3, ;9,4"),/corner/);
  assert.throws(()=>G.triangulate([[0,0],[3,3],[0,3],[3,0]]),/crosses/);
  assert.throws(()=>G.triangulate([[0,0],[1,0],[2,0],[3,2]]),/collinear/);
  assert.throws(()=>G.triangulate([[0,0],[2,2],[0,0]]),/distinct/);
});
test("every horizontal shear preserves area",()=>{
  for(let shear=-15;shear<=15;shear++){
    close(G.area([[0,0],[9,0],[9+shear,6],[shear,6]]),54);
  }
});
test("the transferred end piece preserves area throughout a dissection",()=>{
  for(let s=0;s<=9;s++){
    const piece=[[s,0],[s+3,0],[s+3,5]];
    const remainder=[[3,0],[9,0],[12,5],[3,5]];
    close(G.area(piece)+G.area(remainder),45);
  }
});
test("half-turn copies of trapeziums make an equal-height parallelogram",()=>{
  for(let offset=-6;offset<=8;offset++){
    const original=[[0,0],[8,0],[offset+5,4],[offset,4]];
    const copy=original.map(([x,y])=>[13+offset-x,4-y]);
    close(G.area(copy),G.area(original));
    close(G.area([[0,0],[13,0],[13+offset,4],[offset,4]]),2*G.area(original));
  }
});
test("reflection minimizes lengths and handles finite bank endpoints",()=>{
  const open=G.shortestPath(6,3,5,0,6);
  close(open.x,2.25);
  close(open.length,10);
  const restricted=G.shortestPath(6,3,5,3,5);
  close(restricted.x,3);
  assert.ok(restricted.length>open.length);
});
test("square area conversions apply two length factors",()=>{
  close(G.convertArea(1,"ft²","in²"),144);
  close(G.convertArea(161.29,"cm²","in²"),25);
  close(G.convertArea(1,"acre","ft²"),43560);
  close(G.convertArea(1,"km²","ha"),100);
});
test("material allowance and cost use the converted area",()=>{
  const {order,cost}=G.material(50,249,10);
  close(order,55);
  close(cost,13695);
  assert.throws(()=>G.material(-3,200,2));
});
