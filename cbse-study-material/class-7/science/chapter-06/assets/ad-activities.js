// The reused skin and cycle diagrams read this outline colour.
const plum = "#633653";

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
  // The original image zoom expects a thumbnail. Let standalone reference links navigate.
  document.querySelector("main").addEventListener("click", event => {
    const link = event.target.closest('a[href$=".png"]');
    if (link && !link.querySelector("img")) event.stopPropagation();
  }, true);
  reveal();
})();
