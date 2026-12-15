window.VyasaAlgebra = Object.freeze({
  equivalent(answer, expected) {
    const match = String(answer).trim().match(/^([+-]?\d{1,12})(?:\s*°)?$/);
    return Boolean(match && BigInt(match[1]) === BigInt(expected));
  }
});
