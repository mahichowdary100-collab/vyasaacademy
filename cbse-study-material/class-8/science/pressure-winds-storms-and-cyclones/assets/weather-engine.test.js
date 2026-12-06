const {test}=require("node:test");
const assert=require("node:assert/strict");
const W=require("./weather-engine.js");
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+" ≠ "+b);
test("pressure increases with force, decreases with area and rejects zero area",()=>{
  close(W.pressure(20000,4*.25),20000);
  close(W.pressure(3500,7),500);
  close(W.pressure(2100,3.5),600);
  assert.throws(()=>W.pressure(40,0),RangeError);
});
test("depth and density raise gauge pressure while base area changes only total force",()=>{
  close(W.liquid(1000,1,.2).gauge,9810);
  close(W.liquid(1000,1,.4).gauge,W.liquid(1000,1,.2).gauge);
  close(W.liquid(1000,1,.4).baseForce,W.liquid(1000,1,.2).baseForce*2);
  assert.ok(W.liquid(1025,1).gauge>W.liquid(1000,1).gauge);
});
test("above-surface jets are dry and ideal range depends on height as well as depth",()=>{
  assert.equal(W.jet(1,1.1).active,false);
  assert.ok(W.jet(2,.25).speed>W.jet(2,1).speed);
  assert.ok(W.jet(2,.25).range<W.jet(2,1).range);
});
test("pressure falls with model altitude and a leak removes the holding force",()=>{
  assert.ok(W.airAt(1000)<W.airAt(0));close(W.airAt(0),101325);
  close(W.seal(.02,40,true).force,800);
  close(W.seal(.02,40,false).force,0);
});
test("day and night temperatures can reverse the circulation",()=>{
  assert.equal(W.breeze(34,24).name,"Sea breeze");
  assert.equal(W.breeze(20,25).name,"Land breeze");
  assert.equal(W.breeze(25,25).towards,null);
});
test("pressure-gradient arrows reverse, weaken over distance and vanish at equality",()=>{
  assert.equal(W.flow(1010,1000,20).direction,"Left to right");
  assert.equal(W.flow(1000,1010,20).arrow.direction,180);
  close(W.flow(1010,1000,20).arrow.magnitude,W.flow(1010,1000,10).arrow.magnitude/2);
  assert.equal(W.flow(1010,1010,20).arrow.direction,null);
});
test("storms need moist rising air in this model, and sound delay is in kilometres",()=>{
  assert.equal(W.storm(80,80,4).index,4);
  assert.equal(W.storm(30,80,4).index,1);
  close(W.sound(3),1.029);
});
test("hemispheric rotation differs and cyclone formation needs other factors",()=>{
  const p={water:29,moisture:80,shear:12,latitude:15,surface:"ocean",stage:4};
  const north=W.cyclone(p), south=W.cyclone({...p,latitude:-15});
  assert.equal(north.rotation,"Counterclockwise");
  assert.equal(south.rotation,"Clockwise");
  assert.equal(north.eye,true);
  assert.equal(W.cyclone({...p,latitude:2}).favourable,false);
  assert.equal(W.cyclone({...p,shear:38}).favourable,false);
  assert.ok(W.cyclone({...p,surface:"land"}).effective<north.effective);
});
test("training tracks stay bounded and show a wider later uncertainty band",()=>{
  assert.ok(W.track("bend",4).band>W.track("bend",0).band);
  assert.ok(W.track("coast",3).positions.flat().every(n=>n>=0&&n<=1));
  assert.throws(()=>W.track("actual forecast",1),RangeError);
});
test("the surge model only floods the selected cross-section if water reaches it",()=>{
  close(W.coast(.5,.5,1.3).excess,0);
  close(W.coast(1.4,.7,1.1).excess,1);
});
