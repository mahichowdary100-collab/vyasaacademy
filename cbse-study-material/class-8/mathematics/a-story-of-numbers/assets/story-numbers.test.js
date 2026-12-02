const test = require('node:test');
const assert = require('node:assert/strict');
const { whole, encoding, decoding, expanded, roman, fromRoman } = require('./story-numbers');

test('the modern Roman convention round-trips every supported integer', () => {
  for (let n = 1; n <= 3999; n++) assert.equal(fromRoman(roman(n)), BigInt(n));
  assert.equal(roman(944), 'CMXLIV');
  assert.equal(fromRoman('VIIII', true), 9n);
  assert.equal(fromRoman('IIII', true), 4n);
  for (const invalid of ['IIII', 'IC', 'VX', 'IIV', 'MMMM', '', 'N']) {
    assert.throws(() => fromRoman(invalid), RangeError);
  }
  assert.throws(() => fromRoman('IX', true), RangeError);
  assert.throws(() => roman(0), RangeError);
});

test('fixed-base conversion uses exact integer arithmetic', () => {
  const values = [0n, 1n, 25n, 73n, 123456n, 999999999999999999999999999999999999999999999999n];
  for (let base = 2; base <= 60; base++) {
    for (const n of values) assert.equal(decoding(encoding(n, base), base), n);
  }
  assert.deepEqual(encoding(3605, 60), [1, 0, 5]);
  assert.equal(expanded([1, 0, 5], 60), '1 × 3600 + 0 × 60 + 5 × 1');
  assert.deepEqual(encoding(25, 2), [1, 1, 0, 0, 1]);
});

test('NCERT Maya swaps the twenties exchange rate from 20 to 18', () => {
  for (const [value, rows] of [[359, [17,19]], [360, [1,0,0]], [367, [1,0,7]], [721, [2,0,1]], [7200, [1,0,0,0]]]) {
    assert.deepEqual(encoding(value, 20, true), rows);
    assert.equal(decoding(rows, 20, true), BigInt(value));
  }
  assert.equal(decoding([1,0,1], 20), 401n);
  assert.equal(decoding([1,0,1], 20, true), 361n);
  assert.equal(expanded([1,0,0,0], 20, true), '1 × 7200 + 0 × 360 + 0 × 20 + 0 × 1');
  assert.throws(() => decoding([18,0], 20, true), RangeError);
});

test('invalid numbers, place groups and radices are rejected', () => {
  for (const invalid of ['2.5', '-1', '', '10e3', '3,000', '9'.repeat(49)]) assert.throws(() => whole(invalid), RangeError);
  for (const invalid of [1, 2.5, 61, NaN]) assert.throws(() => encoding(5, invalid), RangeError);
  for (const invalid of [[], [-1], [60], [4.5], ['4']]) assert.throws(() => decoding(invalid, 60), RangeError);
  assert.throws(() => decoding([0, 5], 5), RangeError);
});


test('additive values permit duplicate groups and regroup with a fixed exchange', () => {
  const { additiveGroups, additiveValue } = require('./story-numbers');
  const input = [{ place: 2, count: 9 }, { place: 2, count: 4 }, { place: 0, count: 26 }];
  const n = additiveValue(input, 10);
  assert.equal(n, 1326n);
  assert.deepEqual(additiveGroups(n, 10), [
    { place: 3, count: 1 }, { place: 2, count: 3 }, { place: 1, count: 2 }, { place: 0, count: 6 }
  ]);
  assert.deepEqual(additiveGroups(16, 4), [{ place: 2, count: 1 }]);
  assert.deepEqual(additiveGroups(0, 5), []);
  assert.throws(() => additiveValue([{ place: -1, count: 3 }], 10), RangeError);
});
