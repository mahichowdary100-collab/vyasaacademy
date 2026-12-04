const assert = require('node:assert/strict');
const test = require('node:test');
const G = require('./geometry');

test('rotated squares satisfy every applicable inclusive class', () => {
  const r = G.inspect([[0,0],[2,1],[1,3],[-1,2]]);
  assert.equal(r.valid,true);
  assert.deepEqual(r.labels,['Quadrilateral','Convex','Trapezium','Kite','Parallelogram','Rectangle','Rhombus','Square']);
  assert.equal(r.diagonals.equal,true);
  assert.equal(r.diagonals.perpendicular,true);
  assert.equal(r.diagonals.bisectAC,true);
  assert.equal(r.diagonals.bisectBD,true);
});

test('rectangle, rhombus, and slanted parallelogram remain distinct', () => {
  const rect = G.inspect(G.construct('rectangle',8,4));
  assert.ok(rect.labels.includes('Rectangle') && !rect.labels.includes('Square') && !rect.labels.includes('Kite'));
  const pgram = G.inspect(G.construct('parallelogram',7,4,2));
  assert.ok(pgram.labels.includes('Parallelogram') && !pgram.labels.includes('Rectangle'));
  assert.ok(pgram.diagonals.bisectAC && pgram.diagonals.bisectBD);
  const rhombus = G.inspect(G.construct('rhombus',8,4,3));
  assert.ok(rhombus.labels.includes('Rhombus') && !rhombus.labels.includes('Square'));
  assert.ok(rhombus.diagonals.perpendicular && !rhombus.diagonals.equal);
});

test('a convex kite has perpendicular diagonals with one bisection', () => {
  const result = G.inspect([[0,0],[3,4],[0,6],[-3,4]]);
  assert.ok(result.labels.includes('Kite'));
  assert.ok(!result.labels.includes('Rhombus'));
  assert.equal(result.diagonals.perpendicular,true);
  assert.equal(result.diagonals.bisectAC,false);
  assert.equal(result.diagonals.bisectBD,true);
});

test('an isosceles trapezium has equal diagonals without mutual bisection', () => {
  const result = G.inspect([[0,0],[8,0],[6,4],[2,4]]);
  assert.ok(result.labels.includes('Trapezium') && !result.labels.includes('Rectangle'));
  assert.equal(result.diagonals.equal,true);
  assert.equal(result.diagonals.bisectAC,false);
  assert.equal(result.diagonals.bisectBD,false);
});

test('concave angles add to 360 degrees with either winding', () => {
  const points = [[0,0],[8,0],[3,2],[0,5]];
  for (const p of [points,[...points].reverse()]) {
    const result = G.inspect(p);
    assert.ok(result.labels.includes('Concave') && result.angles.some(n => n>180));
    assert.ok(Math.abs(result.angles.reduce((a,b)=>a+b,0)-360)<1e-10);
  }
});

test('crossed, repeated, collinear and nonfinite points are rejected', () => {
  for (const points of [
    [[0,0],[2,2],[0,2],[2,0]],
    [[0,0],[0,0],[2,2],[0,2]],
    [[0,0],[1,0],[2,0],[0,2]],
    [[0,0],[Infinity,0],[2,2],[0,2]],
    [[0,0],[1,1],[2,2],[3,3]]
  ]) assert.equal(G.inspect(points).valid,false);
});

test('translation, rotation, and scale preserve classifications', () => {
  const points=G.construct('square',5);
  for (const radians of [0.33,0.71,1.4]) {
    const p=points.map(([x,y])=>[10+3*(x*Math.cos(radians)-y*Math.sin(radians)),
                                   5+3*(x*Math.sin(radians)+y*Math.cos(radians))]);
    assert.ok(G.inspect(p).labels.includes('Square'));
  }
});

test('segment checks and triangle congruence work on opposite arrangements', () => {
  assert.deepEqual(G.diagonalIntersection([0,0],[0,4],[6,4],[6,0]),[3,2]);
  assert.equal(G.segmentsIntersect([0,0],[1,0],[2,0],[4,0]),false);
  const first=[[0,0],[3,0],[0,4]];
  assert.equal(G.congruent(first,[[0,0],[0,-4],[-3,0]]),true);
  assert.equal(G.congruent(first,[[0,0],[6,0],[0,8]]),false);
});
