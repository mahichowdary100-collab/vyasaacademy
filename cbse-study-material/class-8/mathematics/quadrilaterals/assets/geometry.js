((root) => {
  'use strict';

  const tolerance = 1e-8;
  const vector = (a, b) => [b[0] - a[0], b[1] - a[1]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const length = (v) => Math.hypot(...v);
  const distance = (a, b) => length(vector(a, b));
  const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const near = (a, b, scale) => Math.abs(a - b) <= tolerance * scale;
  const parallel = (a, b) => near(cross(a, b), 0, length(a) * length(b));
  const perpendicular = (a, b) => near(dot(a, b), 0, length(a) * length(b));
  const orientation = (a, b, c) => {
    const u = vector(a, b);
    const v = vector(a, c);
    return parallel(u, v) ? 0 : Math.sign(cross(u, v));
  };

  function onSegment(a, b, p, scale) {
    return orientation(a, b, p) === 0 &&
      p.every((n, i) => n >= Math.min(a[i], b[i]) - scale * tolerance && n <= Math.max(a[i], b[i]) + scale * tolerance);
  }

  function segmentsIntersect(a, b, c, d, scale = Math.max(distance(a, b), distance(c, d))) {
    const o = [orientation(a, b, c), orientation(a, b, d), orientation(c, d, a), orientation(c, d, b)];
    return (o[0] * o[1] < 0 && o[2] * o[3] < 0) || onSegment(a, b, c, scale) ||
      onSegment(a, b, d, scale) || onSegment(c, d, a, scale) || onSegment(c, d, b, scale);
  }

  function diagonalIntersection(a, b, c, d) {
    const u = vector(a, c), v = vector(b, d);
    if (parallel(u, v)) return null;
    const delta = vector(a, b), determinant = cross(u, v);
    const t = cross(delta, v) / determinant, s = cross(delta, u) / determinant;
    if (Math.min(t, s) < -tolerance || Math.max(t, s) > 1 + tolerance) return null;
    return [a[0] + t * u[0], a[1] + t * u[1]];
  }

  function invalid(reason) { return { valid: false, reason }; }

  function inspect(points) {
    if (!Array.isArray(points) || points.length !== 4 ||
        points.some(p => !Array.isArray(p) || p.length !== 2 || p.some(n => !Number.isFinite(n)))) {
      return invalid('Use four finite coordinate pairs.');
    }
    const [a, b, c, d] = points;
    const edges = points.map((p, i) => vector(p, points[(i + 1) % 4]));
    const sides = edges.map(length), scale = Math.max(...sides);
    if (!Number.isFinite(scale) || scale > 1e140 || scale < 1e-140) return invalid('Use a larger or smaller construction scale.');
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        if (near(distance(points[i], points[j]), 0, scale)) return invalid('Two vertices coincide.');
      }
    }
    if (segmentsIntersect(a, b, c, d, scale) || segmentsIntersect(b, c, d, a, scale)) {
      return invalid('Opposite sides cross or touch.');
    }
    const turns = edges.map((edge, i) => cross(edge, edges[(i + 1) % 4]));
    if (edges.some((edge, i) => parallel(edge, edges[(i + 1) % 4]))) return invalid('Three consecutive vertices are collinear.');
    const winding = Math.sign(cross(vector(a, b), vector(a, c)) + cross(vector(a, c), vector(a, d)));
    const angles = points.map((p, i) => {
      const u = vector(p, points[(i + 3) % 4]), v = edges[i];
      const smaller = Math.atan2(Math.abs(cross(u, v)), dot(u, v)) * 180 / Math.PI;
      return Math.sign(turns[(i + 3) % 4]) === winding ? smaller : 360 - smaller;
    });
    const convex = angles.every(angle => angle < 180);
    const firstPair = parallel(edges[0], edges[2]), secondPair = parallel(edges[1], edges[3]);
    const pgram = convex && firstPair && secondPair;
    const rectangle = pgram && perpendicular(edges[0], edges[1]);
    const equalSide = (i, j) => near(sides[i], sides[j], scale);
    const rhombus = pgram && sides.every(side => near(side, sides[0], scale));
    const kite = convex && ((equalSide(0, 1) && equalSide(2, 3)) || (equalSide(0, 3) && equalSide(1, 2)));
    const labels = ['Quadrilateral'];
    labels.push(convex ? 'Convex' : 'Concave');
    if (convex && (firstPair || secondPair)) labels.push('Trapezium');
    if (kite) labels.push('Kite');
    if (pgram) labels.push('Parallelogram');
    if (rectangle) labels.push('Rectangle');
    if (rhombus) labels.push('Rhombus');
    if (rectangle && rhombus) labels.push('Square');

    const diagA = vector(a, c), diagB = vector(b, d);
    const midA = midpoint(a, c), midB = midpoint(b, d);
    const crossing = diagonalIntersection(a, b, c, d);
    return {valid: true, labels, convex, angles, sides, parallelPairs: [firstPair, secondPair],
      diagonals: {lengths: [length(diagA), length(diagB)], equal: near(length(diagA), length(diagB), scale),
        perpendicular: perpendicular(diagA, diagB), intersection: crossing, midpoints: [midA, midB],
        bisectAC: crossing !== null && near(distance(crossing, midA), 0, scale),
        bisectBD: crossing !== null && near(distance(crossing, midB), 0, scale)}};
  }

  function congruent(a, b) {
    const sides = points => points.map((p, i) => distance(p, points[(i + 1) % 3])).sort((x, y) => x - y);
    if (a.length !== 3 || b.length !== 3 || orientation(...a) === 0 || orientation(...b) === 0) return false;
    const p = sides(a), q = sides(b);
    return p.every((n, i) => near(n, q[i], Math.max(p[2], q[2])));
  }

  function construct(shape, width = 6, height = 4, slant = 2) {
    const builders = {
      square: () => [[0,0],[width,0],[width,width],[0,width]],
      rectangle: () => [[0,0],[width,0],[width,height],[0,height]],
      parallelogram: () => [[0,0],[width,0],[width+slant,height],[slant,height]],
      rhombus: () => {
        const radians = (25 + Math.min(6, Math.max(0, slant)) * 10) * Math.PI / 180;
        const x = width * Math.cos(radians), y = width * Math.sin(radians);
        return [[0,0],[width,0],[width+x,y],[x,y]];
      },
      kite: () => [[0,0],[width,height],[0,height+slant],[-width,height]],
      trapezium: () => [[0,0],[width+slant,0],[width,height],[slant,height]]
    };
    if (!builders[shape]) throw new RangeError('Unknown shape.');
    return builders[shape]();
  }

  const geometry = { distance, midpoint, vector, dot, cross, parallel, perpendicular, inspect, construct, segmentsIntersect, diagonalIntersection, congruent };
  if (typeof module !== 'undefined' && module.exports) module.exports = geometry;
  else root.VyasaQuadrilateralGeometry = geometry;
})(globalThis);
