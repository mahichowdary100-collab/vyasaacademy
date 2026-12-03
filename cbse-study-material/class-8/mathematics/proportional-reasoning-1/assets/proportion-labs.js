(() => {
  "use strict";
  const engine = window.VyasaProportion;
  const {parse,positive,rational,show,decimal,ratio,asRatio,sum,multiply,divide,negate,compare,concentration,convert} = engine;
  const progress = document.querySelector("[data-prop-progress]");
  const photo = new Image();
  photo.src = new URL("resource-thumb.webp", document.currentScript.src).href;
  const panels = [...document.querySelectorAll("[data-prop-lab]")];
  const key = "vyasa:class8:proportion:labs";
  let completed = {};
  try { completed=JSON.parse(localStorage.getItem(key)) || {}; } catch { /* Local storage is optional. */ }
  const s = r => show(r);
  const N = n => parse(n);
  const model = (value, work, hint, rectangles=[], kind="bars") => ({value,work,hint,rectangles,kind});
  function simulate(id,f) {
    const raw = k => f[k].value;
    const p = (k,z=false) => positive(raw(k),z);
    const blue="#83bedb", green="#a8dec7", gold="#eac174";
    switch (id) {
      case "image": {
        const w=p("w"), h=p("h"), x=p("x"), y=p("y");
        const u=multiply(w,x), v=multiply(h,y), same=compare(x,y)===0;
        return model(s(u),s(w)+"×"+s(x)+"="+s(u)+"; "+s(h)+"×"+s(y)+"="+s(v)+". "+(same?"The picture is uniformly scaled.":"The different factors stretch the picture."),
          "Apply the horizontal and vertical factors separately.",[[decimal(w),decimal(h),blue,"Original"],[decimal(u),decimal(v),green,"Resized"]],"image");
      }
      case "rectangles": {
        const w=p("w"),h=p("h"),turn=raw("turn")==="yes",x=p(turn?"y":"x"),y=p(turn?"x":"y");
        const goal=divide(multiply(x,h),w), same=compare(goal,y)===0;
        return model(s(goal), "A has ratio "+asRatio(divide(w,h))+"; the compared B ratio is "+asRatio(divide(x,y))+". "+(same?"They match.":"They differ.")+" Target height "+s(goal)+".",
          "Keep B’s compared width and multiply it by height A / width A.",[[decimal(w),decimal(h),blue,"A"],[decimal(x),decimal(y),green,"B"]],"rectangles");
      }
      case "ratio": {
        const a=p("a",true),b=p("b"),r=divide(a,b);
        return model(asRatio(r),s(a)+":"+s(b)+" = "+asRatio(r)+". First colour as part of whole: "+s(concentration(a,b))+".",
          "Compare the first colour with the second before comparing part to whole.",[[decimal(a),0,blue,"First"],[decimal(b),0,green,"Second"]]);
      }
      case "simplify": {
        const a=p("a"),b=p("b");
        if(a[1]!==1n||b[1]!==1n)throw new Error("Use whole-number terms for the HCF demonstration.");
        const d=engine.hcf(a[0],b[0]),r=divide(a,b);
        return model(asRatio(r),"The HCF is "+d+". Divide both terms by "+d+" to obtain "+asRatio(r)+".","Use the largest divisor common to both terms.");
      }
      case "number-line": {
        const a=p("a"),b=p("b"),k=p("k"),x=multiply(a,k),y=multiply(b,k);
        return model(s(y),"Baseline "+s(a)+":"+s(b)+". Scale "+s(k)+" gives "+s(x)+":"+s(y)+".",
          "Both lines show the same stage in each column.",[[decimal(a),decimal(x),blue,"First"],[decimal(b),decimal(y),green,"Second"]],"lines");
      }
      case "cross": {
        const ad=multiply(p("a"),p("d")),bc=multiply(p("b"),p("c")), difference=sum(ad,negate(bc));
        return model(s(difference),"AD="+s(ad)+", BC="+s(bc)+". Difference: "+s(difference)+". "+(difference[0]?"The ratios differ.":"The ratios are equal."),"Multiply diagonally, then subtract.");
      }
      case "rule": {
        const data=["a","b","c","d"].map(raw),q=engine.missing(data);
        const symbols=["a","b","c","d"], clauses=["bc/d","ad/c","ad/b","bc/a"];
        return model(s(q.value),symbols[q.index]+" = "+clauses[q.index]+" = "+s(q.value)+". The completed ratio is "+data.map((v,i)=>i===q.index?s(q.value):v).slice(0,2).join(":")+" :: "+data.map((v,i)=>i===q.index?s(q.value):v).slice(2).join(":")+".",
          "Use ad=bc, isolate the blank, and keep units aligned.");
      }
      case "lemonade": {
        const a=p("a"),b=p("b"),c=p("c",true), per=divide(b,a), result=multiply(per,c);
        return model(s(result),"One glass takes "+s(per)+" spoons. For "+s(c)+" additional glasses use "+s(result)+" spoons. Total sugar: "+s(sum(b,result))+" spoons.",
          "Scale the new batch separately.",[[decimal(a),0,blue,"Original glasses"],[decimal(c),0,gold,"Additional glasses"]]);
      }
      case "coffee": {
        const a=p("a",true),b=p("b",true), r=concentration(a,b), comp=compare(r,"3/10");
        return model(s(r),"Decoction / total = "+s(a)+" / "+s(sum(a,b))+" = "+s(r)+". This is "+(comp>0?"stronger than":comp<0?"lighter than":"the same strength as")+" the regular 30% cup.",
           "The denominator is the total liquid.",[[decimal(a),decimal(b),gold,"Your cup"],[15,35,blue,"Regular cup"]],"stack");
      }
      case "market": {
        const a=divide(p("a",true),convert(p("b"),"g","kg")),b=divide(p("c",true),convert(p("d"),"g","kg")), difference=compare(a,b);
        return model(s(difference>0?b:a),"Unit prices: A ₹"+s(a)+"/kg; B ₹"+s(b)+"/kg. "+(difference===0?"The unit prices are equal.":difference>0?"B has the lower unit price.":"A has the lower unit price."),
          "Convert grams to kilograms before dividing price by mass.",[[decimal(a),0,blue,"Pack A"],[decimal(b),0,green,"Pack B"]]);
      }
      case "sharing": {
        const r=engine.share(p("a",true),raw("parts").split(":"),raw("whole")==="yes");
        return model(s(r.shares[0]),"One part = "+s(r.one)+". The shares in order are "+r.shares.map(show).join(", ")+".",
          "Add all the ratio parts, then divide the whole by that sum.",r.shares.map((share,i)=>[decimal(share),0,[blue,green,gold][i%3],"Share "+(i+1)]));
      }
      case "convert": {
        const result=convert(raw("a"),raw("from"),raw("to"));
        return model(s(result),raw("a")+" "+raw("from")+" = "+s(result)+" "+raw("to")+".","Check the dimension and apply the appropriate factor or temperature rule.");
      }
      case "map": {
        const a=p("a",true),b=p("b"),result=convert(multiply(a,b),"cm","m");
        return model(s(result),s(a)+"×"+s(b)+" = "+s(multiply(a,b))+" cm in real life, or "+s(result)+" m.","Multiply by the scale denominator before converting the units.",[[decimal(a),0,blue,"Map cm"],[decimal(result),0,green,"Real m"]]);
      }
      case "detective": {
        const a=p("a"),b=p("b"),k=p("k"),modelName=raw("model");
        const fn = modelName==="fixed" ? x=>sum(p("f",true),multiply(x,k)) : modelName==="inverse" ? x=>divide(k,x) : x=>multiply(k,x);
        const first=fn(a), second=fn(b);
        return model(s(second),"Outputs for inputs "+s(a)+" and "+s(b)+": "+s(first)+" and "+s(second)+". "+(modelName==="direct"?"Constant output per unit.":modelName==="fixed"?"Only the variable part scales.":"For a fixed distance, speed times time is constant."),
          "Identify what stays constant before using a rule.",[[decimal(first),0,blue,"First output"],[decimal(second),0,green,"Second output"]]);
      }
      case "master": {
        const a=p("a"),b=p("b"),c=p("c",true), per=divide(b,a), result=multiply(per,c);
        return model(s(result),"The "+raw("model")+" model uses a constant unit rate of "+s(per)+". Therefore "+s(c)+"×"+s(per)+"="+s(result)+".",
          "First compute output ÷ original input. Use the new input with that rate.");
      }
    }
  }
  function draw(canvas,m) {
    if(!canvas)return;
    const ctx=canvas.getContext("2d");
    ctx.clearRect(0,0,640,270);
    const rows=m.rectangles;
    if(!rows.length)return;
    const max=Math.max(...rows.map(([a,b])=>m.kind==="stack"?a+b:a),1);
    const step=Math.min(100,218/rows.length);
    ctx.font="600 17px system-ui";ctx.fillStyle="#132a3c";
    if(m.kind==="rectangles"||m.kind==="image"){
      const maxH=Math.max(...rows.map(r=>r[1]),1);
      const scale=Math.min(235/max,162/maxH);
      rows.forEach(([a,b,fill,label],i)=>{
        const x=38+i*313;
        ctx.fillStyle=fill;
        if(m.kind==="image" && photo.complete && photo.naturalWidth)ctx.drawImage(photo,x,49,a*scale,b*scale);
        else ctx.fillRect(x,49,a*scale,b*scale);
        ctx.strokeStyle="#123963";ctx.strokeRect(x,49,a*scale,b*scale);
        ctx.fillStyle="#132a3c";ctx.fillText(label, x, 28);
      });
    } else if(m.kind==="lines") {
      rows.forEach(([a,b,fill,label],i)=>{
        const y=73+i*100;
        ctx.fillStyle="#132a3c";ctx.fillText(label,26,y-22);
        ctx.fillStyle=fill;ctx.fillRect(26,y,554,4);
        [0,a,b].forEach((v,j)=>{
          const x=[26,220,533][j];
          ctx.fillStyle="#132a3c";ctx.fillRect(x,y-6,2,16);ctx.fillText(String(Number(v.toFixed(4))),x,y+30);
        });
      });
    } else {
      rows.forEach(([a,b,fill,label],i)=>{
        const y=34+i*step;
        ctx.fillStyle="#132a3c"; ctx.fillText(label,25,y);
        ctx.fillStyle=fill; ctx.fillRect(25,y+6,555*a/max,Math.min(31,step*.55));
        if(m.kind==="stack"){ctx.fillStyle="#b3dedf"; ctx.fillRect(25+555*a/max,y+6,555*b/max,31);}
      });
    }
  }
  function report(){progress.textContent=panels.filter(p=>completed[p.id]).length+" of 15 predictions checked correctly.";}
  for(const panel of panels){
    const modelForm=panel.querySelector("[data-prop-model]"), trial=panel.querySelector("[data-prop-trial]");
    const out=panel.querySelector("[data-model-output]"), feedback=panel.querySelector("[data-feedback]");
    let current;
    const update=()=>{
      current=null;feedback.textContent="";
      try{
        current=simulate(panel.id,modelForm.elements);
        out.textContent=current.hint+(modelForm.elements.mode.value==="guided"?" "+current.work:"");
        draw(panel.querySelector("canvas"),current);
      }catch(error){out.textContent=error.message;panel.querySelector("canvas")?.getContext("2d")?.clearRect(0,0,640,270);}
    };
    modelForm.addEventListener("submit",e=>{e.preventDefault();update();});
    modelForm.addEventListener("reset",()=>setTimeout(update,0));
    modelForm.elements.mode.addEventListener("change",update);
    trial.addEventListener("submit",e=>{
      e.preventDefault();
      if(!current){feedback.textContent="Update a valid model first.";return;}
      try{
        if(!engine.equivalent(trial.elements.prediction.value,current.value)){
          feedback.textContent="Try again. "+current.hint;return;
        }
        feedback.textContent="Correct. "+current.work;
        completed[panel.id]=true;
        try{localStorage.setItem(key,JSON.stringify(completed));}catch{ /* Optional storage. */ }
        report();
      }catch(error){feedback.textContent=error.message;}
    });
    trial.querySelector("[data-work]").addEventListener("click",()=>{feedback.textContent=current?.work || "Update a valid model first.";});
    if(panel.id==="image")photo.addEventListener("load",()=>{if(current)draw(panel.querySelector("canvas"),current);});
    update();
  }
  report();
  document.querySelectorAll("[data-prop-correction]").forEach(form=>form.addEventListener("submit",e=>{
    e.preventDefault();
    const outcome=form.querySelector("[role=status]");
    try {
      outcome.textContent=engine.equivalent(form.elements.answer.value,form.dataset.expected)
        ? "Correct."
        : "Try again. Use the explanation above to check your calculation.";
    } catch(error) { outcome.textContent=error.message; }
  }));

  const selector=document.querySelector("[data-puzzle]"), board=document.querySelector("[data-puzzle-board]"), feedback=document.querySelector("[data-puzzle-feedback]");
  const puzzleKey="vyasa:class8:proportion:binairo";
  let boards={};
  try{boards=JSON.parse(localStorage.getItem(puzzleKey))||{};}catch{ /* Optional storage. */ }
  let givens, grid;
  function saved(){try{localStorage.setItem(puzzleKey,JSON.stringify(boards));}catch{ /* Optional storage. */ }}
  function change(cell,index){
    const row=Math.floor(index/6), col=index%6;
    const value=cell.dataset.value;
    const next=value==="."?"0":value==="0"?"1":".";
    grid[row]=grid[row].slice(0,col)+next+grid[row].slice(col+1);
    cell.dataset.value=next;cell.textContent=next==="."?"":next;
    cell.setAttribute("aria-label",label(index,next,false));
    boards[selector.value]=grid;saved();
  }
  const label=(i,v,given)=>"Row "+(Math.floor(i/6)+1)+", column "+(i%6+1)+", "+(v==="."?"blank":v)+(given?", given":"");
  function render(reset=false){
    givens=engine.boards[Number(selector.value)];
    grid=[...(reset?givens:boards[selector.value]||givens)];
    if(reset){delete boards[selector.value];saved();}
    board.replaceChildren(...grid.join("").split("").map((v,i)=>{
      const cell=document.createElement("button"), given=givens[Math.floor(i/6)][i%6]!==".";
      cell.type="button";cell.dataset.value=v;
      cell.textContent=v==="."?"":v;
      cell.setAttribute("aria-label",label(i,v,given));
      cell.disabled=given;
      if(!given)cell.addEventListener("click",()=>change(cell,i));
      return cell;
    }));
    feedback.textContent="Puzzle "+(Number(selector.value)+1)+" loaded.";
  }
  selector.addEventListener("change",()=>render());
  document.querySelector("[data-puzzle-reset]").addEventListener("click",()=>render(true));
  document.querySelector("[data-puzzle-check]").addEventListener("click",()=>{
    const cols=Array.from({length:6},(_,i)=>grid.map(row=>row[i]).join(""));
    if(![...grid,...cols].every(engine.validLine))feedback.textContent="Check for a triple or more than three of either symbol in a line.";
    else if(grid.some(row=>row.includes(".")))feedback.textContent=engine.solveBoard(grid,1).length?"The current entries can still be completed.":"The current entries cannot be completed. Recheck your latest choices.";
    else if(new Set(grid).size!==6||new Set(cols).size!==6)feedback.textContent="Some rows or columns are repeated.";
    else feedback.textContent="Correct. All three Binairo rules are satisfied.";
  });
  document.querySelector("[data-puzzle-hint]").addEventListener("click",()=>{
    const [solution]=engine.solveBoard(grid,1);
    if(!solution){feedback.textContent="Some entries conflict with the puzzle. Recheck the filled lines.";return;}
    const r=grid.findIndex(row=>row.includes("."));
    if(r<0){feedback.textContent="There are no blank cells.";return;}
    const c=grid[r].indexOf(".");
    feedback.textContent="Try "+solution[r][c]+" at row "+(r+1)+", column "+(c+1)+".";
    board.children[r*6+c].focus();
  });
  render();
})();
