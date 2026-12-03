const test = require('node:test');
const assert = require('node:assert/strict');
const e = require('./proportion-engine');
test('ratios reduce exactly and preserve order',()=>{
  assert.equal(e.asRatio(e.ratio('2.40','0.8')),'3:1');
  assert.equal(e.asRatio(e.ratio('3/8','5/12')),'9:10');
  assert.ok(e.equivalent('0.666','333/500'));
  assert.ok(e.equivalent('12:18','2/3'));
  assert.equal(e.equivalent('4:7','7:4'),false);
});
test('each missing position restores the original proportion',()=>{
  for(let i=0;i<4;i++){
    const raw=['3','5','12','20'];
    raw[i]='';
    const found=e.missing(raw);
    assert.equal(e.show(found.value),['3','5','12','20'][i]);
  }
  assert.equal(e.show(e.missing(['4','7','5','']).value),'35/4');
  assert.throws(()=>e.missing(['3','0','9','']));
});
test('mixture strength and sharing preserve exact fractions',()=>{
  assert.equal(e.show(e.concentration(24,56)),'3/10');
  assert.equal(e.compare(e.concentration(300,600),e.concentration(15,35)),1);
  assert.deepEqual(e.share(84,[2,3,7],true).shares.map(e.show),['14','21','49']);
  assert.throws(()=>e.share(85,[2,3,7],true));
});
test('unit dimensions, acreage, temperature and time',()=>{
  assert.equal(e.show(e.convert('1','m²','cm²')),'10000');
  assert.equal(e.show(e.convert('1','acre','ft²')),'43560');
  assert.equal(e.show(e.convert('-40','°C','°F')),'−40'.replace('−','-'));
  assert.equal(e.show(e.convert(77,'°F','°C')),'25');
  assert.equal(e.show(e.convert(2,'h','s')),'7200');
  assert.throws(()=>e.convert(1,'m','m²'));
});
test('all printed Binairo starter boards have unique verified solutions',()=>{
  const lastRows=['101010','110010','110010'];
  e.boards.forEach((board,i)=>{
    const [result,...others]=e.solveBoard(board);
    assert.ok(result && !others.length);
    assert.equal(result[5],lastRows[i]);
    assert.equal(new Set(result).size,6);
    assert.equal(new Set(Array.from({length:6},(_,col)=>result.map(row=>row[col]).join(''))).size,6);
  });
});
test('invalid inputs cannot produce a ratio',()=>{
  for (const value of ['1/0','Infinity','(2+3)','x','1,2','']) assert.throws(()=>e.parse(value));
  assert.throws(()=>e.ratio('3','-7'));
  assert.throws(()=>e.concentration('0','0'));
  assert.equal(e.show(e.parse('1,50,000.25')),'600001/4');
});
