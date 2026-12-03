const test=require('node:test');
const assert=require('node:assert/strict');
const e=require('./percentage-engine');
test('fraction decimal and percentage conversion is exact',()=>{
  assert.equal(e.show(e.rate('37.5%')),'3/8');
  assert.equal(e.show(e.percentage(2,7)),'200/7');
  assert.equal(e.show(e.percentOf(240,15)),'36');
  assert.ok(e.answer('6/8','3/4'));
  assert.ok(e.answer('100/3%','100/3%'));
  assert.ok(e.answer('75%','3/4'));
});
test('tax and discount are ordered; reversing divides by the factor',()=>{
  assert.equal(e.show(e.changes(800,[-10,5])),'756');
  assert.equal(e.show(e.reverse(1180,18)),'1000');
  assert.equal(e.show(e.reverse(12000,-25)),'16000');
});
test('compounding uses prior balance while simple interest uses principal',()=>{
  assert.equal(e.show(e.series(6000,10,3,true).at(-1)),'7986');
  assert.equal(e.show(e.series(6000,10,3,false).at(-1)),'7800');
  assert.equal(e.show(e.series(21000,-5,1).at(-1)),'19950');
  assert.equal(e.show(e.series(1250,-10,3).at(-1)),'3645/4');
});
test('gross, net and revenue margin retain separate bases',()=>{
  const x=e.transaction(14000,20000,1500);
  assert.equal(e.show(x.gross),'6000');
  assert.equal(e.show(x.net),'4500');
  assert.equal(e.show(x.netMargin),'45/2');
});
test('money rounding and invalid bases',()=>{
  assert.equal(e.money('24310.125'),'24310.13');
  assert.equal(e.money('-2.005'),'−2.01');
  assert.throws(()=>e.reverse(100,-100));
  assert.throws(()=>e.percentage(3,0));
  assert.throws(()=>e.change(100,-101));
  assert.throws(()=>e.series(100,5,41));
});
test('knights detect L-shape attacks and never attack within a row',()=>{
  assert.deepEqual(e.knightPairs([[0,0],[1,2],[4,4]]),[[[0,0],[1,2]]]);
  assert.equal(e.knightPairs(Array.from({length:8},(_,x)=>[x,0])).length,0);
  assert.equal(e.knightPairs([[0,0],[2,2],[4,4],[6,6],[8,8]]).length,0);
});
