(() => {
  "use strict";
  const filter=document.querySelector("#review-missed-only");
  const host=document.querySelector("#explanations");
  if(!filter||!host)return;
  function show(){
    host.querySelectorAll("[data-answer-correct]").forEach(card=>{
      card.hidden=filter.checked && card.dataset.answerCorrect==="true";
    });
  }
  filter.addEventListener("change",show);
  new MutationObserver(show).observe(host,{childList:true});
})();
