(function (root) {
  "use strict";

  const abs = n => n < 0n ? -n : n;
  function hcf(a, b) {
    a = abs(a); b = abs(b);
    while (b) [a, b] = [b, a % b];
    return a;
  }
  function rational(n, d = 1n) {
    if (!d) throw new Error("The denominator must be nonzero.");
    const g = hcf(n, d), sign = d < 0n ? -1n : 1n;
    return [n * sign / g, abs(d) / g];
  }
  function parse(raw) {
    if (Array.isArray(raw) && raw.length === 2 && raw.every(x => typeof x === "bigint")) return rational(...raw);
    let value = String(raw).trim().replaceAll("−", "-");
    if (value.includes(",")) {
      const grouping = /^[+-]?(?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d+)?$/;
      if (!grouping.test(value)) throw new Error("Check the thousands separators or omit them.");
      value = value.replaceAll(",", "");
    }
    if (!value || value.length > 52) throw new Error("Enter a whole number, decimal or fraction.");
    const frac = /^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.exec(value);
    if (frac) return rational(BigInt(frac[1]), BigInt(frac[2]));
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) throw new Error("Enter a whole number, decimal or fraction.");
    const bits = value.split(".");
    return rational(BigInt(bits.join("")), 10n ** BigInt(bits[1]?.length || 0));
  }
  const sum = (a, b) => rational(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
  const multiply = (a, b) => rational(a[0] * b[0], a[1] * b[1]);
  const divide = (a, b) => rational(a[0] * b[1], a[1] * b[0]);
  const negate = a => [-a[0], a[1]];
  const compare = (a, b) => {
    const diff = sum(parse(a), negate(parse(b)))[0];
    return diff === 0n ? 0 : diff > 0n ? 1 : -1;
  };
  function positive(raw, allowZero = false) {
    const value = parse(raw);
    if (value[0] < 0n || (!allowZero && !value[0])) throw new Error(allowZero ? "Use nonnegative values." : "Use positive values.");
    return value;
  }
  const show = r => r[1] === 1n ? String(r[0]) : r[0] + "/" + r[1];
  const decimal = r => Number(r[0]) / Number(r[1]);
  function ratio(a, b) {
    return divide(positive(a, true), positive(b));
  }
  const asRatio = r => r[0] + ":" + r[1];
  function equivalent(a, b) {
    function numberOrRatio(text) {
      const pieces = String(text).split(":");
      if (pieces.length === 2) return ratio(...pieces);
      return parse(text);
    }
    return compare(numberOrRatio(a), numberOrRatio(b)) === 0;
  }
  function missing(raw) {
    if (!Array.isArray(raw) || raw.length !== 4 || raw.filter(x => String(x).trim() === "").length !== 1) {
      throw new Error("Leave exactly one of the four terms blank.");
    }
    const i = raw.findIndex(x => String(x).trim() === "");
    const parsed = raw.map(x => String(x).trim() ? positive(x) : null);
    const formulas = [[1,2,3], [0,3,2], [0,3,1], [1,2,0]];
    const [p,q,den] = formulas[i].map(k => parsed[k]);
    return {index:i,value:divide(multiply(p,q),den)};
  }
  function share(total, parts, countable = false) {
    if (parts.length < 2 || parts.length > 6) throw new Error("Enter two to six positive parts.");
    const values = parts.map(p => positive(p));
    const one = divide(positive(total, true), values.reduce(sum));
    const shares = values.map(part => multiply(part,one));
    if (countable && shares.some(r => r[1] !== 1n)) throw new Error("Exact whole-item shares are impossible for this total and ratio.");
    return {one,shares};
  }
  function concentration(main, other) {
    const a = positive(main,true), b = positive(other,true);
    return divide(a,sum(a,b));
  }
  const unitGroups = {
    length:{mm:"0.001",cm:"0.01",m:"1",km:"1000",ft:"0.3048"},
    mass:{g:"0.001",kg:"1",t:"1000"},
    capacity:{mL:"1",L:"1000",cc:"1"},
    time:{s:"1",min:"60",h:"3600"},
    area:{"cm²":"0.0001","m²":"1","ft²":"0.09290304",acre:"4046.8564224",ha:"10000"}
  };
  function convert(value, from, to) {
    const amount = parse(value);
    if ((from === "°C" || from === "°F") && (to === "°C" || to === "°F")) {
      if (from === to) return amount;
      return from === "°C" ? sum(multiply(amount,parse("9/5")),parse(32)) :
        multiply(sum(amount,parse(-32)),parse("5/9"));
    }
    const group = Object.values(unitGroups).find(g => Object.hasOwn(g, from) && Object.hasOwn(g, to));
    if (!group) throw new Error("Choose units that measure the same quantity.");
    if (amount[0] < 0n) throw new Error("Use a nonnegative measure.");
    return divide(multiply(amount,parse(group[from])),parse(group[to]));
  }

  const boards = [
    ["......","..1.00",".0....","..1.1.","0...0.","..1..."],
    ["0.....","0....0","...1..",".11...",".....0",".1..1."],
    ["....0.",".....0","0.0..0","......","..11..","1....."]
  ];
  function validLine(line) {
    return !/000|111/.test(line) && (line.match(/0/g)?.length || 0) <= 3 && (line.match(/1/g)?.length || 0) <= 3;
  }
  function solveBoard(givens, limit = 2) {
    if (!Array.isArray(givens) || givens.length !== 6 || givens.some(r => !/^[.01]{6}$/.test(r))) {
      throw new Error("Use six rows of six cells.");
    }
    const rows = Array.from({length:64},(_,i)=>i.toString(2).padStart(6,"0")).filter(validLine);
    const found = [];
    const choices = givens.map(line => rows.filter(row => [...line].every((c,i) => c === "." || c === row[i])));
    function search(grid) {
      if (found.length >= limit) return;
      const cols = Array.from({length:6},(_,i)=>grid.map(row=>row[i]).join(""));
      if (!cols.every(validLine)) return;
      if (grid.length===6) {
        if (new Set(cols).size===6) found.push(grid);
        return;
      }
      choices[grid.length].filter(row=>!grid.includes(row)).forEach(row=>search([...grid,row]));
    }
    search([]);
    return found;
  }

  const api = {parse,rational,hcf,sum,multiply,divide,negate,compare,positive,show,decimal,ratio,asRatio,equivalent,missing,share,concentration,unitGroups,convert,boards,validLine,solveBoard};
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.VyasaProportion = api;
})(globalThis);
