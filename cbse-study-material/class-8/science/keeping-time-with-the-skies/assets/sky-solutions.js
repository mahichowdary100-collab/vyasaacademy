(() => {
  function openLinkedSolution() {
    const card=document.getElementById(window.location.hash.slice(1));
    if(card?.tagName==="DETAILS") card.open=true;
  }
  window.addEventListener("hashchange",openLinkedSolution);
  openLinkedSolution();
})();
