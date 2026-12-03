(function () {
  "use strict";

  const engine = window.VyasaAlgebra;
  const key = "vyasa:class8:algebra:labs";
  let completed = {};
  try { completed = JSON.parse(localStorage.getItem(key)) || {}; } catch { /* This session still tracks progress. */ }
  const progress = document.querySelector("[data-lab-progress]");
  const mistakes = [
    ["3(x+2) = 3x+2", "3x+6", "Distribute 3 to both terms."],
    ["(a+b)² = a²+b²", "a^2+2ab+b^2", "Include both ab cross-products."],
    ["(x−4)² = x²−8x−16", "x^2-8x+16", "The constant is (−4)²=+16."],
    ["5x²+2x = 7x²", "5x^2+2x", "Terms with different powers do not combine."],
    ["x²x³ = x⁶", "x^5", "Add exponents when multiplying a common base."]
  ];
  const same = (entered, answer) => engine.equivalent(entered.trim(), String(answer));

  const renderVersions = new WeakMap();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function paint(canvas, rectangles, dots = false, animate = false) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const version = (renderVersions.get(canvas) || 0) + 1;
    renderVersions.set(canvas, version);
    if (!rectangles.length) return;
    const width = Math.max(1,...rectangles.map(([x,,w]) => x+w));
    const height = Math.max(1,...rectangles.map(([,y,,h]) => y+h));
    const unit = Math.min(590/width,300/height);
    const x0=(640-width*unit)/2, y0=(350-height*unit)/2;
    function draw([x,y,w,h,fill,label]) {
      ctx.fillStyle=fill;
      ctx.fillRect(x0+x*unit,y0+y*unit,w*unit,h*unit);
      ctx.strokeStyle="#24395a";
      ctx.strokeRect(x0+x*unit,y0+y*unit,w*unit,h*unit);
      ctx.fillStyle="#112b3b";
      if (dots) {
        for(let i=0;i<w;i++) for(let j=0;j<h;j++) {
          ctx.beginPath();
          ctx.arc(x0+(x+i+.5)*unit,y0+(y+j+.5)*unit,Math.min(4,unit*.16),0,Math.PI*2);
          ctx.fill();
        }
      } else if (label && w*unit>48 && h*unit>22) {
        ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.font="600 19px system-ui";
        ctx.fillText(label,x0+(x+w/2)*unit,y0+(y+h/2)*unit,w*unit-8);
      }
    }
    if (animate && !reducedMotion.matches) {
      rectangles.forEach((rect,index) => {
        if (!index) draw(rect);
        else setTimeout(() => { if (renderVersions.get(canvas) === version) draw(rect); }, index * 110);
      });
    } else rectangles.forEach(draw);
  }

  function exactGrid(panel, model, guided) {
    const host=panel.querySelector("[data-alg-grid]");
    if (!host) return;
    const table=document.createElement("table");
    const caption=table.createCaption();
    caption.textContent="Enter each row × column product";
    const row=table.insertRow();
    for(const name of ["×",...model.columns]){
      const head=document.createElement("th");
      head.scope="col"; head.textContent=name; row.append(head);
    }
    model.rows.forEach((name,i)=>{
      const tr=table.insertRow(), head=document.createElement("th");
      head.scope="row"; head.textContent=name; tr.append(head);
      model.columns.forEach((column,j)=>{
        const td=tr.insertCell(), input=document.createElement("input");
        input.setAttribute("aria-label",name+" times "+column);
        input.maxLength=120;
        if(guided && i===0 && j===0) input.placeholder=model.cells[i][j];
        input.addEventListener("change",()=>{
          try {
            const ok=same(input.value,model.cells[i][j]);
            input.setAttribute("aria-invalid",String(!ok));
            panel.querySelector("[data-trial-result]").textContent=ok?"Correct grid entry.":"Check the row, column, sign and powers.";
          } catch(e) { panel.querySelector("[data-trial-result]").textContent=e.message; }
        });
        td.append(input);
      });
    });
    host.replaceChildren(table);
  }

  const blue="#83bfdc", green="#85d2ab", amber="#f2ca75", pink="#f2a8aa";
  function compute(panel,form,tiles) {
    const f=form.elements;
    const val=name=>f[name].valueAsNumber;
    const a=f.a?val("a"):null,b=f.b?val("b"):null;
    const canvas=panel.querySelector("canvas");
    const animate = ["sum-square","difference-square","conjugates"].includes(panel.id);
    const show=(list,dots)=>paint(canvas,list,dots,animate);
    const result=(answer,work,guide)=>({answer,work,guide});
    switch(panel.id) {
      case "distribution": {
        const c=val("c");
        show([[0,0,b,a,blue],[b,0,c,a,green]],true);
        return result(a*(b+c),a+" × ("+b+" + "+c+") = "+a*b+" + "+a*c+" = "+a*(b+c),"Read both dot strips with the same number of rows.");
      }
      case "changes": {
        const m=val("m"),n=val("n");
        if(a+m<0||b+n<0) throw new Error("Choose changes that leave both physical dimensions nonnegative.");
        const change=a*n+m*b+m*n;
        show([[0,0,a,b,blue,String(a*b)],[a+1,0,a+m,b+n,green,String((a+m)*(b+n))]]);
        return result(change,"Old "+a*b+"; new "+(a+m)*(b+n)+". Change an+mb+mn = "+[a*n,m*b,m*n].join(" + ")+" = "+change+".","Compare the areas drawn at a shared scale. The signed difference may be negative.");
      }
      case "tiles": {
        const simplified=engine.format(engine.parse(tiles.join("+")||"0"));
        show(tiles.map((tile,i)=>[i%6*2,Math.floor(i/6)*2,tile.includes("x^2")?1.9:tile.includes("x")?1.6:1.15,tile.includes("x^2")?1.9:1,tile.startsWith("-")?pink:green,tile]));
        return result(simplified,"Add same-type coefficients: "+(tiles.join(", ")||"no tiles")+" → "+simplified+".","Pink tiles are negative; green tiles are positive.");
      }
      case "grid":
      case "expansion": {
        const grid=engine.grid(f.left.value,f.right.value);
        exactGrid(panel,grid,f.mode.value==="guided");
        return result(grid.result,"Products: "+grid.cells.flat().join(", ")+". Collect like terms: "+grid.result+".","Multiply each term in one factor by every term of the other.");
      }
      case "sum-square":
        show([[0,0,a,a,blue,"a²"],[a,0,b,a,green,"ab"],[0,a,a,b,green,"ab"],[a,a,b,b,amber,"b²"]]);
        return result((a+b)**2,a*a+" + "+2*a*b+" + "+b*b+" = "+(a+b)**2,"The two mixed rectangles contribute equal area.");
      case "difference-square":
        if(b>a) throw new Error("Strip width must be at most the outer side.");
        show([[0,0,a-b,a-b,blue,"Remaining"],[a-b,0,b,a-b,pink,"Strip"],[0,a-b,a-b,b,pink,"Strip"],[a-b,a-b,b,b,amber,"Overlap"]]);
        return result((a-b)**2,a*a+" − "+a*b+" − "+a*b+" + "+b*b+" = "+(a-b)**2,"The golden corner was included in both strips.");
      case "conjugates":
        if(b>a) throw new Error("The cut-out side must not exceed the outer side.");
        show(f.rearrange.checked ? [[0,0,a,a-b,blue,"a(a−b)"],[a,0,b,a-b,green,"b(a−b)"]]
          : [[0,0,a,a-b,blue,"a(a−b)"],[0,a-b,a-b,b,green,"b(a−b)"],[a-b,a-b,b,b,amber,"Removed"]]);
        return result(a*a-b*b,a*a+" − "+b*b+" = ("+a+"+"+b+")("+a+"−"+b+") = "+(a*a-b*b),"Rotate the green piece a quarter-turn and join it against the blue one.");
      case "recognise": {
        const expression=f.choice.value;
        const answers={"(a+b)^2":"Identity 1A","(a-b)^2":"Identity 1B","(a+b)(a-b)":"Identity 1C","(a+m)(b+n)":"Identity 1"};
        const simplified=engine.format(engine.parse(expression));
        return result(simplified,answers[expression]+": "+expression+" = "+simplified,"Compare the signs and terms in the two factors.");
      }
      case "multiply": {
        const m=Number(f.choice.value),sign=m===99||m===999?-1:1;
        return result(a*m,a*(m-sign)+(sign>0?" + ":" − ")+a+" = "+a*m,"Shift the digits and align place values before adding or subtracting.");
      }
      case "square-fast": {
        const delta=a-b;
        return result(a*a,b*b+" + ("+2*b*delta+") + "+delta*delta+" = "+a*a+". Alternatively "+(a+delta)+" × "+(a-delta)+" + "+delta*delta+" = "+a*a+".","Use the signed offset from the chosen base.");
      }
      case "calendar": {
        const [year,month]=f.month.value.split("-").map(Number);
        const start=new Date(Date.UTC(year,month-1,1)).getUTCDay();
        const days=new Date(Date.UTC(year,month,0)).getUTCDate();
        if (a+8>days || (start+a-1)%7===6) throw new Error("Choose a date with a valid right neighbour and two dates directly below.");
        const chosen=[a,a+1,a+7,a+8], d1=a*(a+8), d2=(a+1)*(a+7);
        show(Array.from({length:days},(_,i)=>[(start+i)%7,Math.floor((start+i)/7),1,1,chosen.includes(i+1)?green:"#e6eef4",String(i+1)]));
        return result(d2-d1,(a+1)+"×"+(a+7)+" − "+a+"×"+(a+8)+" = "+d2+" − "+d1+" = 7.","The selected dates are "+chosen.join(", ")+". Compare the products of opposite corners.");
      }
      case "tiles-border": {
        const outer=a+2*b;
        show([[0,0,outer,outer,amber,"Border"],[b,b,a,a,green,"Inner square"]]);
        return result(outer*outer-a*a,outer+"² − "+a+"² = "+(outer*outer-a*a)+". Count the border as two "+outer+"×"+b+" strips plus two "+a+"×"+b+" strips.","Count each corner once.");
      }
      case "mistakes": {
        const [claim,answer,why]=mistakes[Number(f.choice.value)];
        return result(answer,"Correction: "+answer+". "+why,claim+" — "+why);
      }
      case "proof": {
        const expressions=[f.left.value,...(f.steps?.value.trim() || "").split("\n").filter(line => line.trim()),f.right.value];
        if (expressions.length>10) throw new Error("Use up to eight intermediate proof lines.");
        const firstMismatch=expressions.findIndex((line,index)=>index>0&&!engine.equivalent(expressions[index-1],line));
        const difference=engine.format(engine.parse("("+f.left.value+")-("+f.right.value+")"));
        const note=firstMismatch<0?" All consecutive lines agree.":" The first mismatch occurs between lines "+firstMismatch+" and "+(firstMismatch+1)+".";
        return result(difference,"First form expands to "+engine.format(engine.parse(f.left.value))+"; second to "+engine.format(engine.parse(f.right.value))+". Difference: "+difference+(difference==="0"?". They represent the same polynomial.":". The forms are not identical.")+note,"Distribute each expression and subtract corresponding terms.");
      }
    }
  }

  const panels=[...document.querySelectorAll("[data-alg-lab]")];
  function report() {
    progress.textContent=panels.filter(p=>completed[p.id]).length+" of "+panels.length+" lab predictions checked correctly.";
  }

  for (const panel of panels) {
    const form=panel.querySelector("[data-alg-model]"), trial=panel.querySelector("[data-trial]");
    const modelOutput=panel.querySelector("[data-alg-model-result]"), feedback=panel.querySelector("[data-trial-result]");
    const tiles=[];
    let current=null;
    function update() {
      current=null;
      feedback.textContent="";
      try {
        current=compute(panel,form,tiles);
        modelOutput.textContent=current.guide+(form.elements.mode.value==="guided"?" "+current.work:"");
      } catch(error) { modelOutput.textContent=error.message; }
    }
    form.addEventListener("submit",e=>{e.preventDefault(); update();});
    form.addEventListener("reset",()=>{tiles.length=0; setTimeout(()=>{drawTiles(); update();},0);});
    form.elements.mode.addEventListener("change",update);
    form.elements.rearrange?.addEventListener("change",update);
    panel.querySelector("[data-reveal]").addEventListener("click",()=>{
      feedback.textContent=current?.work || "Update a valid model first.";
    });
    trial.addEventListener("submit",e=>{
      e.preventDefault();
      if(!current) return;
      try {
        const correct=same(trial.elements.answer.value,current.answer);
        const presentationOk = panel.id !== "expansion" || engine.expanded(trial.elements.answer.value);
        feedback.textContent=correct
          ? (presentationOk ? "Correct. "+current.work : "The expression is equivalent. Expand its brackets to finish the challenge.")
          : "Try again. "+current.guide;
        if(correct && presentationOk){
          completed[panel.id]=true;
          try {localStorage.setItem(key,JSON.stringify(completed));} catch { /* Optional storage. */ }
          report();
        }
      } catch(error){ feedback.textContent=error.message; }
    });
    const list=panel.querySelector("[data-tile-list]");
    function drawTiles() {
      if(!list) return;
      list.replaceChildren(...tiles.map((tile,index)=>{
        const button=document.createElement("button");
        button.type="button"; button.draggable=true; button.textContent=tile;
        button.setAttribute("aria-label","Remove tile "+tile);
        button.addEventListener("click",()=>{tiles.splice(index,1); drawTiles(); update();});
        button.addEventListener("dragstart",e=>{e.dataTransfer.setData("text/plain",String(index));});
        return button;
      }));
    }
    panel.querySelectorAll("[data-tile-add]").forEach(button=>button.addEventListener("click",()=>{
      if(tiles.length>=24) {feedback.textContent="Remove a tile before adding more.";return;}
      tiles.push(button.dataset.tileAdd);drawTiles();update();
    }));
    panel.querySelector("[data-cancel-pairs]")?.addEventListener("click",()=>{
      for (const type of ["x^2","x","1"]) {
        while(tiles.includes(type)&&tiles.includes("-"+type)){
          tiles.splice(tiles.indexOf(type),1);tiles.splice(tiles.indexOf("-"+type),1);
        }
      }
      drawTiles();update();
    });
    const trash=panel.querySelector("[data-tile-trash]");
    trash?.addEventListener("dragover",e=>e.preventDefault());
    trash?.addEventListener("drop",e=>{
      e.preventDefault();
      const index=e.dataTransfer.getData("text/plain");
      if(!/^\d+$/.test(index)||Number(index)>=tiles.length)return;
      tiles.splice(Number(index),1);drawTiles();update();
    });
    update();
  }
  report();

  document.querySelectorAll("[data-correction]").forEach(form=>form.addEventListener("submit",e=>{
    e.preventDefault();
    const outcome=form.querySelector("[role=status]");
    try { outcome.textContent=same(form.elements.answer.value,form.dataset.answer)?"Correct.":"Try again or open the worked correction."; }
    catch(error){ outcome.textContent=error.message; }
  }));

  const board=document.querySelector("[data-coin-board]");
  const rowSelect=document.querySelector("[data-coin-rows]");
  const status=document.querySelector("[data-coin-state]");
  const challenge=document.querySelector("[data-coin-challenge]");
  let coins, goal, model, source, moves, hint;
  let points;
  function reset(){
    const n=Number(rowSelect.value);
    model=engine.optimalCoinTargets(n);
    coins=new Set(model.up.map(String));
    goal=new Set(model.targets.reduce((best,candidate)=>Math.abs(candidate[0][1]-(n-1))<Math.abs(best[0][1]-(n-1))?candidate:best).map(String));
    const bound=n+Math.ceil(n/2);
    points=Array.from({length:n+4},(_,i)=>i-2).flatMap(y=>Array.from({length:2*bound+1},(_,i)=>i-bound).filter(x=>(x-y)%2===0).map(x=>[x,y]));
    board.style.setProperty("--coin-columns",2*bound+1);
    board.style.setProperty("--coin-rows",n+4);
    source=null;moves=0;hint=null;draw();
  }
  function isSolved(){
    const parsed=[...coins].map(p=>p.split(",").map(Number));
    const n=Number(rowSelect.value);
    const top=Math.min(...parsed.map(([,y])=>y));
    const upper=parsed.filter(([,y])=>y===top).map(([x])=>x);
    if(upper.length!==n)return false;
    const left=Math.min(...upper);
    return parsed.every(([x,y])=>y>=top && y<top+n && x>=left+y-top && x<=left+2*(n-1)-(y-top) && ((x-left-(y-top))%2===0));
  }
  function move(target){
    coins.delete(source);coins.add(target);source=null;hint=null;moves++;draw();
  }
  function draw(focus){
    const bound=(Number(board.style.getPropertyValue("--coin-columns"))-1)/2;
    const solved=isSolved();
    board.replaceChildren(...points.map(([x,y])=>{
      const position=[x,y].join(","), button=document.createElement("button");
      const occupied=coins.has(position), target=!challenge.checked&&goal.has(position);
      button.type="button";button.dataset.position=position;
      button.style.gridColumn=x+bound+1;button.style.gridRow=y+3;
      button.className=occupied?"coin-occupied":"coin-empty";
      if(target)button.classList.add("coin-target");
      if(hint?.includes(position))button.classList.add("coin-hint");
      button.setAttribute("aria-label","Row "+(y+3)+", position "+(x+bound+1)+(occupied?", coin":", empty")+(target?", target":""));
      button.setAttribute("aria-pressed",String(source===position));
      button.addEventListener("click",()=>{
        if(coins.has(position)){source=source===position?null:position;draw(position);}
        else if(source){move(position);board.querySelector('[data-position="'+position+'"]')?.focus();}
      });
      return button;
    }));
    status.textContent=(solved?"Inverted triangle complete. ":"")+"Moves: "+moves+". "+(challenge.checked?"": "Best possible: "+model.minimum+". ");
    if(source)status.textContent+="Choose an empty destination.";
    if(focus)board.querySelector('[data-position="'+focus+'"]')?.focus();
  }
  function nextMove(){
    const from=[...coins].find(p=>!goal.has(p)), to=[...goal].find(p=>!coins.has(p));
    return from&&to?[from,to]:null;
  }
  rowSelect.addEventListener("change",reset);
  challenge.addEventListener("change",()=>draw());
  document.querySelector("[data-coin-reset]").addEventListener("click",reset);
  document.querySelector("[data-coin-hint]").addEventListener("click",()=>{hint=nextMove();draw(); if(hint)status.textContent+=" Move the highlighted coin to the highlighted empty circle.";});
  document.querySelector("[data-coin-guide]").addEventListener("click",()=>{const next=nextMove();if(next){source=next[0];move(next[1]);}});
  reset();
})();
