const test = require("node:test");
const assert = require("node:assert/strict");
const A = require("./astronomy-geometry.js");
const close = (actual, expected, tolerance=1e-8) => assert.ok(Math.abs(actual-expected)<tolerance,actual+" ≠ "+expected);
const point = (actual,expected) => actual.forEach((coordinate,i)=>close(coordinate,expected[i]));

test("eastward surface rotation preserves latitude and returns after a model day", () => {
  point(A.surfacePoint(0,0,6),[0,1,0]);
  point(A.surfacePoint(40,-15,24),A.surfacePoint(40,-15,0));
  point(A.surfacePoint(90,10,10),[0,0,1]);
});

test("solar elevation is positive at the equatorial equinox noon and negative at midnight", () => {
  close(A.solarElevation(0,12,0),90);
  close(A.solarElevation(0,6,0),0);
  close(A.solarElevation(0,0,0),-90);
  close(A.solarElevation(90,7,23.44),23.44);
});

test("seasonal declination changes hemispheres and vanishes with zero tilt", () => {
  close(A.solarDeclination(90),23.44);
  close(A.solarDeclination(270),-23.44);
  close(A.solarDeclination(180),0);
  close(A.solarDeclination(90,0),0);
  close(A.solarDeclination(90,35),35);
});

test("daylight handles the equator, opposite latitude and polar day and night", () => {
  close(A.daylightHours(0,23.44),12);
  close(A.daylightHours(52,0),12);
  close(A.daylightHours(52,23.44)+A.daylightHours(-52,23.44),24);
  assert.equal(A.daylightHours(80,23.44),24);
  assert.equal(A.daylightHours(-90,23.44),0);
  assert.equal(A.daylightHours(90,0),12);
});

test("lunar phase fractions and waxing/waning convention agree with elongation", () => {
  close(A.phase(0).fraction,0);
  close(A.phase(90).fraction,.5);
  close(A.phase(180).fraction,1);
  close(A.phase(270).fraction,.5);
  assert.equal(A.phase(-45).name,"Waning crescent");
  assert.equal(A.phase(45).litSide,"right");
  assert.equal(A.phase(315).litSide,"left");
  assert.equal(A.phase(360).name,"New Moon");
});

test("synchronous orientation keeps the same lunar meridian toward Earth", () => {
  point(A.synchronousFace(0),[-1,0]);
  point(A.synchronousFace(90),[0,-1]);
  point(A.synchronousFace(180),[1,0]);
  point(A.synchronousFace(360),[-1,0]);
});

test("orbit latitude is zero at crossing nodes and has opposite signs between nodes", () => {
  close(A.orbitalLatitude(0),0);
  close(A.orbitalLatitude(180),0);
  close(A.orbitalLatitude(90),5.14);
  close(A.orbitalLatitude(270),-5.14);
  close(A.orbitalLatitude(77,0),0);
});

test("angular diameter shrinks with increasing distance and rejects invalid observations", () => {
  assert.ok(A.angularDiameter(3474,350000)>A.angularDiameter(3474,400000));
  close(A.angularDiameter(2,2),60);
  assert.throws(()=>A.angularDiameter(2,1),RangeError);
  assert.throws(()=>A.angularDiameter(0,10),RangeError);
});

test("observer-dependent solar classification handles contained discs and external tangent", () => {
  assert.equal(A.solarEclipse(.266,.28,0),"total");
  assert.equal(A.solarEclipse(.266,.24,0),"annular");
  assert.equal(A.solarEclipse(.266,.266,.05),"partial");
  assert.equal(A.solarEclipse(.25,.25,.5),"none");
  assert.equal(A.solarEclipse(.25,.25,0),"total");
  assert.throws(()=>A.solarEclipse(.25,.25,-.1),RangeError);
});

test("lunar shadow intersection handles penumbral, partial, total and no eclipse", () => {
  const radii = A.earthShadow(384400);
  assert.ok(radii.umbra<6371 && radii.penumbra>6371);
  assert.equal(A.lunarEclipse(0,1737,radii),"total");
  assert.equal(A.lunarEclipse(radii.umbra,1737,radii),"partial");
  assert.equal(A.lunarEclipse(radii.umbra+1737,1737,radii),"penumbral");
  assert.equal(A.lunarEclipse(radii.penumbra+1737,1737,radii),"none");
  assert.equal(A.lunarEclipse(0,1737,A.earthShadow(2000000)),"penumbral");
});
