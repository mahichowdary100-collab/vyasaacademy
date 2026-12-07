(() => {
  "use strict";
  const input=document.querySelector("#chem-note-search"), count=document.querySelector("#chem-note-count");
  const cards=[...document.querySelectorAll(".chemistry-card")];
  const printButton=document.querySelector("#chem-print-notes");
  if(!input)return;
  let expanded=[];
  window.addEventListener("beforeprint",()=>{
    expanded=[...document.querySelectorAll(".chemistry-page details:not([open])")];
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