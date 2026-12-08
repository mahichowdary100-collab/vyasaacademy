"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const S=require("./celestial-engine.js");
const near=(a,b,tolerance=1e-8)=>assert.ok(Math.abs(a-b)<tolerance,a+" differs from "+b);

for(const [hours,degrees] of [[6,90],[24,360]])test(hours+" hours of simplified rotation",()=>assert.equal(S.rotation(hours),degrees));
test("a two-metre post at 45 degrees gives a two-metre shadow",()=>near(S.shadow(2,45).length,2));
test("an overhead Sun gives the zero shadow boundary",()=>assert.deepEqual(S.shadow(2,90),{length:0,azimuth:null}));
test("a Sun below the horizon has no direct shadow",()=>assert.equal(S.shadow(2,-10).length,null));
for(const [angle,fraction,stage] of [[0,0,"New"],[90,.5,"Waxing"],[180,1,"Full"],[270,.5,"Waning"]])test("projected phase at "+angle+" degrees",()=>{
  const p=S.phase(angle);near(p.fraction,fraction);assert.equal(p.stage,stage);
});
test("twelve lunar months total 354.36708 days",()=>near(S.calendar(1).lunar,354.36708));
test("annual lunar shortfall is 10.87512 days",()=>near(S.calendar(1).gap,10.87512));
test("Gregorian leap years include divisible-by-400 century years",()=>{
  const cases=[[2024,true],[2026,false],[2028,true],[1900,false],[2000,true],[2100,false],[2400,true]];
  for(const [year,value] of cases)assert.equal(S.leap(year),value);
});
test("a 400-year Gregorian cycle has 97 leap years and 146097 days",()=>{
  const total=Array.from({length:400},(_,i)=>2000+i).filter(S.leap).length;
  assert.equal(total,97);assert.equal(400-total,303);assert.equal(400*365+total,146097);
});
test("fixed 365-day calendar drifts 24.22 days over a century",()=>near(S.calendar(100).fixedDrift,24.22));
test("90 degrees is tithi eight",()=>assert.equal(S.tithi(90),8));
test("the tithi boundary at 12 degrees belongs to tithi two",()=>{
  assert.equal(S.tithi(11.99999),1);assert.equal(S.tithi(12),2);
});
test("a full turn normalises to zero and tithi one",()=>{
  assert.equal(S.phase(360).angle,0);assert.equal(S.tithi(360),1);
});
test("geometric equatorial equinox has twelve hours of day",()=>near(S.solar(0,12,0).daylight,12));
test("a north celestial pole marker altitude equals observer latitude",()=>{
  near(S.horizontal(23,90,45).altitude,23);near(S.horizontal(-23,90,45).altitude,-23);
  assert.notEqual(S.stars.find(row=>row[0]==="Polaris")[2],90);
});
test("civil Saka date conversion respects ordinary, leap and rollover boundaries",()=>{
  assert.deepEqual(S.gregorianToSaka("2026-03-22"),{year:1948,month:1,name:"Chaitra",day:1});
  assert.deepEqual(S.gregorianToSaka("2028-03-21"),{year:1950,month:1,name:"Chaitra",day:1});
  assert.equal(S.sakaToGregorian(1950,1,31),"2028-04-20");
  assert.equal(S.sakaToGregorian(1948,2,1),"2026-04-21");
  assert.equal(S.sakaToGregorian(1948,12,30),"2027-03-21");
  assert.throws(()=>S.sakaToGregorian(1948,1,31));
  assert.throws(()=>S.gregorianToSaka("2026-02-30"));
});
test("sidereal time uses the J2000 reference and east longitude",()=>{
  near(S.siderealTime("2000-01-01",12,0),280.46061837/15);
  near(S.siderealTime("2000-01-01",12,15),280.46061837/15+1);
  assert.equal(S.starView("2026-12-08",16,23,80).stars.length,26);
});
test("sundial, polar daylight and the 800 km circular satellite model",()=>{
  near(S.hourLine(23,12),0);
  assert.equal(S.hourLine(0,12),null);
  near(S.solar(80,12,90).daylight,24);
  near(S.solar(-80,12,90).daylight,0);
  near(S.satellitePeriod(800),100.7,1);
});
test("intercalation leaves less than a lunar month of residual lag",()=>{
  const model=S.calendar(8);
  assert.equal(model.extra,2);
  assert.ok(model.residual>=0&&model.residual<S.lunarMonth);
  near(model.extra*S.lunarMonth+model.residual,model.gap);
});