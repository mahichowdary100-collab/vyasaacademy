((root) => {
  'use strict';
  const alphabet = /^[A-Z0-9]{1,8}$/;

  function integer(value) {
    if (typeof value === 'bigint') return value;
    if (typeof value === 'number' && !Number.isSafeInteger(value)) throw new RangeError('Enter an exact integer.');
    const text = String(value).trim().replace(/^−/, '-');
    if (!/^[+-]?\d{1,80}$/.test(text)) throw new RangeError('Enter a whole number of up to 80 digits.');
    return BigInt(text);
  }

  function abs(n) { return n < 0n ? -n : n; }

  function mod(value, divisor) {
    const n = integer(value), d = integer(divisor);
    if (d <= 0n) throw new RangeError('The divisor must be positive.');
    const r = n % d;
    return r < 0n ? r + d : r;
  }

  function divide(value, divisor) {
    const n = integer(value), d = integer(divisor), r = mod(n, d);
    return { quotient: (n - r) / d, remainder: r };
  }

  function gcd(a, b) {
    let x = abs(integer(a)), y = abs(integer(b));
    while (y) [x, y] = [y, x % y];
    return x;
  }

  function lcm(a, b) {
    const x = integer(a), y = integer(b);
    return x && y ? abs((x / gcd(x, y)) * y) : 0n;
  }

  function digits(value) { return [...String(abs(integer(value)))].map(Number); }

  function digitSum(value) { return digits(value).reduce((a, b) => a + b, 0); }

  function alternatingSum(value) {
    return digits(value).reverse().reduce((sum, d, i) => sum + (i % 2 ? -d : d), 0);
  }

  function digitChain(value) {
    const n = integer(value);
    if (n < 0n) throw new RangeError('Use a nonnegative integer for a digital root.');
    const chain = [n];
    while (chain.at(-1) >= 10n) chain.push(BigInt(digitSum(chain.at(-1))));
    return chain;
  }

  function digitalRoot(value) { return Number(digitChain(value).at(-1)); }

  function consecutive(value, count) {
    const first = integer(value);
    if (!Number.isSafeInteger(count) || count < 2 || count > 40) throw new RangeError('Use 2 to 40 consecutive integers.');
    return Array.from({length: count}, (_, i) => first + BigInt(i));
  }

  function signPatterns(value) {
    const row = consecutive(value, 4);
    return Array.from({length: 8}, (_, pattern) => {
      const signs = [2,1,0].map(i => (pattern >> i) & 1 ? '−' : '+');
      const result = signs.reduce((total, sign, i) =>
        total + (sign === '−' ? -row[i+1] : row[i+1]), row[0]);
      return { expression: signs.reduce((s, sign, i) => s + ' ' + sign + ' ' + row[i+1], String(row[0])), result };
    });
  }

  function divisibility(value) {
    const n = integer(value);
    const tail = String(abs(n));
    const single = BigInt(tail.at(-1));
    const lastTwo = BigInt(tail.slice(-2));
    const lastThree = BigInt(tail.slice(-3));
    const sum = digitSum(n), alternating = alternatingSum(n);
    const sign = n < 0n ? -1n : 1n;
    const values = {2:single,3:sum,4:lastTwo,5:single,6:abs(n),8:lastThree,9:sum,10:single,11:alternating,24:abs(n)};
    return Object.entries(values).map(([divisor, amount]) => ({
      divisor:Number(divisor),remainder:mod(BigInt(amount)*sign,divisor)
    }));
  }

  function puzzle(expression) {
    const parts = String(expression).toUpperCase().replace(/[×⋅]/g, '*').replace(/\s+/g, '').split('=');
    if (parts.length !== 2 || !alphabet.test(parts[1])) throw new RangeError('Enter a puzzle like AB+37=6A or WOW*5=MEOW.');
    const operation = parts[0].includes('*') ? '*' : '+';
    const inputs = parts[0].split(operation), result = parts[1];
    if (inputs.length < 2 || inputs.length > (operation === '*' ? 2 : 4) || inputs.some(word => !alphabet.test(word))) {
      throw new RangeError('Use two to four addends, or two factors. Use letters A–Z and fixed digits only.');
    }
    const words = [...inputs, result];
    if (words.some(word => word.length>1 && word.startsWith('0'))) throw new RangeError('A number cannot start with zero.');
    const leading = new Set(words.filter(word => word.length > 1).map(word => word[0]));
    const width = Math.max(...words.map(word=>word.length));
    const columnOrder = new Set();
    for (let column=0; column<width; column++) {
      for (const word of words) {
        const char=word.at(-column-1);
        if (char && char>='A' && char<='Z') columnOrder.add(char);
      }
    }
    const letters=[...columnOrder];
    if (letters.length>10) throw new RangeError('Distinct-letter cryptarithms can use at most ten different digits.');
    return {inputs, result, words, operation, leading, letters};
  }

  function knownSuffix(word, assigned) {
    let length = 0;
    for(let i = word.length - 1; i >= 0; i--) {
      const c = word[i];
      if (c >= 'A' && assigned[c] === undefined) break;
      length++;
    }
    return length === word.length ? Infinity : length;
  }

  function numeric(word, assigned, count = word.length) {
    return [...word.slice(-count)].reduce((value,c) => value*10n + BigInt(assigned[c] ?? c), 0n);
  }

  function calculate(values, operation) {
    return operation === '*' ? values[0] * values[1] : values.reduce((a,b) => a+b,0n);
  }

  function solve(expression) {
    const spec = puzzle(expression);
    const assigned = Object.create(null), used = new Set(), solutions = [];
    let visits=0;
    function search(index) {
      if (++visits>2500000) throw new RangeError('This search reached the limit. Try adding a fixed digit or another constraint.');
      const known = Math.min(...spec.words.map(word => knownSuffix(word,assigned)));
      if (Number.isFinite(known) && known > 0) {
        const base = 10n ** BigInt(known);
        const left = calculate(spec.inputs.map(word => numeric(word,assigned,known)),spec.operation);
        const right = numeric(spec.result,assigned,known);
        if ((left-right) % base !== 0n) return;
      }
      if (index === spec.letters.length) {
        const left = spec.inputs.map(word => numeric(word,assigned));
        const right = numeric(spec.result,assigned);
        if (calculate(left,spec.operation) === right) {
          if (solutions.length >= 2000) throw new RangeError('This puzzle has more than 2,000 assignments. Add another constraint or use fewer letters.');
          solutions.push({ digits:{...assigned}, left:left.map(String), right:String(right), operation:spec.operation });
        }
        return;
      }
      const char = spec.letters[index];
      for (let digit=0;digit<10;digit++) {
        if (used.has(digit) || (!digit && spec.leading.has(char))) continue;
        assigned[char] = digit;
        used.add(digit);
        search(index+1);
        used.delete(digit);
        delete assigned[char];
      }
    }
    search(0);
    return solutions;
  }

  function missingDigits(value, first, second = 1n) {
    const pattern=String(value).trim().toUpperCase();
    const d=integer(first), e=integer(second);
    if (!/^[0-9X]{1,24}$/.test(pattern) || !pattern.includes('X') || (pattern.length>1 && pattern.startsWith('0'))) {
      throw new RangeError('Use a numeral with at least one X in place of a digit, such as 31X5.');
    }
    if (d<1n||e<1n) throw new RangeError('Divisors must be positive.');
    return Array.from({length:10},(_,digit)=>{
      const numeral=pattern.replace(/X/g,digit);
      const valid=!(numeral.length>1 && numeral.startsWith('0'));
      return {digit,numeral,valid,first:valid?mod(numeral,d):null,second:valid?mod(numeral,e):null};
    });
  }

  const engine = {integer,mod,divide,gcd,lcm,digitSum,alternatingSum,digitChain,digitalRoot,consecutive,signPatterns,divisibility,puzzle,solve,missingDigits};
  if (typeof module !== 'undefined' && module.exports) module.exports=engine;
  else root.VyasaNumberPlay=Object.freeze(engine);
})(globalThis);
