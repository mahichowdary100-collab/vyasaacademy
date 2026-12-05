const {test}=require('node:test');
const assert=require('node:assert/strict');
const engine=require('./health-engine.js');

test('fictional observations are reproducible and conserve the population',()=>{
  for(let route=0;route<4;route++) for(let file=0;file<3;file++) for(let step=0;step<4;step++){
    const first=engine.contactRecord(route,false,file,step);
    assert.deepEqual(first,engine.contactRecord(route,false,file,step));
    assert.equal(first.contacts+first.remaining,first.population);
    assert.equal(new Set(first.contactsSeen).size,first.contacts);
    assert.ok(first.contactsSeen.every(id=>Number.isInteger(id)&&id>=0&&id<first.population));
  }
});
test('protections interrupt fixed classroom route examples',()=>{
  for(let route=0;route<4;route++) for(let file=0;file<3;file++){
    assert.equal(engine.contactRecord(route,false,file,0).contacts,0);
    assert.ok(engine.contactRecord(route,true,file,3).contacts<engine.contactRecord(route,false,file,3).contacts);
  }
});
test('wrong model record indices fail clearly',()=>{
  assert.throws(()=>engine.contactRecord(4,false,0,0),RangeError);
  assert.throws(()=>engine.contactRecord(0,false,-1,0),RangeError);
  assert.throws(()=>engine.contactRecord(0,false,0,4),RangeError);
});
test('dengue and malaria have different pathogens and vectors',()=>{
  const a=engine.vectorRecord(0,true,false),b=engine.vectorRecord(1,true,false);
  assert.match(a.pathogen,/Plasmodium/); assert.match(a.vector,/Anopheles/);
  assert.match(b.pathogen,/virus/); assert.match(b.vector,/Aedes/);
  assert.ok(a.canTransfer&&b.canTransfer);
  for(let i=0;i<2;i++){
    assert.equal(engine.vectorRecord(i,false,false).canTransfer,false);
    assert.equal(engine.vectorRecord(i,true,true).canTransfer,false);
  }
});
test('later responses are earlier in the classroom record',()=>{
  const first=engine.responseRecord(0),repeat=engine.responseRecord(1);
  assert.ok(repeat.findIndex(n=>n>=4)<first.findIndex(n=>n>=4));
  assert.equal(engine.immuneStation(4)[0],"Immune memory");
});
test('resistant share can increase without increasing resistant count',()=>{
  const selected=engine.selectionRecord(true);
  assert.deepEqual(selected.resistant,[2,2]);
  assert.deepEqual(selected.percentage,[10,40]);
  assert.deepEqual(engine.selectionRecord(false).percentage,[10,10]);
});
