// Supply the colour referenced by the shared soil diagram on this page.
const green = window.ChemistryData.swatches.Green;

(() => {
  "use strict";
  const nav = document.querySelector(".ground-navigation");
  function reveal() {
    const panel = document.getElementById(location.hash.slice(1));
    if (panel?.matches(".ground-tool")) panel.open = true;
  }
  nav.addEventListener("click", event => {
    const link = event.target.closest("a[href^='#tool-']");
    if (link) document.getElementById(link.hash.slice(1)).open = true;
  });
  window.addEventListener("hashchange", reveal);
  reveal();
})();
