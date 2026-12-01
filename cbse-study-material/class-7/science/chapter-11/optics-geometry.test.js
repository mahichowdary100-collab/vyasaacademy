const test = require("node:test");
const assert = require("node:assert/strict");
const G = require("./optics-geometry.js");

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, actual + " ≠ " + expected);
const point = (actual, expected) => actual.forEach((value, axis) => close(value, expected[axis]));

test("ray hits an opaque segment only in front of the source and within its edges", () => {
  point(G.raySegment([0,0],[1,0],[4,-1],[4,1]).point,[4,0]);
  point(G.raySegment([0,0],[1,0],[4,0],[4,1]).point,[4,0]);
  assert.equal(G.raySegment([0,0],[1,0],[-4,-1],[-4,1]),null);
  assert.equal(G.raySegment([0,0],[1,0],[4,1],[4,2]),null);
  assert.equal(G.raySegment([0,0],[1,0],[0,4],[5,4]),null);
});

test("aperture passes a central and grazing ray and blocks the first misplaced hole", () => {
  const cards=[{x:1,center:0,half:1},{x:2,center:0,half:1},{x:3,center:1,half:1}];
  assert.ok(G.apertures([0,0],[1,0],cards).clear);
  cards[1].center=1.01;
  assert.deepEqual(G.apertures([0,0],[1,0],cards),{clear:false,blockedAt:[2,0]});
  assert.equal(G.apertures([0,0],[-1,0],cards).clear,false);
});

test("shadows use the distance ratio, offset the projection for a displaced source, and reject invalid geometry", () => {
  point(G.shadow(0,20,60,-2,2),[-6,6]);
  point(G.shadow(3,20,60,-2,2),[-12,0]);
  point(G.shadow(3,20,20,-2,2),[-2,2]);
  assert.throws(()=>G.shadow(0,50,20,-2,2),RangeError);
  assert.throws(()=>G.shadow(0,0,20,-2,2),RangeError);
});

test("extended sources create a penumbra or remove the full shadow if large enough", () => {
  assert.deepEqual(G.extendedShadow(1,20,40,-2,2),{outer:[-5,5],full:[-3,3]});
  assert.deepEqual(G.extendedShadow(0,20,40,-2,2),{outer:[-4,4],full:[-4,4]});
  assert.equal(G.extendedShadow(5,20,40,-2,2).full,null);
});

test("direction reflection preserves ray magnitude and reverses only the normal component", () => {
  point(G.vectorReflection([3,4],[0,-8]),[3,-4]);
  point(G.vectorReflection([0,1],[0,1]),[0,-1]);
  point(G.vectorReflection([1,0],[0,1]),[1,0]);
  assert.throws(()=>G.vectorReflection([1,0],[0,0]),RangeError);
});

test("plane reflection preserves separation and a finite mirror limits the visible field", () => {
  point(G.imagePoint([1,5],5),[9,5]);
  point(G.imagePoint(G.imagePoint([1,5],5),5),[1,5]);
  point(G.mirrorView([1,1],[0,1],5,0,2).point,[5,1]);
  assert.equal(G.mirrorView([1,1],[0,9],5,0,2),null);
  assert.equal(G.mirrorView([1,1],[6,1],5,0,2),null);
});

test("pinhole projection has inverted sign, geometric scale, and no zero-distance case", () => {
  close(G.pinhole(12,60,20),-4);
  close(G.pinhole(-12,60,20),4);
  close(G.pinhole(12,60,40),-8);
  assert.throws(()=>G.pinhole(12,0,20),RangeError);
  assert.throws(()=>G.pinhole(12,60,-2),RangeError);
});

test("two periscope reflections reach the correct exit for Z and U tubes", () => {
  const z=G.periscope(45,45,1),u=G.periscope(45,-45,-1);
  assert.ok(z.reached);point(z.points.at(-1),[2,4]);
  assert.ok(u.reached);point(u.points.at(-1),[-2,4]);
  assert.equal(G.periscope(45,45,-1).reached,false);
  assert.equal(G.periscope(20,45,1).reached,false);
  assert.equal(G.periscope(0,45,1).reflections,0);
});

test("wedge copies preserve radius and support boundary overlap", () => {
  const copies=G.wedgeCopies([Math.sqrt(3)/2,.5],60);
  assert.equal(copies.length,6);
  copies.forEach(position=>close(Math.hypot(...position),1));
  const boundary=G.wedgeCopies([1,0],60);
  point(boundary[0],boundary[1]);
  assert.throws(()=>G.wedgeCopies([1,0],37),RangeError);
});
