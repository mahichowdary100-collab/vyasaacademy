const test=require("node:test");
const assert=require("node:assert/strict");
const G=require("./geometry.js");
const near=(a,b,margin=1e-7)=>assert.ok(Math.abs(a-b)<margin,`${a} ≠ ${b}`);
test("finite-circle contact boundaries, symmetry and overlap formula",()=>{
  near(G.intersectArea(2,1,0),Math.PI);
  near(G.intersectArea(2,1,1),Math.PI);
  near(G.intersectArea(1,1,2),0);
  near(G.intersectArea(1,1,1),2*Math.PI/3-Math.sqrt(3)/2);
  near(G.intersectArea(3,2,4),G.intersectArea(2,3,4));
  near(G.intersectArea(0,2,0),0);
});
test("all presets yield the intended eclipse, including a no-eclipse full Moon",()=>{
  for(const [name,type] of Object.entries({normal:"none",penumbral:"penumbral",partial:"partial",total:"total",central:"total",sequence:"none"})){
    const result=G.observe(G.preset(name));
    assert.equal(result.type,type,name);
    assert.equal(result.phase,"Full Moon");
    assert.ok(result.inUmbra>=0&&result.inPenumbra>=0&&result.inUmbra+result.inPenumbra<=1+1e-9);
  }
  near(G.observe(G.preset("central")).inUmbra,1);
  near(G.observe(G.preset("central")).offset,0);
  assert.ok(G.observe(G.preset("total")).offset>0);
});
test("shadow depends on axial distance and Sun–Earth separation",()=>{
  const config=G.preset("central"), baseline=G.observe(config);
  const farther=G.observe({...config,lunarDistance:405000});
  assert.ok(farther.shadow.umbra<baseline.shadow.umbra&&farther.shadow.penumbra>baseline.shadow.penumbra);
  assert.ok(G.observe({...config,solarDistance:152000000}).shadow.umbra>baseline.shadow.umbra);
});
test("moving the Sun to the opposite side creates a foreground Moon with no eclipse",()=>{
  const result=G.observe({...G.preset("central"),bearing:180});
  assert.ok(result.x<0);
  assert.equal(result.phase,"New Moon");
  assert.equal(result.type,"none");near(result.inUmbra+result.inPenumbra,0);
});
test("node orientation and orbital inclination affect full-Moon alignment",()=>{
  assert.equal(G.observe({...G.defaults,node:90}).type,"none");
  assert.equal(G.observe({...G.defaults,node:90,incline:0}).type,"total");
  assert.equal(G.observe({...G.defaults,node:0,incline:15}).type,"total");
});
test("central sequence has all contacts in order and true tangency at each boundary",()=>{
  const events=G.contacts(G.preset("central"));
  assert.deepEqual(events.map(e=>e.name),["P1","U1","U2","Greatest","U3","U4","P4"]);
  near(events[0].offset,events[0].shadow.penumbra+G.constants.moon,.0001);
  near(events[1].offset,events[1].shadow.umbra+G.constants.moon,.0001);
  near(events[2].offset,events[2].shadow.umbra-G.constants.moon,.0001);
  near(events[0].minutes,-events[6].minutes,.000001);
});
test("partial paths omit totality and penumbral paths omit umbral contacts",()=>{
  assert.deepEqual(G.contacts(G.preset("partial")).map(e=>e.name),["P1","U1","Greatest","U4","P4"]);
  assert.deepEqual(G.contacts(G.preset("penumbral")).map(e=>e.name),["P1","Greatest","P4"]);
  assert.deepEqual(G.contacts(G.preset("normal")),[]);
});
test("finds both penumbral contacts in a grazing pass narrower than a timeline step",()=>{
  const incline=5.14, radians=Math.PI/180, travel=.125;
  function orbit(relativeNode) {
    const correction=Math.atan2(-Math.cos(incline*radians)*Math.sin(relativeNode*radians),Math.cos(relativeNode*radians))/radians;
    const node=travel*.032-correction;
    return {...G.defaults,travel,incline,node,bearing:node-relativeNode};
  }
  let low=0, high=45;
  for(let i=0;i<55;i++){
    const middle=(low+high)/2, s=G.observe(orbit(middle));
    if(s.shadow.penumbra+G.constants.moon-s.offset>.001)low=middle; else high=middle;
  }
  const config=orbit(low);
  assert.equal(G.observe({...config,travel:0}).type,"none");
  assert.equal(G.observe({...config,travel:.25}).type,"none");
  const events=G.contacts(config);
  assert.deepEqual(events.map(e=>e.name),["P1","Greatest","P4"]);
  assert.ok(events[0].travel>0&&events[2].travel<.25);
  near(events[1].travel,travel);
});
