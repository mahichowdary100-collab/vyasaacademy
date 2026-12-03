(() => {
  "use strict";
  const e=window.VyasaPercentage;
  const {parse,positive,show,decimal,rate,percentOf,percentage,difference,factor,change,reverse,series,transaction,money}=e;
  const model=(answer,work,hint,bars=[],grid=null)=>({answer,work,hint,bars,grid});
  function compute(slug,f) {
    const raw=k=>f[k].value;
    const x=k=>positive(raw(k),true);
    const p=k=>parse(raw(k));
    const S=show,M=money,D=decimal;
    const percent=r=>S(r)+"%";
    const bars=(...pairs)=>pairs.map(([label,r])=>[label,D(r)]);
    switch(slug){
      case "hundred":{
        const filled=p("p");
        if(filled[1]!==1n||filled[0]<0n||filled[0]>100n)throw Error("Enter 0 to 100 whole cells.");
        return model(percent(filled),S(filled)+" cells out of 100 equal "+percent(filled)+" = "+S(rate(S(filled)))+".",
          "One cell represents 1%.",[],D(filled));
      }
      case "convert":{
        const text=raw("a").trim(), part=text.endsWith("%")?rate(text):parse(text), pct=percentage(part,1);
        return model(percent(pct),"Fraction "+S(part)+", decimal approximately "+D(part).toLocaleString("en-IN",{maximumFractionDigits:8})+", percentage "+percent(pct)+".",
          "Multiply the fraction or decimal value by 100.",bars(["One whole",parse(1)],["Value",part]));
      }
      case "quantity":
      case "mental":{
        const whole=x("a"), pRate=x("p"), amount=percentOf(whole,S(pRate));
        const unit=slug==="quantity"?" "+raw("unit"):"";
        if(slug==="mental"){
          const tens=parse(Math.floor(D(pRate)/10)*10), rest=difference(pRate,tens);
          const a=percentOf(whole,S(tens)), b=percentOf(whole,S(rest));
          return model(S(amount),percent(tens)+" contributes "+S(a)+" and "+percent(rest)+" contributes "+S(b)+". Total: "+S(amount)+".","Add smaller percentages only when both use the same whole.",bars(["First part",a],["Second part",b]));
        }
        return model(S(amount),percent(pRate)+" of "+S(whole)+unit+" = "+S(amount)+unit+".","Multiply the base by the rate divided by 100.",bars(["Whole",whole],["Part",amount]));
      }
      case "compare":{
        const a=percentage(x("a"),x("b")),b=percentage(x("c"),x("d")),diff=difference(b,a);
        return model(S(diff),percent(a)+" for A; "+percent(b)+" for B. B minus A is "+S(diff)+" percentage points.",
          "Divide each part by its own whole.",bars(["A %",a],["B %",b]));
      }
      case "contents":{
        const a=x("a"),b=x("b"),c=x("c"),d=x("d");
        if(e.compare(b,a)>0||e.compare(d,c)>0)throw Error("An ingredient mass cannot exceed its packet mass.");
        const q=percentage(b,a),r=percentage(d,c), portion=x("serving");
        if(e.compare(portion,a)>0||e.compare(portion,c)>0)throw Error("A serving must fit within both packets.");
        const pa=percentOf(portion,S(q)),pb=percentOf(portion,S(r));
        return model(percent(r),"Packet A: "+S(b)+" g, or "+percent(q)+". Packet B: "+S(d)+" g, or "+percent(r)+". Per "+S(portion)+" g serving: "+S(pa)+" g in A, "+S(pb)+" g in B.",
          "Percentage compares ingredient mass to the packet’s own total.",bars(["A proportion (%)",q],["B proportion (%)",r]));
      }
      case "change":{
        const a=positive(raw("a")),apply=raw("changeMode")==="apply",b=apply?change(a,raw("rate")):x("b"),diff=difference(b,a),r=percentage(diff,a);
        return model(apply?S(b):percent(r),"Original "+S(a)+", new "+S(b)+". Change = "+S(diff)+". Divide by "+S(a)+", giving "+percent(r)+".","Use the original as the denominator.",bars(["Original",a],["New",b]));
      }
      case "profit":{
        const bought=positive(raw("bought")), sold=x("sold");
        if(bought[1]!==1n||sold[1]!==1n||e.compare(sold,bought)>0)throw Error("Enter whole quantities with items sold at most items purchased.");
        const cost=positive(raw("a")), sale=x("b"),a=e.multiply(cost,sold),b=e.multiply(sale,sold);
        const inventory=e.multiply(cost,difference(bought,sold)),extra=x("c");
        if(!sold[0])return model(S(e.negate(extra)),"No sales. Net difference ₹"+M(e.negate(extra))+"; inventory at cost ₹"+M(inventory)+".","Expenses may be incurred even before a sale.");
        const t=transaction(a,b,extra);
        return model(S(t.net),"Unsold inventory at cost ₹"+M(inventory)+". Gross difference ₹"+M(t.gross)+"; net ₹"+M(t.net)+"; gross rate on cost "+percent(t.costRate)+(t.netMargin===null?".":"; net margin on sales "+percent(t.netMargin)+"."),
          "Net profit subtracts both the cost of goods and other expenses.",bars(["Cost",a],["Selling price",b]));
      }
      case "discount":{
        const a=positive(raw("a")),pRate=x("p"),extras=raw("extra").split(",").map(v=>v.trim()).filter(Boolean).map(v=>S(e.negate(positive(v,true))));
        const b=e.changes(a,[S(e.negate(pRate)),...extras]),saving=difference(a,b);
        return model(S(b),"Total saving ₹"+M(saving)+" ("+percent(percentage(saving,a))+"); sale price ₹"+M(b)+".","Find the retained fraction of the marked price.",bars(["Marked",a],["Discounted",b]));
      }
      case "tax":{
        const a=x("a"),pRate=S(x("p")),inverse=raw("modeTax")==="remove";
        const subtotal=inverse?a:change(a,S(e.negate(x("off"))));
        const base=inverse?reverse(a,pRate):subtotal,total=inverse?a:change(base,pRate);
        const tax=difference(total,base),split=raw("split")==="split";
        const taxText=split?"two equal lines of ₹"+M(e.divide(tax,parse(2)))+" each": "GST ₹"+M(tax);
        return model(S(inverse?base:total),(inverse?"Inclusive price ₹"+M(a)+". ":"Listed price ₹"+M(a)+"; reduction ₹"+M(difference(a,subtotal))+". ")+"Taxable base ₹"+M(base)+", "+taxText+", inclusive total ₹"+M(total)+".",
          inverse?"Divide by one plus the decimal tax rate.":"Tax is added to the stated taxable base.",bars(["Base",base],["Inclusive",total]));
      }
      case "growth":
      case "decline":{
        const declining=slug==="decline", a=x("a"), signed=declining?e.negate(x("p")):x("p");
        const history=series(a,S(signed),raw("n"),declining||raw("compound")==="yes"), final=history.at(-1);
        return model(S(final),history.length<=9?"Values by period: "+history.map((r,i)=>i+": "+M(r)).join(" · ")+".":"Starts at "+M(a)+" and ends at "+M(final)+" after "+(history.length-1)+" full periods.",
          declining?"Apply the retained fraction each period.":"Confirm whether the interest base changes each period.",bars(["Starting",a],...history.slice(1,5).map((r,i)=>["Period "+(i+1),r]),["Final",final]));
      }
      case "successive":{
        const a=x("a"), rates=[raw("p"),raw("q"),...raw("extra").split(",").map(v=>v.trim()).filter(Boolean)];
        if(rates.length>20)throw Error("Use up to twenty changes.");
        const history=[a];
        rates.forEach(r=>history.push(change(history.at(-1),r)));
        const b=history[1],c=history.at(-1);
        return model(S(c),"Multipliers "+rates.map(r=>S(factor(r))).join(" × ")+". Amounts "+history.map(S).join(" → ")+".",
          "Use the updated value for the second change.",bars(["Start",a],["First",b],["Final",c]));
      }
      case "reverse":{
        const a=x("a"),b=reverse(a,raw("p")),recovery=a[0]?percentage(difference(b,a),a):null;
        return model(S(b),"Original "+S(b)+". "+(recovery===null?"A recovery percentage relative to zero is undefined.":"Returning from "+S(a)+" to that value requires a signed change of "+percent(recovery)+" on the new base."),
          "Divide the final value by the change factor.",bars(["Original",b],["After change",a]));
      }
      case "master":{
        const a=x("a"),mp=change(a,S(x("p"))),sp=change(mp,S(e.negate(x("q")))),total=change(sp,S(x("r")));
        return model(S(total),"Cost ₹"+M(a)+", marked ₹"+M(mp)+", sale ₹"+M(sp)+", tax ₹"+M(difference(total,sp))+", invoice ₹"+M(total)+".",
          "Apply each rate to its own stated base.",bars(["Cost",a],["Marked",mp],["Sale",sp],["Invoice",total]));
      }
    }
  }
  function paint(canvas,data){
    const ctx=canvas.getContext("2d");
    ctx.clearRect(0,0,640,280);
    if(data.grid!==null){
      for(let i=0;i<100;i++){
        ctx.fillStyle=i<data.grid?"#20786d":"#dbecef";
        ctx.fillRect(195+(i%10)*25,13+Math.floor(i/10)*25,22,22);
      }
      return;
    }
    const rows=data.bars;
    const max=Math.max(1,...rows.map(([,v])=>Math.abs(v))),dy=Math.min(75,241/Math.max(rows.length,1));
    ctx.font="600 18px system-ui";
    rows.forEach(([label,value],i)=>{
      const y=29+i*dy;
      ctx.fillStyle="#102c47";
      ctx.fillText(label,25,y);
      ctx.fillStyle=value<0?"#bc6570":i%2?"#75b9d1":"#54aa94";
      ctx.fillRect(25,y+6,570*Math.abs(value)/max,Math.min(30,dy*.45));
    });
  }
  const panels=[...document.querySelectorAll("[data-pct-lab]")],key="vyasa:class8:percentages:labs";
  let done={};
  try{done=JSON.parse(localStorage.getItem(key))||{};}catch{ /* Local storage is optional. */ }
  const progress=()=>{document.querySelector("[data-pct-progress]").textContent=panels.filter(p=>done[p.id]).length+" of 15 lab predictions checked correctly.";};
  for(const panel of panels){
    const form=panel.querySelector("[data-pct-model]"), trial=panel.querySelector("[data-pct-trial]");
    const out=panel.querySelector("[data-model-output]"), feedback=panel.querySelector("[data-feedback]"),canvas=panel.querySelector("canvas");
    let current;
    const cells=panel.querySelector("[data-hundred-grid]");
    const shaded=new Set();
    let lastCount=null;
    if(cells){
      cells.replaceChildren(...Array.from({length:100},(_,i)=>{
        const b=document.createElement("button");
        b.type="button";b.setAttribute("aria-label","Shade cell "+(i+1));b.setAttribute("aria-pressed","false");
        b.addEventListener("click",()=>{
          if(shaded.has(i))shaded.delete(i);else shaded.add(i);
          lastCount=shaded.size;
          form.elements.p.value=String(lastCount);
          update();
        });
        return b;
      }));
    }
    function syncConverter(){
      const input=form.elements.a.value.trim();
      const amount=input.endsWith("%")?rate(input):parse(input);
      form.elements.dec.value=String(Number(decimal(amount).toFixed(10)));
      form.elements.pct.value=show(percentage(amount,1));
    }
    function update(){
      current=null;feedback.textContent="";
      try{
        current=compute(panel.id,form.elements);
        if(cells){
          if(current.grid!==lastCount){
            shaded.clear();
            for(let i=0;i<current.grid;i++)shaded.add(i);
            lastCount=current.grid;
          }
          [...cells.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(shaded.has(i))));
        }
        if(panel.id==="convert")syncConverter();
        const goal=panel.querySelector("[data-change-goal]");
        if(goal)goal.textContent=form.elements.changeMode.value==="apply"?"New value after change":"Signed percentage change";
        paint(canvas,current);
        out.textContent=current.hint+(form.elements.mode.value!=="challenge"?" "+current.work:"");
      } catch(err){canvas.getContext("2d").clearRect(0,0,640,280);out.textContent=err.message;}
    }
    form.addEventListener("submit", ev=>{ev.preventDefault();update();});
    form.addEventListener("reset",()=>setTimeout(update,0));
    form.elements.mode.addEventListener("change",update);
    form.elements.changeMode?.addEventListener("change",update);
    form.elements.dec?.addEventListener("change",()=>{form.elements.a.value=form.elements.dec.value;update();});
    form.elements.pct?.addEventListener("change",()=>{form.elements.a.value=form.elements.pct.value.replace(/%$/,"")+"%";update();});
    form.elements.product?.addEventListener("change",()=>{
      if(form.elements.product.value)form.elements.a.value=form.elements.product.value;
      update();
    });
    trial.querySelector("[data-work]").addEventListener("click",()=>{feedback.textContent=current?.work||"Update a valid model first.";});
    trial.addEventListener("submit",ev=>{
      ev.preventDefault();
      if(!current){feedback.textContent="Update a valid model first.";return;}
      try{
        if(!e.answer(trial.elements.prediction.value,current.answer)){feedback.textContent="Try again. "+current.hint;return;}
        done[panel.id]=true;
        try{localStorage.setItem(key,JSON.stringify(done));}catch{ /* Optional storage. */ }
        feedback.textContent="Correct. "+current.work;progress();
      }catch(err){feedback.textContent=err.message;}
    });
    update();
  }
  progress();
  document.querySelectorAll("[data-pct-correction]").forEach(form=>form.addEventListener("submit",ev=>{
    ev.preventDefault();
    const status=form.querySelector("[role=status]");
    try{status.textContent=e.answer(form.elements.prediction.value,form.dataset.expected)?"Correct.":"Try the method above.";}
    catch(err){status.textContent=err.message;}
  }));

  const board=document.querySelector("[data-knight-board]"), result=document.querySelector("[data-knight-feedback]");
  const boardKey="vyasa:class8:percentages:knights";
  let places=new Set();
  try{places=new Set((JSON.parse(localStorage.getItem(boardKey))||[]).filter(n=>Number.isInteger(n)&&n>=0&&n<100).slice(0,8));}catch{ /* Optional storage. */ }
  const coordinates=i=>[i%10,Math.floor(i/10)];
  const name=i=>"ABCDEFGHIJ"[i%10]+(Math.floor(i/10)+1);
  let highlighted=null;
  function save(){try{localStorage.setItem(boardKey,JSON.stringify([...places]));}catch{ /* Optional storage. */ }}
  function draw(focus=null,showAttacks=false){
    const pairs=showAttacks?e.knightPairs([...places].map(coordinates)):[];
    const atRisk=new Set(pairs.flatMap(pair=>pair.map(([x,y])=>y*10+x)));
    board.replaceChildren(...Array.from({length:100},(_,i)=>{
      const [x,y]=coordinates(i), occupied=places.has(i),button=document.createElement("button");
      button.type="button";
      button.dataset.square=String(i);
      button.className=((x+y)%2?"square-dark":"square-light")+(atRisk.has(i)?" knight-attack":"")+(i===highlighted?" knight-hint":"");
      button.textContent=occupied?"♞":"";
      button.setAttribute("aria-pressed",String(occupied));
      button.setAttribute("aria-label",name(i)+(occupied?", knight":", empty"));
      button.addEventListener("click",()=>{
        if(places.has(i))places.delete(i);
        else if(places.size<8)places.add(i);
        else{result.textContent="Remove a knight before placing another.";return;}
        highlighted=null;save();draw(i);result.textContent=places.size+" of 8 knights placed.";
      });
      return button;
    }));
    if(focus!==null)board.children[focus].focus();
  }
  document.querySelector("[data-knight-check]").addEventListener("click",()=>{
    const attacks=e.knightPairs([...places].map(coordinates));
    draw(null,true);
    result.textContent=attacks.length?attacks.length+" attacking pair"+(attacks.length>1?"s":"")+". Move a highlighted knight.":places.size===8?"Correct. All eight knights are peaceful.":places.size+" placed and no attacking pairs yet.";
  });
  document.querySelector("[data-knight-reset]").addEventListener("click",()=>{places.clear();highlighted=null;save();draw();result.textContent="Board reset.";});
  document.querySelector("[data-knight-demo]").addEventListener("click",()=>{
    places=new Set([0,1,2,3,4,5,6,7]);highlighted=null;save();draw();
    result.textContent="Eight knights in row 1. A knight changes both its row and column, so no two attack.";
  });
  document.querySelector("[data-knight-hint]").addEventListener("click",()=>{
    const taken=[...places].map(coordinates);
    const available=Array.from({length:100},(_,i)=>i).find(i=>!places.has(i)&&!e.knightPairs([...taken,coordinates(i)]).length);
    if(places.size===8){result.textContent="Check your eight placed knights.";return;}
    if(available===undefined){result.textContent="Move one of the current knights to open a safe space.";return;}
    highlighted=available;draw(available);result.textContent="Try "+name(available)+". A knight on that square introduces no attacking pair.";
  });
  result.textContent=places.size+" of 8 knights placed.";
  draw();
})();
