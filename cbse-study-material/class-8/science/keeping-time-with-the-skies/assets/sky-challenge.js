(() => {
  "use strict";
  const root=document.querySelector("#calendar-challenge");
  if(!root)return;
  const form=root.querySelector("form"),result=root.querySelector("[data-calendar-result]");
  const engine=window.VyasaSky,trial=engine.calendar(8);
  function read(check=false){
    const extra=Number(form.elements.extra.value);
    const remaining=trial.gap-extra*engine.lunarMonth;
    result.textContent=extra+" added month"+(extra===1?"":"s")+". "+(check?(remaining>=0&&remaining<engine.lunarMonth?"Challenge complete. Residual lag "+remaining.toFixed(2)+" days.":remaining<0?"The adjusted lunar calendar runs ahead. Add fewer months.":"The residual lag still exceeds a lunar month."):"Check the proposed calendar.");
  }
  form.addEventListener("submit",event=>event.preventDefault());
  form.addEventListener("input",()=>read());
  form.querySelector("button").addEventListener("click",()=>read(true));
  read();
})();