(() => {
  const field=document.querySelector("[data-note-search]");
  const status=document.querySelector("[data-note-status]");
  const examples=[...document.querySelectorAll("details.inquiry-example")];
  if(!field||!status)return;
  field.addEventListener("input",()=>{
    const query=field.value.trim().toLowerCase();
    let count=0;
    for(const example of examples){
      example.hidden=!example.textContent.toLowerCase().includes(query);
      if(!example.hidden)count++;
    }
    status.textContent=query?count+" matching examples":"";
  });
})();
