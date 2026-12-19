(() => {
  "use strict";
  const { equivalent } = window.VyasaBeyond;
  window.VyasaAlgebra = { equivalent };
  if (window.VyasaChapterQuestionBank) window.VyasaChapterQuestionBank.compareBlank = equivalent;
})();
