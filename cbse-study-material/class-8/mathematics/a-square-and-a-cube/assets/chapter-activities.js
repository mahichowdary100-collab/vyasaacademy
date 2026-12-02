(() => {
  "use strict";
  const scoreKey="vyasa:class8:square-cube:activities";
  let completed=[];
  try {
    const saved=JSON.parse(localStorage.getItem(scoreKey));
    if (Array.isArray(saved)) completed=saved;
  } catch { /* Browser storage is optional. */ }
  document.querySelectorAll("[data-lab]").forEach(lab => {
    const mode=lab.querySelector("[data-mode]"), guide=lab.querySelector("[data-guide]");
    const form=lab.querySelector("[data-challenge]"), feedback=form.querySelector("[data-feedback]");
    const hint=form.querySelector("[data-hint-text]");
    const correct=window.SquareCubeActivityAnswers[lab.id];
    function showMode() {
      guide.hidden=mode.value!=="guide";
      form.hidden=mode.value!=="challenge";
      feedback.textContent=mode.value==="challenge" && completed.includes(lab.id) ? "You have completed this challenge." : "";
    }
    mode.addEventListener("change",showMode);
    form.addEventListener("submit",event => {
      event.preventDefault();
      const answered=form.elements.answer.valueAsNumber===correct;
      feedback.textContent=answered?"Correct. Challenge completed.":"Check your working or open the hint, then try again.";
      if(answered && !completed.includes(lab.id)) {
        completed.push(lab.id);
        try { localStorage.setItem(scoreKey,JSON.stringify(completed)); } catch { /* Keep current progress. */ }
      }
    });
    form.querySelector("[data-hint]").addEventListener("click", () => { hint.hidden=!hint.hidden; });
    lab.querySelector("[data-lab-reset]").addEventListener("click", () => {
      form.reset();
      hint.hidden=true;
      feedback.textContent="";
      const tool=lab.querySelector(".square-tool");
      for(const control of tool.querySelectorAll("input,select")) {
        if(control.tagName==="SELECT") control.selectedIndex=[...control.options].findIndex(option=>option.defaultSelected);
        else control.value=control.defaultValue;
        if(control.tagName==="SELECT" && control.selectedIndex<0) control.selectedIndex=0;
      }
      tool.querySelector("[data-reset]")?.click();
      tool.querySelector("[data-begin]")?.click();
      tool.querySelector("select")?.dispatchEvent(new Event("change"));
      tool.dispatchEvent(new Event("square-reset"));
      for(const status of tool.querySelectorAll("[role=status]")) {
        if(!tool.matches("[data-factor-build]")) status.textContent="";
      }
    });
    showMode();
  });
  document.querySelectorAll("[data-factor-build]").forEach(tool => {
    const number=tool.querySelector("[data-number]");
    const leaf=tool.querySelector("[data-leaf]");
    const divisor=tool.querySelector("[data-divisor]");
    const log=tool.querySelector("[data-tree]");
    const display=tool.querySelector("[data-leaves]");
    const feedback=tool.querySelector("[role=status]");
    const splitButton=tool.querySelector("[data-split]");
    const size=Number(tool.dataset.factorBuild);
    let original=0, leaves=[];
    function prime(n) {
      if(n<2) return false;
      for(let d=2; d*d<=n; d++) if(n%d===0) return false;
      return true;
    }
    function update() {
      leaf.replaceChildren();
      leaves.forEach((n,i) => { if(n>1 && !prime(n)) leaf.add(new Option(String(n),String(i))); });
      splitButton.disabled=leaf.options.length===0;
      display.textContent=leaves.length?"Current leaves: "+leaves.join(" × "):"";
      if(!leaf.options.length && leaves.length) {
        const counts=new Map();
        for(const n of leaves) if(n>1) counts.set(n,(counts.get(n)||0)+1);
        const exact=[...counts.values()].every(k=>k%size===0);
        const root=[...counts].reduce((sum,[p,k])=>sum*p**(k/size),original<0?-1:1);
        const powers=[...counts].map(([p,k])=>p+"^"+k).join(" × ") || "1";
        feedback.textContent=powers+". "+(exact?"All groups are complete. Root: "+(original===0?0:root)+".":"One or more groups are incomplete, so the root is not an integer.");
      } else if(leaves.length) {
        feedback.textContent="Choose an available leaf and enter one of its proper factors.";
      }
    }
    function begin() {
      original=number.valueAsNumber;
      log.replaceChildren();
      if(!Number.isInteger(original)||original<Number(number.min)||original>Number(number.max)) {
        leaves=[]; update();
        feedback.textContent="Enter a whole number from "+number.min+" to "+number.max+".";
        return;
      }
      leaves=[Math.abs(original)];
      update();
    }
    tool.querySelector("[data-begin]").addEventListener("click",begin);
    splitButton.addEventListener("click", () => {
      const index=Number(leaf.value), value=leaves[index], d=divisor.valueAsNumber;
      if(!Number.isInteger(d)||d<=1||d>=value||value%d!==0) {
        feedback.textContent="Use a divisor greater than 1 and smaller than "+value+" with no remainder.";
        return;
      }
      const entry=document.createElement("li");
      entry.textContent=value+" = "+d+" × "+value/d;
      log.append(entry);
      leaves.splice(index,1,d,value/d);
      update();
    });
    begin();
  });
  document.querySelectorAll("[data-estimate]").forEach(tool => {
    const [number, lower]=[...tool.querySelectorAll("input")];
    const canvas=tool.querySelector("canvas"), status=tool.querySelector("[role=status]");
    const ctx=canvas.getContext("2d");
    function draw(feedback) {
      const target=number.valueAsNumber, n=lower.valueAsNumber;
      if(!Number.isInteger(target)||target<2||target>1000||!Number.isInteger(n)||n<1||n>32) {
        if (feedback) status.textContent="Enter a whole radicand between 2 and 1000 and a lower integer from 1 to 32.";
        return;
      }
      const lo=n*n,hi=(n+1)**2;
      if(feedback) status.textContent=target===lo||target===hi
        ?"The radical is exact: "+Math.sqrt(target)+"."
        : target>lo&&target<hi ? lo+" < "+target+" < "+hi+", so "+n+" < √"+target+" < "+(n+1)+"."
        :"This pair does not bracket "+target+". Try a "+(target<lo?"smaller":"larger")+" lower integer.";
      if(!ctx) return;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h) return;
      const scale=Math.min(2,devicePixelRatio||1);
      canvas.width=w*scale; canvas.height=h*scale;
      ctx.setTransform(scale,0,0,scale,0,0);
      const min=Math.min(lo,target),max=Math.max(hi,target), y=h*.55;
      const x=value=>35+(value-min)/(max-min)*(w-70);
      ctx.strokeStyle="#24366c"; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(24,y); ctx.lineTo(w-24,y); ctx.stroke();
      ctx.font="15px sans-serif"; ctx.textAlign="center";
      for(const value of [lo,hi]) {
        ctx.beginPath(); ctx.moveTo(x(value),y-8); ctx.lineTo(x(value),y+8); ctx.stroke();
        ctx.fillStyle="#24366c"; ctx.fillText(String(value),x(value),y+28);
      }
      ctx.fillStyle="#b4601b"; ctx.beginPath(); ctx.arc(x(target),y,5,0,2*Math.PI); ctx.fill();
      ctx.fillText("Target "+target,Math.max(44,Math.min(w-44,x(target))),y-18);
    }
    tool.querySelector("button").addEventListener("click",() => draw(true));
    tool.addEventListener("square-reset",() => draw(false));
    if ("ResizeObserver" in window) new ResizeObserver(()=>draw(false)).observe(canvas);
    draw(false);
  });
})();
