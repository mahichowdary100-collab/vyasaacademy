(() => {
  "use strict";
  const input=document.querySelector("#sky-note-search"), count=document.querySelector("#sky-note-count");
  const cards=[...document.querySelectorAll(".sky-card")];
  const printButton=document.querySelector("#sky-print-notes");
  if(!input)return;
  let expanded=[];
  window.addEventListener("beforeprint",()=>{
    expanded=[...document.querySelectorAll(".sky-page details:not([open])")];
    expanded.forEach(detail=>detail.open=true);
  });
  window.addEventListener("afterprint",()=>{
    expanded.forEach(detail=>detail.open=false);
    expanded=[];
  });
  printButton.addEventListener("click",()=>window.print());
  input.addEventListener("input",()=>{
    const query=input.value.trim().toLowerCase();
    let matches=0;
    for(const card of cards){
      card.hidden=!card.textContent.toLowerCase().includes(query);
      if(!card.hidden)matches++;
    }
    count.textContent=query?matches+" matching sections.":"";
  });
})();
