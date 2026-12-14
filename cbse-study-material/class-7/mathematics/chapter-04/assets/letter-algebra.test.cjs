const test = require('node:test');
const assert = require('node:assert/strict');
const algebra = require('./letter-algebra.js');

const simplified = [
  ['x+x','2x'], ['3x+5x','8x'], ['7a−2a','5a'], ['5x+3+2x+7','7x + 10'],
  ['4x+3y+2x−y','6x + 2y'], ['5x−5x','0'], ['0x+7','7'], ['2(x+5)','2x + 10'],
  ['3(x−4)','3x − 12'], ['5x−(2x+3)','3x − 3'], ['−(x+3)','−x − 3'],
  ['2(x+5)+2x','4x + 10'], ['x/3+x/6','(1/2)x'], ['[2{x+3}]','2x + 6'],
  ['100000000000000009x+x','100000000000000010x']
];
for (const [expression, expected] of simplified) {
  test('simplify ' + expression, () => {
    assert.equal(algebra.simplify(expression), expected);
    assert.equal(algebra.simplify(expected), expected);
  });
}

test('symbolic comparison, including a numerical coincidence', () => {
  assert.ok(algebra.equivalent('3x+2x','5x'));
  assert.ok(algebra.equivalent('2(x+3)','2x+6'));
  assert.ok(algebra.equivalent('x×y+x×x','y×x+x×x'));
  assert.equal(algebra.equivalent('x+2','2x'), false);
  assert.equal(algebra.evaluate('x+2',{x:2}), algebra.evaluate('2x',{x:2}));
});

test('substitute exact assigned values', () => {
  assert.equal(algebra.evaluate('3x+5',{x:4}), '17');
  assert.equal(algebra.evaluate('3x+2y',{x:4,y:3}), '18');
  assert.equal(algebra.evaluate('4a+3',{a:5}), '23');
  assert.equal(algebra.evaluate('4x+10',{x:10}), '50');
  assert.equal(algebra.evaluate('2x−y',{x:'3/7',y:'-1/7'}), '1');
});

test('counts unique matchsticks over multiple figures', () => {
  for (let n = 1; n <= 100; n++) {
    for (const shape of ['squares','triangles','letters']) {
      const model = algebra.pattern(shape,n);
      assert.equal(algebra.evaluate(model.rule,{n}), String(model.total));
    }
  }
  assert.equal(algebra.pattern('squares',5).total,16);
  assert.equal(algebra.pattern('triangles',5).total,11);
  assert.throws(() => algebra.pattern('squares',0), RangeError);
});

for (const invalid of ['', 'x;', '2+', 'x(y]', 'temp', 'x y', '2 4', '2/3x', 'x/0', 'x/y', '2'.repeat(257), '('.repeat(37)+'x'+')'.repeat(37)]) {
  test('reject ' + JSON.stringify(invalid).slice(0,50), () => assert.throws(() => algebra.simplify(invalid)));
}
test('even cancelled letters require explicit assignments', () => {
  assert.throws(() => algebra.evaluate('x-x+1'), /Give a value for x/);
});
