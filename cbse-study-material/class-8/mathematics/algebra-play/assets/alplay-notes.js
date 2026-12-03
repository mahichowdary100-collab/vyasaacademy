(() => {
  "use strict";
  const search=document.querySelector("#ap-note-search"), progress=document.querySelector("#ap-progress");
  const sections=[...document.querySelectorAll("section[id^=a]")].filter(e=>/^a\d{2}$/.test(e.id));
  const status=document.querySelector("[data-ap-search-count]");
  if(!search||!progress||!status||!sections.length)return;
  const normalized=sections.map(e=>(e.querySelector("h2").textContent+" "+e.textContent).toLowerCase());
  search.addEventListener("input",()=>{
    const term=search.value.trim().toLowerCase();
    let count=0;
    for(const [i,section] of sections.entries()){
      section.hidden=!!term&&!normalized[i].includes(term);
      if(!section.hidden)count++;
    }
    status.textContent=term?count+" matching topics":"";
  });
  const update=()=>{
    const end=sections.at(-1).getBoundingClientRect().bottom+scrollY-innerHeight;
    progress.value=Math.min(100,Math.max(0,Math.round(scrollY/Math.max(end,1)*100)));
  };
  window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);update();
})();
