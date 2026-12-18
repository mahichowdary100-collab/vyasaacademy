(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(require("../integer-math.js"));
  else root.VyasaIntegers = factory(root.IntegerLessonMath);
})(globalThis, (math) => {
  "use strict";

  const product = (values) => values.reduce((total, value) => total * BigInt(value), 1n);
  const signed = (value) => String(value).replace("-", "−");

  function journey(start, movements) {
    let position = BigInt(start);
    let distance = 0n;
    const stops = [position];
    for (const movement of movements) {
      const value = BigInt(movement);
      position += value;
      distance += value < 0n ? -value : value;
      stops.push(position);
    }
    return { position, distance, stops, displacement: position - BigInt(start) };
  }

  function removeTokens(positive, negative, amount) {
    const removingPositive = amount >= 0;
    const needed = Math.abs(amount);
    const pairs = Math.max(0, needed - (removingPositive ? positive : negative));
    const plus = positive + pairs - (removingPositive ? needed : 0);
    const minus = negative + pairs - (removingPositive ? 0 : needed);
    return { plus, minus, pairs, value: plus - minus };
  }

  function tokenProduct(multiplier, multiplicand) {
    const count = Math.abs(multiplier * multiplicand);
    if (multiplicand === 0 || multiplier === 0) return { plus: 0, minus: 0, pairs: 0, value: 0 };
    if (multiplier < 0) return removeTokens(0, 0, multiplicand > 0 ? count : -count);
    return { plus: multiplicand > 0 ? count : 0, minus: multiplicand < 0 ? count : 0, pairs: 0, value: multiplier * multiplicand };
  }

  function grid(rows, columns) {
    if (rows.length !== columns.length || ![3, 4].includes(rows.length)) {
      throw new RangeError("Use three or four row and column factors.");
    }
    return rows.map(row => columns.map(column => BigInt(row) * BigInt(column)));
  }

  function choose(selection, row, column, size) {
    if (row < 0 || column < 0 || row >= size || column >= size ||
        !Number.isInteger(row) || !Number.isInteger(column) ||
        selection.some(([r, c]) => r === row || c === column)) return selection;
    return [...selection, [row, column]];
  }

  function gridSelections(matrix) {
    const results = [];
    function visit(picks) {
      if (picks.length === matrix.length) {
        results.push({ picks, product: product(picks.map(([r, c]) => matrix[r][c])) });
        return;
      }
      for (let column = 0; column < matrix.length; column++) {
        const next = choose(picks, picks.length, column, matrix.length);
        if (next !== picks) visit(next);
      }
    }
    visit([]);
    return results;
  }

  function modifiedPattern(start, limit = 20) {
    let value = BigInt(start);
    const terms = [];
    const seen = new Set();
    while (terms.length < limit && !seen.has(value)) {
      terms.push(value);
      seen.add(value);
      value = value % 2n === 0n ? value / 2n : -3n * value + 1n;
    }
    return { terms, repeated: seen.has(value) ? value : null };
  }

  return { ...math, signed, journey, product, removeTokens, tokenProduct, grid, choose, gridSelections, modifiedPattern };
});
