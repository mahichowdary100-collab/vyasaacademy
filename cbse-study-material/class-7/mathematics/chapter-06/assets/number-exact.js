window.VyasaAlgebra=Object.freeze({
  equivalent(answer, expected) {
    try { return window.VyasaNumberPlay.integer(String(answer).trim()) === window.VyasaNumberPlay.integer(expected); }
    catch (_) { return false; }
  }
});
