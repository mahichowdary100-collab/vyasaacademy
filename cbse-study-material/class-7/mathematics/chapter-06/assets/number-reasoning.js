(function (root) {
  'use strict';

  function integer(value) {
    if (typeof value === "bigint") return value;
    if (typeof value === "number" && Number.isSafeInteger(value)) return BigInt(value);
    if (typeof value === "string" && /^[+-]?\d{1,80}$/.test(value.trim())) return BigInt(value);
    throw new TypeError("Enter a whole integer.");
  }

  function parity(value) {
    return integer(value) % 2n === 0n ? "even" : "odd";
  }

  function operation(left, sign, right) {
    const a = integer(left), b = integer(right);
    switch (sign) {
      case "+": return a + b;
      case "-": return a - b;
      case "*": return a * b;
      default: throw new RangeError("Choose addition, subtraction, or multiplication.");
    }
  }

  function tallerBefore(heights) {
    const ranks = heights.map(integer);
    return ranks.map((rank, index) => ranks.slice(0, index).filter(other => other > rank).length);
  }

  function restoreLine(clues) {
    if (!Array.isArray(clues) || clues.length < 1 || clues.length > 40) throw new RangeError("Choose 1 to 40 distinct heights.");
    const available = Array.from({ length: clues.length }, (_, index) => index + 1);
    const ranks = new Array(clues.length);
    for (let index = clues.length - 1; index >= 0; index--) {
      const taller = clues[index];
      if (!Number.isInteger(taller) || taller < 0 || taller > index) throw new RangeError("Clue " + (index + 1) + " must be between 0 and " + index + ".");
      ranks[index] = available.splice(index - taller, 1)[0];
    }
    return ranks;
  }

  const sum = values => values.reduce((acc, value) => acc + integer(value), 0n);

  function gridSums(rows) {
    if (!Array.isArray(rows) || rows.length < 1 || rows.length > 12 || !Array.isArray(rows[0])) throw new RangeError("Use a rectangular grid with 1 to 12 rows.");
    const width = rows[0].length;
    if (!width || width > 12 || rows.some(row => !Array.isArray(row) || row.length !== width)) throw new RangeError("All grid rows must have the same width, from 1 to 12.");
    const matrix = rows.map(row => row.map(integer));
    const columns = Array.from({ length: width }, (_, index) => sum(matrix.map(row => row[index])));
    const diagonals = width === matrix.length ? [sum(matrix.map((r, i) => r[i])), sum(matrix.map((r, i) => r[width - 1 - i]))] : [];
    const totals = matrix.map(sum);
    return { rows: totals, columns, diagonals, distinct: new Set(matrix.flat()).size === width * rows.length,
      magic: diagonals.length === 2 && [...totals, ...columns, ...diagonals].every(value => value === totals[0]) };
  }

  function magicSquare(start = 1, step = 1, variant = 0) {
    const first = integer(start), gap = integer(step);
    if (gap === 0n) throw new RangeError("Choose a nonzero common difference for distinct entries.");
    if (!Number.isInteger(variant) || variant < 0 || variant > 7) throw new RangeError("Choose a rotation or reflection from 0 to 7.");
    let grid = [[8, 1, 6], [3, 5, 7], [4, 9, 2]];
    if (variant >= 4) grid = grid.map(row => row.slice().reverse());
    for (let i = 0; i < variant % 4; i++) grid = grid.map((row, y) => row.map((_, x) => grid[2 - x][y]));
    return grid.map(row => row.map(value => first + BigInt(value - 1) * gap));
  }

  function rhythms(beats) {
    if (!Number.isInteger(beats) || beats < 0 || beats > 500) throw new RangeError("Use a whole number of beats from 0 to 500.");
    let previous = 1n, current = 1n;
    for (let i = 1; i < beats; i++) [previous, current] = [current, current + previous];
    return current;
  }

  function compose(beats) {
    if (!Number.isInteger(beats) || beats < 0 || beats > 12) throw new RangeError("List rhythms for up to 12 beats.");
    const patterns = [];
    function fill(remaining, prefix) {
      if (!remaining) {
        patterns.push(prefix);
        return;
      }
      fill(remaining - 1, [...prefix, 1]);
      if (remaining >= 2) fill(remaining - 2, [...prefix, 2]);
    }
    fill(beats, []);
    return patterns;
  }

  function parsePuzzle(input) {
    const compact = String(input).replace(/\s/g, "").toUpperCase();
    if (!/^[A-Z0-9]{1,7}(?:\+[A-Z0-9]{1,7}){1,3}=[A-Z0-9]{1,8}$/.test(compact)) throw new SyntaxError("Enter a sum such as AB + AB = BC.");
    const [left, result] = compact.split("=");
    const terms = left.split("+");
    const symbols = [...new Set((terms.join("") + result).replace(/\d/g, ""))];
    if ([...terms, result].some(word => /^0\w/.test(word))) throw new RangeError("A multi-digit number cannot begin with zero.");
    if (symbols.length > 10) throw new RangeError("At most ten letters can have distinct digits.");
    const leading = new Set([...terms, result].filter(word => word.length > 1).map(word => word[0]));
    return { terms, result, symbols, leading };
  }

  function checkMapping(input, map) {
    const { terms, result, symbols, leading } = parsePuzzle(input);
    const digits = symbols.map(letter => Object.hasOwn(map, letter) ? map[letter] : -1);
    if (digits.some((digit, i) => !Number.isInteger(digit) || digit < 0 || digit > 9 || (digit === 0 && leading.has(symbols[i])))) return false;
    if (new Set(digits).size !== digits.length) return false;
    const value = word => BigInt(Array.from(word, letter => /\d/.test(letter) ? letter : map[letter]).join(""));
    return sum(terms.map(value)) === value(result);
  }

  function solve(input, { limit = 20, maxNodes = 500000 } = {}) {
    if (!Number.isInteger(limit) || limit < 1 || limit > 200 || !Number.isInteger(maxNodes) || maxNodes < 1 || maxNodes > 1000000) {
      throw new RangeError("Choose a bounded puzzle search.");
    }
    const puzzle = parsePuzzle(input);
    const { terms, result, leading } = puzzle;
    if (result.length < Math.max(...terms.map(word => word.length)) || result.length > Math.max(...terms.map(word => word.length)) + 1) return { solutions: [], complete: true, nodes: 0 };
    const solutions = [], assignments = Object.create(null), taken = new Set();
    const fromRight = (word, offset) => word[word.length - 1 - offset];
    let nodes = 0, stopped = false;
    function canUse(letter, digit) {
      return !taken.has(digit) && (digit !== 0 || !leading.has(letter));
    }
    function assign(letter, digit, next) {
      assignments[letter] = digit;
      taken.add(digit);
      next();
      taken.delete(digit);
      delete assignments[letter];
    }
    function search(column, row, subtotal) {
      if (stopped) return;
      if (++nodes > maxNodes) {
        stopped = true;
        return;
      }
      if (column === result.length) {
        if (subtotal === 0) {
          if (solutions.length >= limit) stopped = true;
          else solutions.push({ ...assignments });
        }
        return;
      }
      if (row === terms.length) {
        const output = fromRight(result, column);
        const digit = subtotal % 10, carry = Math.floor(subtotal / 10);
        if (/\d/.test(output)) {
          if (Number(output) === digit) search(column + 1, 0, carry);
        } else if (Object.hasOwn(assignments, output)) {
          if (assignments[output] === digit) search(column + 1, 0, carry);
        } else if (canUse(output, digit)) assign(output, digit, () => search(column + 1, 0, carry));
        return;
      }
      const next = fromRight(terms[row], column);
      if (!next) search(column, row + 1, subtotal);
      else if (/\d/.test(next)) search(column, row + 1, subtotal + Number(next));
      else if (Object.hasOwn(assignments, next)) search(column, row + 1, subtotal + assignments[next]);
      else for (let digit = 0; digit <= 9 && !stopped; digit++) {
        if (canUse(next, digit)) assign(next, digit, () => search(column, row + 1, subtotal + digit));
      }
    }
    search(0, 0, 0);
    return { solutions, complete: !stopped, nodes };
  }

  const engine = Object.freeze({ integer, parity, operation, tallerBefore, restoreLine, gridSums, magicSquare, rhythms, compose, parsePuzzle, checkMapping, solve });
  if (typeof module === "object" && module.exports) module.exports = engine;
  else root.VyasaNumberPlay = engine;
})(globalThis);
