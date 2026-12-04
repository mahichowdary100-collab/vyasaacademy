const assert=require("node:assert/strict");
const {test}=require("node:test");
const E=require("./inquiry-engine");
const ramp=[["Height","low","middle","high"],["Track","smooth","rough"],["Car","A","B"]];
const puri=[["Thickness","thin","medium","thick"],["Size","small","medium","large"],["Flour","A","B"],["Storage","fresh","stored"],["Surface","closed","open"]];
test("one intended change passes the fair-test check",()=>{
  assert.deepEqual(E.fair([0,0,0],[1,0,0],0,ramp),{fair:true,changed:["Height"]});
  assert.equal(E.fair([0,0,0],[0,0,0],0,ramp).fair,false);
});
test("a confound or a change to the wrong factor cannot pass",()=>{
  assert.equal(E.fair([0,0,0],[1,1,0],0,ramp).fair,false);
  assert.equal(E.fair([0,0,0],[0,1,0],0,ramp).fair,false);
});
test("locking matches every condition besides the target",()=>{
  assert.deepEqual(E.locked([1,1,0],[0,0,1],2,ramp),[1,1,1]);
});
test("invalid simulation boundaries are rejected",()=>{
  assert.throws(()=>E.fair([3,0,0],[1,0,0],0,ramp));
  assert.throws(()=>E.fair([1,0,0],[1,0,0],-1,ramp));
  assert.throws(()=>E.simulate("ramp",[1,0,0],13,ramp));
  assert.throws(()=>E.simulate("unknown",[1,0,0],3,ramp));
});
test("paired ramp readings are repeatable, labelled, and vary by trial",()=>{
  const a=E.simulate("ramp",[1,0,0],2,ramp);
  assert.deepEqual(a,E.simulate("ramp",[1,0,0],2,ramp));
  assert.notEqual(a.value,E.simulate("ramp",[1,0,0],3,ramp).value);
  assert.equal(a.label,"Illustrative simulated data");
});
test("unpuffed trials have no event time and puffed trials have a numeric reading",()=>{
  const samples=Array.from({length:12},(_,i)=>E.simulate("puri",[1,1,1,1,1],i+1,puri));
  assert.ok(samples.some(x=>x.value===null));
  assert.ok(samples.some(x=>x.value>0));
  assert.ok(samples.every(x=>x.label===E.label));
});
test("all instrument samples stay on labelled graduations with appropriate units",()=>{
  const types={ruler:"cm",cylinder:"mL",thermometer:"°C",stopwatch:"s",balance:"g",spring:"N"};
  for(const [name,unit] of Object.entries(types)){
    for(let i=0;i<8;i++){
      const m=E.measure(name,i);
      assert.equal(m.unit,unit);
      assert.ok(m.value>=m.min&&m.value<=m.max);
      assert.equal((m.value-m.min)%m.step,0);
      assert.equal(E.agrees(m,m.value),true);
      assert.equal(E.agrees(m,m.value+m.step),false);
    }
  }
});
