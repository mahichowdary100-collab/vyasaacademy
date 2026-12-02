(() => {
  "use strict";
  const folds=document.querySelector("[data-note-fold]");
  if(folds){
    const update=()=>{
      const n=Number(folds.value),model=VyasaPowerMath.folding(".01",n);
      const mm=Number(model.mm.n)/Number(model.mm.d);
      document.querySelector("[data-note-fold-out]").textContent=n+" folds · "+model.layers.toLocaleString("en-IN")+" layers · "+mm.toLocaleString("en-IN",{maximumFractionDigits:4})+" mm";
    };
    folds.addEventListener("input",update);
    update();
  }
  const stage=document.querySelector("[data-note-stage]");
  if(stage){
    const update=()=>{
      const n=Number(stage.value), row=VyasaPowerMath.growth(2,6,2,n).at(-1);
      document.querySelector("[data-note-stage-out]").textContent="Stage "+n+" · additive: "+row.linear+" · doubling: "+row.exponential;
    };
    stage.addEventListener("input",update);
    update();
  }
})();
