(function (root) {
  'use strict';

  const tolerance = 64 * Number.EPSILON;
  const radians = degrees => degrees * Math.PI / 180;
  const degrees = angle => angle * 180 / Math.PI;
  const positive = value => Number.isFinite(value) && value > 0;
  const validPoint = p => p && Number.isFinite(p.x) && Number.isFinite(p.y);
  const vector = (a, b) => ({ x: b.x - a.x, y: b.y - a.y });
  const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
  const scale = (p, factor) => ({ x: factor * p.x, y: factor * p.y });
  const norm = p => Math.hypot(p.x, p.y);
  const unit = (p, length) => ({ x: p.x / length, y: p.y / length });
  const dot = (a, b) => a.x * b.x + a.y * b.y;
  const cross = (a, b) => a.x * b.y - a.y * b.x;
  const perpendicular = p => ({ x: -p.y, y: p.x });
  const distance = (a, b) => validPoint(a) && validPoint(b) ? norm(vector(a, b)) : NaN;
  const direction = angle => ({ x: Math.cos(radians(angle)), y: Math.sin(radians(angle)) });
  const close = (a, b) => Math.abs(a - b) <= tolerance * Math.max(Math.abs(a), Math.abs(b));
  const origin = { x: 0, y: 0 };

  function segment(a, b) {
    const length = distance(a, b);
    return positive(length) ? { a, b, length, direction: unit(vector(a, b), length) } : null;
  }

  function lines(first, second, mode = 'line') {
    if (!first || !second) return { kind: 'invalid' };
    const offset = vector(first.a, second.a);
    const determinant = cross(first.direction, second.direction);
    if (Math.abs(determinant) <= tolerance) {
      const length = norm(offset);
      return { kind: length === 0 || Math.abs(cross(unit(offset, length), first.direction)) <= tolerance ? 'coincident' : 'parallel' };
    }
    const x = cross(offset, second.direction) / determinant;
    const y = cross(offset, first.direction) / determinant;
    if (mode !== 'line' && (x < 0 || y < 0 || mode === 'segment' && (x > first.length || y > second.length))) {
      return { kind: 'outside' };
    }
    const point = add(first.a, scale(first.direction, x));
    return validPoint(point) ? { kind: 'intersection', point } : { kind: 'invalid' };
  }

  function feasibility(a, b, c) {
    if (![a, b, c].every(positive)) return 'invalid';
    const [small, middle, large] = [a, b, c].sort((x, y) => x - y);
    const gap = large - middle;
    if (close(small, gap)) return 'degenerate';
    return small > gap ? 'valid' : 'impossible';
  }

  function thirdSide(a, b) {
    if (![a, b].every(positive) || !Number.isFinite(a + b)) return null;
    return { lower: Math.abs(a - b), upper: a + b };
  }

  function circles(a, r, b, s) {
    const d = distance(a, b);
    if (![r, s].every(positive) || !Number.isFinite(d)) return { kind: 'invalid', points: [] };
    if (d === 0) return { kind: r === s ? 'coincident' : 'concentric', points: [] };
    const m = Math.max(d, r, s);
    const [D, R, S] = [d / m, r / m, s / m];
    const difference = Math.abs(R - S);
    const sum = R + S;
    const outsideContact = close(D, sum);
    const insideContact = close(D, difference);
    if (D > sum && !outsideContact) return { kind: 'separate', points: [] };
    if (D < difference && !insideContact) return { kind: 'nested', points: [] };
    const axis = unit(vector(a, b), d);
    const axial = ((R - S) / D * (R + S) + D) / 2;
    const midpoint = add(a, scale(axis, axial * m));
    if (!validPoint(midpoint)) return { kind: 'invalid', points: [] };
    if (outsideContact || insideContact) {
      return { kind: outsideContact ? 'external tangent' : 'internal tangent', points: [midpoint] };
    }
    const height = Math.sqrt(Math.max(0, sum - D) * (sum + D)) *
      Math.sqrt(Math.max(0, 1 - difference / D) * (1 + difference / D)) / 2;
    const off = scale(perpendicular(axis), height * m);
    const points = [add(midpoint, off), add(midpoint, scale(off, -1))];
    return points.every(validPoint) ? { kind: 'two intersections', points } : { kind: 'invalid', points: [] };
  }

  function sss(base, left, right, reflected = false) {
    if (feasibility(base, left, right) !== 'valid') return null;
    const b = { x: base, y: 0 };
    const result = circles(origin, left, b, right);
    return result.points.length === 2 ? [{ ...origin }, b, result.points[Number(reflected)]] : null;
  }

  function sas(base, second, angle, reflected = false) {
    if (![base, second].every(positive) || !(angle > 0 && angle < 180)) return null;
    return [{ ...origin }, { x: base, y: 0 }, scale(direction(reflected ? -angle : angle), second)];
  }

  function thirdAngle(left, right) {
    if (![left, right].every(positive) || left >= 180 || right >= 180 - left) return null;
    return (180 - left) - right;
  }

  function asa(base, left, right, reflected = false) {
    const third = thirdAngle(left, right);
    if (!positive(base) || third === null) return null;
    const length = base * (Math.sin(radians(right)) / Math.sin(radians(third)));
    if (!positive(length)) return null;
    return sas(base, length, left, reflected);
  }

  function angle(vertex, a, b) {
    const first = segment(vertex, a);
    const second = segment(vertex, b);
    if (!first || !second) return null;
    return degrees(Math.atan2(Math.abs(cross(first.direction, second.direction)), dot(first.direction, second.direction)));
  }

  function altitude(vertex, a, b) {
    const side = segment(a, b);
    if (!side || !validPoint(vertex)) return null;
    const along = dot(vector(a, vertex), side.direction);
    let t = along / side.length;
    if (Math.abs(t) <= tolerance) t = 0;
    else if (Math.abs(t - 1) <= tolerance) t = 1;
    const foot = add(a, scale(side.direction, t * side.length));
    if (!validPoint(foot)) return null;
    return { foot, t, length: distance(vertex, foot), kind: t === 0 || t === 1 ? 'endpoint' : t > 0 && t < 1 ? 'inside' : 'extension' };
  }

  function measure(points) {
    if (!Array.isArray(points) || points.length !== 3 || !points.every(validPoint)) return null;
    const [a, b, c] = points;
    const lengths = [distance(a, b), distance(b, c), distance(c, a)];
    if (feasibility(...lengths) !== 'valid') return null;
    const angles = [angle(a, b, c), angle(b, a, c), angle(c, a, b)];
    const [small, middle, large] = lengths.slice().sort((x, y) => x - y);
    const sides = close(small, large) ? 'equilateral' : close(small, middle) || close(middle, large) ? 'isosceles' : 'scalene';
    const widest = Math.max(...angles);
    const anglesType = Math.abs(widest - 90) < 1e-9 ? 'right' : widest > 90 ? 'obtuse' : 'acute';
    return { lengths, angles, sides, anglesType, altitudes: [altitude(a, b, c), altitude(b, a, c), altitude(c, a, b)] };
  }

  function validate(points, constraint) {
    const m = measure(points);
    if (!m) return false;
    const within = (actual, expected) => Math.abs(actual - expected) <= 1e-6 * Math.max(Math.abs(expected), 1e-12);
    return (!constraint.lengths || constraint.lengths.every((value, i) => value === null || within(m.lengths[i], value))) &&
      (!constraint.angles || constraint.angles.every((value, i) => value === null || within(m.angles[i], value))) &&
      (!constraint.sides || constraint.sides === m.sides) &&
      (!constraint.anglesType || constraint.anglesType === m.anglesType) &&
      (!constraint.altitudeKind || constraint.altitudeKind === m.altitudes[2].kind);
  }

  const engine = { distance, segment, lines, feasibility, thirdSide, circles, sss, sas, asa, thirdAngle, angle, altitude, measure, validate };
  if (typeof module === 'object' && module.exports) module.exports = engine;
  else root.VyasaTriangleGeometry = engine;
})(globalThis);
