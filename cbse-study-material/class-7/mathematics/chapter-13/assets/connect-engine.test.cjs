const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./connect-engine.js");
const {worlds, mission} = require("./connect-missions.js");

test("missing entries are excluded while observed zeros count", () => {
  const data = M.parseObserved("0, 8 ; NA 4 ? — n/a");
  assert.deepEqual(data, {values:[0, 8000, 4000], missing:4});
  const result = M.statistics(data.values);
  assert.equal(result.count, 3);
  assert.equal(M.fractionText(result.meanExact), "4");
  assert.throws(() => M.statistics(M.parseObserved("?").values), RangeError);
  assert.throws(() => M.parseObserved("1 ".repeat(61)), RangeError);
});

test("means and two-middle medians retain exact values", () => {
  const result = M.statistics(M.parseObserved("2, -1, 2, 4, 1.25, 0.5").values);
  assert.equal(M.fractionText(result.meanExact), "35/24");
  assert.equal(M.fractionText(result.medianExact), "1.625");
  assert.equal(result.range, 5000);
  assert.equal(result.count, 6);
});

test("an outlier can change the mean substantially while preserving the median", () => {
  const sample = M.parseObserved("4, 5, 5, 6, 40").values;
  const original = M.statistics(sample);
  const without = M.statistics(sample.slice(0,-1));
  assert.equal(M.fractionText(original.meanExact), "12");
  assert.equal(M.fractionText(without.meanExact), "5");
  assert.deepEqual(original.medianExact, without.medianExact);
});

test("measurement error takes magnitude before averaging", () => {
  assert.equal(M.fractionText(M.error([1000, 4000, 8000], [2000, 3000, 8000]).meanExact), "2/3");
  assert.throws(() => M.error([1], [1,2]), RangeError);
});

test("code scoring handles repeated digits and exact matches separately", () => {
  assert.deepEqual(M.checkedCode("415", "451"), {exact:1, misplaced:2});
  assert.deepEqual(M.checkedCode("110", "011"), {exact:1, misplaced:2});
  assert.deepEqual(M.checkedCode("110", "111"), {exact:2, misplaced:0});
  assert.throws(() => M.checkedCode("415", "4A5"), RangeError);
});

test("each game generates ten solvable missions for each replay seed", () => {
  assert.equal(Object.keys(worlds).length, 6);
  for (const [id, world] of Object.entries(worlds)) {
    assert.equal(new Set(world.names).size, 10);
    for (const seed of [-7, 0, 1, 13]) {
      for (let i = 0; i < 10; i++) {
        const stage = mission(id, i, seed);
        assert.equal(stage.title, world.names[i]);
        assert.ok(stage.values.length > 0);
        if (stage.kind === "plot") {
          const expanded = stage.counts.flatMap(([value, count]) => Array(count).fill(value));
          assert.deepEqual(expanded, [...stage.values].sort((a,b) => a-b));
        } else if (stage.kind === "claim") {
          assert.equal(stage.target, String(stage.values.includes(Number(stage.proposed))));
        } else {
          assert.match(stage.target, /^[-−]?\d+(?:[./]\d+)?$/u);
        }
      }
    }
  }
});
