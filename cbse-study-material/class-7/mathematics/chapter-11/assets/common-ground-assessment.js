(() => {
  "use strict";
  const { evaluate, equal } = window.IntegerLessonMath;
  function equivalent(input, expected) {
    return equal(evaluate(input).result, evaluate(expected).result);
  }
  window.VyasaAlgebra = { equivalent };
  if (window.VyasaChapterQuestionBank) {
    window.VyasaChapterQuestionBank.compareBlank = equivalent;
  }
})();
