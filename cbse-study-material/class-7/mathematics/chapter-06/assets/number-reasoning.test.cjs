const test = require("node:test");
const assert = require("node:assert/strict");
const N = require("./number-reasoning.js");

test("restore height ranks and reject impossible counts", () => {
  for (const clues of [[0,1,1,2,4,1,5],[0,0,0,0],[0,1,2,3],[0,1,0,1],[0,0,0,3,3,3,3]]) {
    assert.deepEqual(N.tallerBefore(N.restoreLine(clues)), clues);
  }
  assert.deepEqual(N.tallerBefore([3,3,1]), [0,0,2]);
  assert.throws(() => N.restoreLine([0,2]), RangeError);
});
test("exact signed and large parity", () => {
  assert.equal(N.parity("-9007199254740993"), "odd");
  assert.equal(N.parity(N.operation(-5,"-",7)), "even");
  assert.equal(N.parity(N.operation(5,"*",7)), "odd");
  assert.throws(() => N.integer(NaN), TypeError);
});
test("eight magic layouts, shifted and stretched", () => {
  for (let variant=0;variant<8;variant++) {
    const model=N.gridSums(N.magicSquare(-4,3,variant));
    assert.equal(model.magic,true);
    assert.equal(model.distinct,true);
    assert.equal(model.rows[0],24n);
  }
  assert.equal(N.gridSums([[1,2],[3,4]]).magic,false);
  assert.equal(N.gridSums([[1,1],[1,1]]).distinct,false);
});
test("rhythms form an exact recurrence and produce distinct patterns", () => {
  for (let beats=0;beats<11;beats++) {
    const patterns=N.compose(beats);
    assert.equal(BigInt(patterns.length),N.rhythms(beats));
    assert.ok(patterns.every(pattern=>pattern.reduce((a,b)=>a+b,0)===beats));
    assert.equal(new Set(patterns.map(String)).size,patterns.length);
  }
  assert.equal(N.rhythms(5),8n);
});
test("cryptarithms enforce uniqueness, carry, leading digits and bounds", () => {
  const send=N.solve("SEND + MORE = MONEY");
  assert.deepEqual(send.solutions,[{D:7,E:5,Y:2,N:6,R:8,O:0,S:9,M:1}]);
  assert.ok(send.complete);
  assert.ok(N.checkMapping("SEND+MORE=MONEY",send.solutions[0]));
  assert.equal(N.checkMapping("AB+AB=AC",{A:0,B:1,C:2}),false);
  assert.equal(N.checkMapping("A+A=B",{A:0,B:0}),false);
  assert.deepEqual(N.solve("A+A=AA").solutions,[]);
  assert.equal(N.solve("A+B=C",{limit:1}).complete,false);
  assert.ok(N.solve("A+B=C",{maxNodes:1}).nodes<=2);
});

test("printed digits participate in, but are separate from, mappings", () => {
  assert.deepEqual(N.solve("K2+K2=HMM").solutions,[{M:4,K:7,H:1}]);
  assert.deepEqual(N.solve("C1+C=1FF").solutions,[{C:9,F:0}]);
  assert.ok(N.checkMapping("C1+C=1FF",{C:9,F:0}));
  assert.throws(() => N.solve("0A+A=AA"),RangeError);
});
