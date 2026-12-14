/**
 * Exact school algebra for expressions in single Latin-letter variables.
 * Adjacent letters are ambiguous. Use a multiplication sign between variables.
 * Supported: integers, rational coefficients, + − × ÷, and matched brackets.
 */
(function (root) {
  'use strict';

  const limit = 256;
  const zero = [0n, 1n];
  const one = [1n, 1n];
  const absolute = value => value < 0n ? -value : value;

  function fraction(numerator, denominator = 1n) {
    if (!denominator) throw new RangeError('Division by zero.');
    let a = absolute(numerator);
    let b = absolute(denominator);
    while (b) [a, b] = [b, a % b];
    const sign = denominator < 0n ? -1n : 1n;
    return [sign * numerator / a, sign * denominator / a];
  }

  const add = ([a, b], [c, d]) => fraction(a * d + b * c, b * d);
  const multiply = ([a, b], [c, d]) => fraction(a * c, b * d);
  const negate = ([a, b]) => [-a, b];
  const displayFraction = ([a, b]) => b === 1n ? String(a) : a + '/' + b;

  function parse(source) {
    if (typeof source !== 'string' || !source.trim()) throw new SyntaxError('Enter an expression.');
    if (source.length > limit) throw new RangeError('The expression is too long.');
    const normal = source.replace(/−/g, '-').replace(/[×·⋅]/g, '*').replace(/÷/g, '/');
    const tokens = normal.match(/[0-9]+|[A-Za-z]+|\s+|./gu).filter(token => !/^\s+$/u.test(token));
    let index = 0;
    let depth = 0;

    function atom() {
      if (++depth > 36) throw new RangeError('The expression has too many nested signs or brackets.');
      const token = tokens[index++];
      let node;
      if (token === '+' || token === '-') {
        node = { type: 'sign', operator: token, value: atom() };
      } else if (token && '([{'.includes(token)) {
        const closing = { '(': ')', '[': ']', '{': '}' }[token];
        node = { type: 'group', value: sum() };
        if (tokens[index++] !== closing) throw new SyntaxError('Use matching brackets.');
      } else if (/^\d+$/.test(token ?? '')) {
        node = { type: 'integer', value: BigInt(token) };
      } else if (/^[A-Za-z]$/.test(token ?? '')) {
        node = { type: 'letter', value: token };
      } else {
        throw new SyntaxError('Use numbers, single-letter variables, and supported operations.');
      }
      depth--;
      return node;
    }

    function product() {
      let result = atom();
      while (index < tokens.length) {
        const next = tokens[index];
        const previous = tokens[index - 1];
        const implicit = /^[([{]$/.test(next)
          || (/^[A-Za-z]$/.test(next) && /^[0-9]+$|^[)\]}]$/.test(previous));
        if (next !== '*' && next !== '/' && !implicit) break;
        if (implicit && result.type === 'binary' && result.operator === '/') {
          throw new SyntaxError('Group a product after division with brackets, or write its multiplication sign.');
        }
        if (!implicit) index++;
        result = { type: 'binary', operator: implicit ? '*' : next, left: result, right: atom() };
      }
      return result;
    }

    function sum() {
      let result = product();
      while (tokens[index] === '+' || tokens[index] === '-') {
        result = { type: 'binary', operator: tokens[index++], left: result, right: product() };
      }
      return result;
    }

    const expression = sum();
    if (index !== tokens.length) throw new SyntaxError('Check the operation or use an explicit multiplication sign.');
    return expression;
  }

  function constant(value) {
    return value[0] ? new Map([['', value]]) : new Map();
  }

  function accumulate(terms, key, coefficient) {
    const combined = add(terms.get(key) ?? zero, coefficient);
    if (combined[0]) terms.set(key, combined);
    else terms.delete(key);
    if (terms.size > 80) throw new RangeError('The expression has too many distinct terms.');
  }

  function makePolynomial(node, assignments) {
    if (node.type === 'group') return makePolynomial(node.value, assignments);
    if (node.type === 'integer') return constant(fraction(node.value));
    if (node.type === 'letter') {
      if (assignments === undefined) return new Map([[node.value, one]]);
      if (!Object.hasOwn(assignments, node.value)) throw new RangeError('Give a value for ' + node.value + '.');
      return constant(readNumber(assignments[node.value]));
    }
    if (node.type === 'sign') {
      const terms = makePolynomial(node.value, assignments);
      return node.operator === '-' ? new Map(Array.from(terms, ([key, value]) => [key, negate(value)])) : terms;
    }
    const left = makePolynomial(node.left, assignments);
    const right = makePolynomial(node.right, assignments);
    if (node.operator === '+' || node.operator === '-') {
      for (const [key, value] of right) accumulate(left, key, node.operator === '+' ? value : negate(value));
      return left;
    }
    if (node.operator === '/') {
      const divisor = makePolynomial(node.right);
      if (Array.from(divisor.keys()).some(Boolean)) throw new RangeError('Divide by a numerical constant.');
      const [a, b] = divisor.get('') ?? zero;
      const reciprocal = fraction(b, a);
      return new Map(Array.from(left, ([key, value]) => [key, multiply(value, reciprocal)]));
    }
    const terms = new Map();
    for (const [leftKey, leftValue] of left) {
      for (const [rightKey, rightValue] of right) {
        const key = Array.from(leftKey + rightKey).sort().join('');
        if (key.length > 6) throw new RangeError('Use terms with at most six letter factors.');
        accumulate(terms, key, multiply(leftValue, rightValue));
      }
    }
    return terms;
  }

  function readNumber(input) {
    const value = String(input).trim().replace(/−/g, '-');
    if (!/^[-+]?\d{1,80}(?:\/[-+]?\d{1,80})?$/.test(value)) throw new SyntaxError('Enter an integer or a fraction.');
    const [a, b = '1'] = value.split('/');
    return fraction(BigInt(a), BigInt(b));
  }

  function format(terms) {
    const keys = Array.from(terms.keys()).sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
    return keys.map((key, index) => {
      const [a, b] = terms.get(key);
      const sign = a < 0n ? (index ? ' − ' : '−') : (index ? ' + ' : '');
      const factors = Array.from(key).join('×');
      if (!factors) return sign + displayFraction([absolute(a), b]);
      if (absolute(a) === b) return sign + factors;
      return sign + (b === 1n ? String(absolute(a)) : '(' + displayFraction([absolute(a), b]) + ')') + factors;
    }).join('') || '0';
  }

  const canonical = source => makePolynomial(parse(source));
  const simplify = source => format(canonical(source));
  const equivalent = (left, right) => simplify(left) === simplify(right);

  function evaluate(source, assignments = {}) {
    const result = makePolynomial(parse(source), assignments);
    return displayFraction(result.get('') ?? zero);
  }

  function pattern(shape, count) {
    if (!Number.isInteger(count) || count < 1 || count > 100) throw new RangeError('Choose 1 to 100 figures.');
    const lengths = { squares: 4, triangles: 3, letters: 2 };
    const sides = Object.hasOwn(lengths, shape) ? lengths[shape] : null;
    if (!sides) throw new RangeError('Choose squares, triangles, or separate Ls.');
    const shared = shape === 'letters' ? 0 : count - 1;
    return { total: sides * count - shared, detail: sides + ' × ' + count + ' − ' + shared,
      rule: shape === 'letters' ? '2n' : (sides - 1) + 'n + 1' };
  }

  const engine = Object.freeze({ parse, canonical, simplify, equivalent, evaluate, pattern });
  if (typeof module === 'object' && module.exports) module.exports = engine;
  else root.VyasaAlgebra = engine;
})(globalThis);
