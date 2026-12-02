(function (root) {
  'use strict';
  const romanSigns = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
  ];
  const romanValues = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

  function whole(value) {
    const input = String(value).trim();
    if (!/^\d{1,48}$/.test(input)) throw new RangeError('Enter a whole number of up to 48 digits.');
    return BigInt(input);
  }

  function radix(base) {
    const result = Number(base);
    if (!Number.isInteger(result) || result < 2 || result > 60) throw new RangeError('Choose a base from 2 to 60.');
    return BigInt(result);
  }

  function encoding(value, base, modifiedMaya = false) {
    const b = radix(base);
    let number = whole(value);
    const digits = [];
    do {
      const divisor = modifiedMaya && digits.length === 1 ? 18n : b;
      digits.push(Number(number % divisor));
      number /= divisor;
    } while (number);
    return digits.reverse();
  }

  function decoding(digits, base, modifiedMaya = false) {
    const b = radix(base);
    if (!Array.isArray(digits) || digits.length < 1 || digits.length > 160) throw new RangeError('Enter 1 to 160 groups.');
    return digits.reduce((value, digit, index) => {
      const limit = modifiedMaya && index === digits.length - 2 ? 18n : b;
      if (!Number.isInteger(digit) || digit < 0 || digit >= Number(limit)) {
        throw new RangeError('Each group must be smaller than its exchange rate of ' + limit + '.');
      }
      return value * limit + BigInt(digit);
    }, 0n);
  }

  // Additive counts belong to named landmarks. Duplicate groups and counts
  // above the exchange rate are accepted because they can be regrouped.
  function additiveValue(groups, base) {
    const b = radix(base);
    if (!Array.isArray(groups) || groups.length > 160) throw new RangeError('Enter up to 160 landmark groups.');
    return groups.reduce((total, group) => {
      if (!Number.isInteger(group.place) || group.place < 0 || group.place > 159) {
        throw new RangeError('Landmark exponents must be from 0 to 159.');
      }
      return total + whole(group.count) * b ** BigInt(group.place);
    }, 0n);
  }

  function additiveGroups(value, base) {
    const digits = encoding(value, base);
    return digits.map((count, index) => ({ place: digits.length - 1 - index, count }))
      .filter(group => group.count !== 0);
  }

  function roman(value) {
    let number = Number(whole(value));
    if (number < 1 || number > 3999) throw new RangeError('Use a Roman numeral from 1 to 3999.');
    let result = '';
    for (const [weight, sign] of romanSigns) {
      const count = Math.floor(number / weight);
      result += sign.repeat(count);
      number %= weight;
    }
    return result;
  }

  function fromRoman(value, additive = false) {
    const input = String(value).trim().toUpperCase();
    if (!/^[IVXLCDM]{1,16}$/.test(input)) throw new RangeError('Use the letters I, V, X, L, C, D and M.');
    const numbers = [...input].map(sign => romanValues[sign]);
    const total = numbers.reduce((sum, number, index) =>
      sum + (!additive && number < numbers[index + 1] ? -number : number), 0);
    if (additive ? numbers.some((number, index) => number < numbers[index + 1]) : roman(total) !== input) {
      throw new RangeError(additive ? 'Write additive signs in descending order.' : 'Use canonical Roman notation such as XLIV.');
    }
    return BigInt(total);
  }

  function expanded(digits, base, modifiedMaya = false) {
    const b = radix(base);
    return digits.map((digit, index) => {
      const places = digits.length - index - 1;
      const weight = modifiedMaya && places >= 2 ? 18n * b ** BigInt(places - 1) : b ** BigInt(places);
      return digit + ' × ' + weight;
    }).join(' + ');
  }

  const numbers = { whole, encoding, decoding, roman, fromRoman, expanded, additiveGroups, additiveValue };
  if (typeof module !== 'undefined' && module.exports) module.exports = numbers;
  else root.VyasaStoryNumbers = Object.freeze(numbers);
})(typeof globalThis !== 'undefined' ? globalThis : this);
