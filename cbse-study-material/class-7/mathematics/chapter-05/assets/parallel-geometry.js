(function (root) {
  'use strict';
  const EPSILON = 1e-9;
  const RAD = Math.PI / 180;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const subtract = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const scale = (point, multiplier) => [point[0] * multiplier, point[1] * multiplier];
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const norm = vector => Math.hypot(...vector);
  function validate(point) {
    if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite)) {
      throw new TypeError('Choose a finite point in the plane.');
    }
  }
  function line(first, second) {
    validate(first);
    validate(second);
    const delta = subtract(second, first);
    const length = norm(delta);
    if (!Number.isFinite(length) || length <= EPSILON) throw new RangeError('Use two distinct points.');
    return { point: first.slice(), direction: scale(delta, 1 / length), length };
  }
  function direction(degrees) {
    if (!Number.isFinite(degrees)) throw new TypeError('Enter a finite direction.');
    return [Math.cos(degrees * RAD), Math.sin(degrees * RAD)];
  }
  const oriented = (point, degrees) => line(point, add(point, direction(degrees)));
  function relationship(a, b, tolerance = EPSILON) {
    const displacement = subtract(b.point, a.point);
    if (Math.abs(cross(a.direction, b.direction)) <= tolerance) {
      return Math.abs(cross(a.direction, displacement)) <= tolerance ? 'coincident' : 'parallel';
    }
    return Math.abs(dot(a.direction, b.direction)) <= tolerance ? 'perpendicular' : 'intersecting';
  }
  function intersection(a, b, finite = false) {
    const divisor = cross(a.direction, b.direction);
    if (Math.abs(divisor) <= EPSILON) return null;
    const delta = subtract(b.point, a.point);
    const first = cross(delta, b.direction) / divisor;
    const second = cross(delta, a.direction) / divisor;
    if (finite && (first < -EPSILON || second < -EPSILON || first > a.length + EPSILON || second > b.length + EPSILON)) return null;
    return add(a.point, scale(a.direction, first));
  }
  function angle(a, b) {
    if (norm(a) <= EPSILON || norm(b) <= EPSILON) throw new RangeError('An angle needs two valid rays.');
    return Math.atan2(Math.abs(cross(a, b)), dot(a, b)) / RAD;
  }
  function linearPair(degrees) {
    if (!Number.isFinite(degrees) || degrees <= 0 || degrees >= 180) throw new RangeError('Use an angle strictly between 0° and 180°.');
    return 180 - degrees;
  }
  function anglesAt(a, b) {
    if (!intersection(a,b)) throw new RangeError('Choose two lines that cross.');
    const first = angle(a.direction,b.direction);
    const next = linearPair(first);
    return [first,next,first,next];
  }
  function transversal(a, b, t) {
    const vertices = [intersection(a, t), intersection(b, t)];
    if (vertices.some(point => !point) || norm(subtract(...vertices)) <= EPSILON) {
      throw new RangeError('A transversal must meet both lines at distinct points.');
    }
    const alongDirection = line(...vertices).direction;
    const sectors = [];
    [a,b].forEach((base, at) => {
      for (const [along,side] of [[1,1],[1,-1],[-1,-1],[-1,1]]) {
        const arm = cross(alongDirection, base.direction) * side > 0 ? base.direction : scale(base.direction,-1);
        const ray = scale(alongDirection,along);
        const measure = angle(ray,arm);
        const labelDirection = add(ray,arm);
        sectors.push({ key: sectors.length + 1, at, along, side, interior: along === (at === 0 ? 1 : -1),
          vertex: vertices[at], rays:[ray,arm], measure, labelDirection: scale(labelDirection,1/norm(labelDirection)) });
      }
    });
    return { vertices, sectors, parallel: relationship(a,b) === 'parallel' };
  }
  function classify(a,b) {
    if (!a || !b || a.key === b.key) return 'same angle';
    if (a.at === b.at) return a.along !== b.along && a.side !== b.side ? 'vertically opposite' : 'linear pair';
    if (a.along === b.along && a.side === b.side) return 'corresponding';
    if (a.interior && b.interior) return a.side === b.side ? 'same-side interior' : 'alternate interior';
    if (!a.interior && !b.interior && a.side !== b.side) return 'alternate exterior';
    return 'other';
  }
  function inferredAngle(kind, degrees, parallel) {
    linearPair(degrees);
    if (kind === 'linear pair') return 180 - degrees;
    if (kind === 'vertically opposite') return degrees;
    if (!parallel) return null;
    if (kind === 'same-side interior') return 180 - degrees;
    return ['corresponding','alternate interior','alternate exterior'].includes(kind) ? degrees : null;
  }
  function reflect(point, crease) {
    validate(point);
    const displacement = subtract(point,crease.point);
    return add(crease.point,subtract(scale(crease.direction,2*dot(displacement,crease.direction)),displacement));
  }
  function bisectFold(point, image) {
    const axis = line(point,image);
    const midpoint = scale(add(point,image),.5);
    return line(midpoint,add(midpoint,[-axis.direction[1],axis.direction[0]]));
  }
  const api = Object.freeze({ EPSILON, line, oriented, direction, relationship, intersection, angle, linearPair, anglesAt, transversal, classify, inferredAngle, reflect, bisectFold });
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VyasaGeometry = api;
})(globalThis);
