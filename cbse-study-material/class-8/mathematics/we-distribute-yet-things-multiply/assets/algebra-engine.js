(function (root) {
  "use strict";

  const zero = [0n, 1n];
  const one = [1n, 1n];
  const abs = n => n < 0n ? -n : n;

  function fraction(n, d = 1n) {
    if (d === 0n) throw new Error("A denominator cannot be zero.");
    let a = abs(n), b = abs(d);
    while (b) [a, b] = [b, a % b];
    const sign = d < 0n ? -1n : 1n;
    return [sign * n / a, abs(d) / a];
  }

  function rationalProduct([n, d], [p, q]) {
    return fraction(n * p, d * q);
  }

  function addTerm(result, key, [n, d]) {
    const [p, q] = result.get(key) || zero;
    const coefficient = fraction(n * q + p * d, d * q);
    if (coefficient[0]) result.set(key, coefficient);
    else result.delete(key);
    if (result.size > 160) throw new Error("Use an expression with at most 160 distinct terms.");
  }

  function constant(n) {
    return new Map(n[0] ? [["", n]] : []);
  }

  function add(left, right, sign = 1n) {
    const result = new Map(left);
    for (const [key, [n, d]] of right) addTerm(result, key, [sign * n, d]);
    return result;
  }

  function multiply(left, right) {
    const result = new Map();
    for (const [a, u] of left) {
      for (const [b, v] of right) {
        if (a.length + b.length > 18) throw new Error("Use total degree 18 or lower.");
        const key = [...a, ...b].sort().join("");
        addTerm(result, key, rationalProduct(u, v));
      }
    }
    return result;
  }

  function parse(source) {
    if (typeof source !== "string" || source.length > 220) throw new Error("Enter an expression of up to 220 characters.");
    const superscripts = {"⁰":0, "¹":1, "²":2, "³":3, "⁴":4, "⁵":5, "⁶":6, "⁷":7, "⁸":8, "⁹":9};
    const input = source.trim().replace(/[−–]/g, "-").replace(/[×·]/g, "*").replace(/÷/g,"/")
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, s => "^" + [...s].map(c => superscripts[c]).join(""))
      .replace(/\s+/g, "").toLowerCase();
    const tokens = input.match(/\d+(?:\.\d+)?|[a-z()+*/^-]/g) || [];
    if (!input || tokens.join("") !== input) throw new Error("Use numbers, single-letter variables, brackets and + − × ÷ ^.");
    let at = 0;
    const next = () => tokens[at] || "";
    const take = token => next() === token && !!(at += 1);
    const startsAtom = token => token === "(" || /^[a-z0-9]/.test(token);

    function atom() {
      if (take("(")) {
        const result = sum();
        if (!take(")")) throw new Error("Close every opening bracket.");
        return result;
      }
      const token = tokens[at++];
      if (/^\d/.test(token || "")) {
        const [whole, decimals = ""] = token.split(".");
        return constant(fraction(BigInt(whole + decimals), 10n ** BigInt(decimals.length)));
      }
      if (/^[a-z]$/.test(token || "")) return new Map([[token, one]]);
      throw new Error("A number, variable or bracketed expression is missing.");
    }

    function power() {
      const base = atom();
      if (!take("^")) return base;
      const exponent = tokens[at++];
      if (!/^\d$/.test(exponent || "")) throw new Error("Use a whole-number power from 0 to 9.");
      let result = constant(one);
      for (let i = 0; i < Number(exponent); i++) result = multiply(result, base);
      return result;
    }

    function signed() {
      if (take("+")) return signed();
      if (take("-")) return add(new Map(), signed(), -1n);
      return power();
    }

    function product() {
      let result = signed();
      for (;;) {
        if (take("*")) result = multiply(result, signed());
        else if (take("/")) {
          const divisor = signed();
          const [n,d] = divisor.get("") || zero;
          if (divisor.size !== 1 || n === 0n) throw new Error("Division is supported by nonzero numerical constants.");
          result = multiply(result, constant(fraction(d,n)));
        } else if (startsAtom(next())) result = multiply(result, power());
        else return result;
      }
    }

    function sum() {
      let result = product();
      while (next() === "+" || next() === "-") {
        const sign = tokens[at++] === "-" ? -1n : 1n;
        result = add(result, product(), sign);
      }
      return result;
    }

    const result = sum();
    if (at !== tokens.length) throw new Error("Check the bracket or operation near " + next() + ".");
    return result;
  }

  function format(poly) {
    const ordered = [...poly].sort(([a],[b]) => b.length - a.length || a.localeCompare(b));
    return ordered.map(([key,[n,d]], index) => {
      const value = abs(n);
      const vars = [...key.matchAll(/([a-z])\1*/g)].map(([group,letter]) => letter + (group.length === 1 ? "" : "^" + group.length)).join("");
      const coefficient = d === 1n ? (value === 1n && vars ? "" : String(value)) : value + "/" + d;
      return (n < 0n ? (index ? " − " : "−") : index ? " + " : "") + coefficient + vars;
    }).join("") || "0";
  }

  function equivalent(a,b) {
    return add(parse(a),parse(b),-1n).size === 0;
  }

  function expanded(source) {
    parse(source);
    return !source.includes("(") && !source.includes(")");
  }

  function evaluate(expression, values) {
    const assigned = new Map(Object.entries(values).map(([letter, value]) => {
      if (!/^[a-z]$/.test(letter)) throw new Error("Assignments use single-letter variables.");
      const result = parse(String(value));
      if (result.size && (result.size !== 1 || !result.has(""))) {
        throw new Error("Give a numerical value for " + letter + ".");
      }
      return [letter, result.get("") || zero];
    }));
    const total = new Map();
    for (const [letters, coefficient] of parse(expression)) {
      let term = coefficient;
      for (const letter of letters) {
        if (!assigned.has(letter)) throw new Error("Supply a value for " + letter + ".");
        term = rationalProduct(term, assigned.get(letter));
      }
      addTerm(total, "", term);
    }
    return format(total);
  }

  function grid(left, right) {
    const terms = poly => [...poly].map(term => new Map([term]));
    const rows = terms(parse(left)), columns = terms(parse(right));
    if (!rows.length || !columns.length || rows.length > 8 || columns.length > 8) {
      throw new Error("Enter 1 to 8 nonzero terms in each simplified factor.");
    }
    return {rows:rows.map(format), columns:columns.map(format),
      cells:rows.map(row => columns.map(column => format(multiply(row,column)))),
      result:format(parse("(" + left + ")(" + right + ")"))};
  }

  function optimalCoinTargets(n) {
    if (!Number.isInteger(n) || n < 2 || n > 10) throw new Error("Use 2 to 10 rows.");
    const up = Array.from({length:n}, (_,i) => Array.from({length:i+1},(_,j)=>[2*j-i,i])).flat();
    const down = up.map(([x,y])=>[x,n-1-y]);
    const original = new Set(up.map(String));
    const translations = new Set(up.flatMap(([a,b])=>down.map(([c,d])=>[a-c,b-d].join(","))));
    let best = -1, targets = [];
    for (const translation of translations) {
      const [dx,dy] = translation.split(",").map(Number);
      const target = down.map(([x,y])=>[x+dx,y+dy]);
      const count = target.filter(p=>original.has(String(p))).length;
      if (count > best) {
        best = count;
        targets = [];
      }
      if (count === best) targets.push(target);
    }
    return {up,targets,minimum:up.length-best};
  }

  const engine = {parse,format,equivalent,expanded,evaluate,grid,optimalCoinTargets};
  if (typeof module === "object" && module.exports) module.exports = engine;
  else root.VyasaAlgebra = engine;
})(globalThis);
