"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const O=require("./optical-engine.js");
const near=(actual,expected,precision=1e-7)=>assert.ok(Math.abs(actual-expected)<precision,actual+" vs "+expected);

test("35 degree reflection and equal angles for tilted mirrors",()=>{
  near(O.reflectAngle(35).r,35);
  near(O.reflectAngle(35,32).r,35);
});

test("25 from the surface corresponds to 65 from the normal",()=>{
  const ray=O.reflectAngle(65,-14);
  near(ray.r,65);
  assert.equal(ray.fromSurface,25);
});

test("plane mirror puts a 40 cm object 40 cm behind the mirror",()=>{
  const model=O.image("plane",40,10);
  assert.deepEqual(model.image,[40,3]);
  assert.equal(model.image[0]-model.object,80);
  assert.equal(model.mag,1);
});

test("concave mirror at 30 cm projects a real inverted diminished image",()=>{
  const model=O.image("concaveMirror",30,10);
  assert.deepEqual(model.image,[-15,-1.5]);
  assert.equal(model.mag,-.5);
  assert.equal(model.kind,"Real");
  assert.equal(model.size,"Diminished");
});

test("concave mirror inside focus gives upright virtual enlargement",()=>{
  const model=O.image("concaveMirror",5,10);
  assert.deepEqual(model.image,[10,6]);
  assert.equal(model.mag,2);
  assert.equal(model.kind,"Virtual");
  assert.equal(model.orientation,"Erect");
});

test("convex mirror places the virtual image behind the reflector",()=>{
  const model=O.image("convexMirror",20,10);
  near(model.distance,-20/3);
  near(model.mag,1/3);
  assert.ok(model.image[0]>0);
  assert.equal(model.kind,"Virtual");
});

test("convex lens at 30 cm produces an inverted outgoing image",()=>{
  const model=O.image("convexLens",30,10);
  assert.deepEqual(model.image,[15,-1.5]);
  assert.equal(model.mag,-.5);
});

test("convex lens used close up makes a virtual magnified image",()=>{
  const model=O.image("convexLens",5,10);
  assert.deepEqual(model.image,[-10,6]);
  assert.equal(model.mag,2);
});

test("concave lens produces a reduced virtual image on the object side",()=>{
  const model=O.image("concaveLens",20,10);
  near(model.distance,-20/3);
  near(model.mag,1/3);
  assert.equal(model.size,"Diminished");
});

test("Snell refraction from air to glass at 30 degrees",()=>{
  near(O.refract(30,1,1.5).angle,19.47122,1e-5);
});

test("normal incidence has zero transmitted angle and reflected path retraces",()=>{
  assert.equal(O.refract(0,1,1.5).angle,0);
  const ray=O.reflectAngle(0,28);
  assert.equal(ray.r,0);
  ray.outgoing.forEach((value,i)=>near(value,-ray.incoming[i]));
});

test("focal-position rays remain parallel with finite drawable paths",()=>{
  for(const type of ["concaveMirror","convexLens"]){
    const model=O.image(type,10,10);
    assert.equal(model.image,null);
    assert.equal(model.distance,null);
    assert.equal(model.kind,"At infinity");
    const slopes=O.rayPaths(model).map(ray=>ray.slope);
    assert.equal(new Set(slopes).size,1);
    assert.ok(slopes.every(Number.isFinite));
  }
});

test("total internal reflection removes the propagating transmitted ray",()=>{
  const result=O.refract(50,1.5,1);
  assert.equal(result.angle,null);
  assert.equal(result.tir,true);
  near(result.critical,41.810315,1e-5);
});

test("the parallel slab preserves the emerging direction and shifts the beam",()=>{
  const result=O.slab(40,1,1.5,8);
  near(result.emergent,40);
  assert.ok(result.shift>0);
  near(O.slab(0,1,1.5,8).shift,0);
  near(O.apparentDepth(12,1.5,1),8);
});

test("true rays and virtual extensions follow the same solved line",()=>{
  for(const type of ["convexLens","concaveLens","concaveMirror","convexMirror","plane"]){
    const model=O.image(type,25,10);
    for(const ray of O.rayPaths(model)){
      near(ray.hit[1]+ray.slope*model.image[0],model.image[1]);
      assert.equal(Boolean(ray.extension),model.kind==="Virtual");
    }
  }
});

test("screen projection matches real image distance only",()=>{
  const real=O.image("convexLens",30,10);
  assert.equal(O.project(real,15).sharp,true);
  assert.equal(O.project(real,19).error,4);
  assert.equal(O.project(O.image("concaveLens",30,10),15).available,false);
});

test("reused periscope and construction checks respond to actual settings",()=>{
  assert.equal(O.periscope(45,45).reached,true);
  assert.equal(O.periscope(25,45).reached,false);
  assert.equal(O.wedgeCopies([1,.5],60).length-1,5);
  assert.equal(O.checkAngle(35.9,35),true);
  assert.equal(O.checkAngle(37,35),false);
  assert.throws(()=>O.image("convexLens",0,10));
  assert.throws(()=>O.refract(90,1,1.5));
});
test("an equal-aperture convex mirror shows a wider model field",()=>{
  const plane=O.fieldOfView(4,20);
  const convex=O.fieldOfView(4,20,20);
  near(plane,2*Math.atan(.1)*180/Math.PI);
  assert.ok(convex>plane);
  assert.throws(()=>O.fieldOfView(4,20,1));
});
