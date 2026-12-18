(() => {
  "use strict";
  const M = window.VyasaIntegers;
  const topics = [
    ["Integer Discovery Museum","Set a reference and choose the positive direction.","Observed reading|Reference reading|Direction (+1 or −1)",[-8,-2,1],"-6"],
    ["Number Line Studio","Locate the starting point, the endpoint and their opposites.","Start|Signed change",[-6,9],"3"],
    ["Carrom Coin Integer Arena","Track signed strikes and total distance.","Start|First strike|Second strike",[0,5,-7],"-2"],
    ["Zero Pair Token Lab","Adjust a tray while keeping track of zero pairs.","Positive tokens|Negative tokens",[4,6],"-2"],
    ["Integer Addition Machine","Trace the running sum of signed changes.","Start|First change|Second change",[-7,3,8],"4"],
    ["Integer Subtraction Machine","Remove signed tokens. Supply zero pairs where necessary.","Start|Signed amount to remove",[4,-12],"16"],
    ["Integer Multiplication Factory","Use a negative multiplier to remove groups of the multiplicand.","Multiplier|Multiplicand",[-4,-3],"12"],
    ["Multiplication Pattern Research","Predict the change when a multiplier drops by one.","Fixed factor|Top multiplier",[-3,4],"3"],
    ["Sign Prediction Lab","Count negative factors and check for zero.","Comma-separated factors",["-2,-3,-4,5"],"-120"],
    ["Magic Integer Grid Studio","Choose each row and column exactly once and compare products.","Row factors|Column factors",["2,-3,5","1,-2,3"],"180"],
    ["Integer Division Research","Find an exact quotient and verify by multiplying.","Dividend|Divisor",[-96,-8],"12"],
    ["Mathematical Properties Lab","Compare both sides and find counterexamples.","a|b|c",[-2,4,-3],"-2"],
    ["Integer Expression Builder","Use brackets and the four operations to build an expression.","Expression",["24 ÷ [−2 × (−3)]"],"4"],
    ["Real-Life Integer Simulator","Apply signed changes in six everyday contexts.","Start|Change per step|Steps",[-35,5,3],"-20"]
  ];
  const key = "vyasa:class7:integer-research";
  const scenarios = ["Temperature station", "Elevator control", "Submarine navigation", "Virtual bank", "Profit and loss", "Mountain expedition"];
  const units = ["°C","floors","m","rupees","rupees","m"];
  const missionIds = [1,2,4,5,7,8,10,11,12,13];
  const read = () => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
  function save(progress) { try { localStorage.setItem(key,JSON.stringify(progress)); } catch {} }
  function el(name, text="", props={}) { return Object.assign(document.createElement(name),{textContent:text,...props}); }
  function button(text, action) {
    const node=el("button",text,{type:"button"});node.addEventListener("click",action);return node;
  }
  function label(text,input) { const out=el("label",text+" ");out.append(input);return out; }
  function select(options) { const input=el("select");options.forEach((name,i)=>input.add(new Option(name,i)));return input; }
  function values(text) {
    const parts=text.split(",").map(part=>part.trim().replace("−","-"));
    if(parts.length>10||parts.some(part=>!/^[-+]?\d+$/.test(part)||Math.abs(Number(part))>500)) {
      throw new Error("Use whole numbers from −500 to 500.");
    }
    return parts.map(Number);
  }
  function table(headers, rows) {
    const box=el("div","",{className:"square-table"});const node=el("table");
    const row=node.createTHead().insertRow();
    for(const title of headers)row.append(el("th",title,{scope:"col"}));
    const body=node.createTBody();
    for(const data of rows){const tr=body.insertRow();for(const x of data)tr.insertCell().textContent=M.signed(x);}
    box.append(node);return box;
  }
  function tokenTray(parent,positive,negative) {
    const tray=el("div","",{className:"integer-tray"});
    for(const [sign,count] of [["+",positive],["−",negative]]) {
      const row=el("p",sign+" tokens · "+count+" ");
      for(let i=0;i<Math.min(count,18);i++) {
        const token=el("span",sign,{className:sign==="+"?"integer-token positive":"integer-token negative"});
        token.setAttribute("aria-hidden","true");row.append(token);
      }
      if(count>18)row.append("…");
      tray.append(row);
    }
    parent.append(tray);
  }
  function plot(canvas,stops,vertical,carrom) {
    const points=stops.map(Number);
    const low=Math.min(0,...points)-2,high=Math.max(0,...points)+2;
    const Y=n=>300-40-220*(n-low)/(high-low);
    const X=n=>55+620*(n-low)/(high-low);
    const point=n=>vertical?[355,Y(n)]:[X(n),190];
    const ctx=canvas.getContext("2d");canvas.width=730;canvas.height=300;
    ctx.fillStyle=carrom?"#dda978":"#112c45";ctx.fillRect(0,0,730,300);
    ctx.fillStyle=carrom?"#291d16":"#f3f8ff";ctx.strokeStyle=ctx.fillStyle;
    ctx.lineWidth=3;ctx.font="19px system-ui";ctx.textAlign="center";
    const line=(a,b)=>{ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();};
    line(point(low),point(high));
    for(let i=0;i<=10;i++) {
      const v=Math.round(low+(high-low)*i/10);
      if(v!==0 && Math.abs(v)<(high-low)/16) continue;
      const [x,y]=point(v);
      line(vertical?[x-7,y]:[x,y-7],vertical?[x+7,y]:[x,y+7]);
      ctx.fillText(M.signed(v),vertical?x+40:x,vertical?y+5:y+28);
      if(high-low<10)i+=Math.floor(10/(high-low))-1;
    }
    ctx.fillText("0",vertical?395:X(0),vertical?Y(0)+5:218);
    points.slice(1).forEach((to,i)=>{
      const [x,y]=point(points[i]),[xx,yy]=point(to);
      ctx.strokeStyle=i%2?"#299d9d":"#e06b27";ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(vertical?x+45+(i%4)*24:(x+xx)/2,vertical?(y+yy)/2:y-50-(i%4)*24,xx,yy);ctx.stroke();
    });
    const [x,y]=point(points.at(-1));
    ctx.fillStyle="#ffe39c";ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.fill();
    canvas.setAttribute("aria-label","Track, positions "+points.map(M.signed).join(", "));
    return (x,y)=>Math.round(low+(high-low)*(vertical?(260-y)/220:(x-55)/620));
  }
  function mount(host,id,mission=-1) {
    const [,objective,labels,defaults,answer]=topics[id-1];
    const controls=el("div","",{className:"integer-controls"});
    const actions=el("div","",{className:"integer-controls"});
    const display=el("div");
    const status=el("p");status.setAttribute("role","status");
    const detail=el("p");
    const score=el("p");score.setAttribute("role","status");
    const guess=el("input","",{type:"text",autocomplete:"off"});
    const guessField=label("Your prediction",guess);guessField.hidden=true;
    const inputs=defaults.map((value,i)=>{
      const input=el("input","",{type:typeof value==="number"?"number":"text",value:String(value),min:"-500",max:"500",step:"1",maxLength:96});
      controls.append(label(labels.split("|")[i],input));return input;
    });
    let extra;
    const setExtra=(name,options)=>{extra=select(options);controls.append(label(name,extra));};
    if(id===1||id===14)setExtra("Scenario",scenarios);
    if(id===2)setExtra("Orientation",["Horizontal","Vertical"]);
    if(id===10)setExtra("Grid",["Factored","Perturb first cell"]);
    if(id===12)setExtra("Property",["Distribute over addition","Distribute over subtraction","Swap multiplication","Group multiplication","Swap addition","Group addition","Swap subtraction","Group subtraction","Group division","Add zero","Multiply by one","Add an opposite","Division closure"]);
    if(id===13)setExtra("Mode",["Evaluate expression","NCERT modified pattern"]);
    let moves=[],picks=[],compared=[],current=false,track,predictionReady=false;
    const canvas=el("canvas","",{className:"integer-canvas",tabIndex:0});canvas.setAttribute("role","img");
    const num=i=>values(inputs[i].value)[0];
    const checked=action=>{try { action(); } catch(error) { status.textContent=error.message; }};
    const resetState=()=>{moves=[];picks=[];compared=[];};
    const defaultsFor=()=>{
      inputs.forEach((input,i)=>input.value=defaults[i]);if(extra)extra.value=id===14?"2":"0";
      resetState();
    };
    function report(value,how) {status.textContent="Result: "+M.signed(value);detail.textContent=how;}
    function run() {
      display.replaceChildren();status.textContent="";detail.textContent="";
      checked(()=>{
        const a=id===9||id===10||id===13?0:num(0),b=inputs[1]&&id!==10?num(1):0,c=inputs[2]?num(2):0;
        if(id===1){
          if(![-1,1].includes(c))throw new Error("Use +1 or −1 for the positive direction.");
          report((a-b)*c,"Observed reading minus the reference, reoriented for the positive direction. Units: "+units[Number(extra.value)]+".");
        } else if([2,3,5].includes(id)){
          const steps=id===2?[b]:[b,c,...moves];
          const path=M.journey(a,steps);
          track=plot(canvas,path.stops,id===2&&extra.value==="1",id===3);
          display.append(canvas);
          report(path.position,"Stops "+path.stops.map(M.signed).join(" → ")+". Displacement "+M.signed(path.displacement)+". Distance "+M.signed(path.distance)+" units. The opposite of the start is "+M.signed(-a)+".");
        } else if(id===4){
          if(a<0||b<0)throw new Error("Token counts must be zero or greater.");
          tokenTray(display,a,b);report(a-b,Math.min(a,b)+" zero pairs can cancel. Every pair contributes zero.");
        } else if(id===6||id===7){
          const tray=id===6?M.removeTokens(Math.max(a,0),Math.max(-a,0),b):M.tokenProduct(a,b);
          tokenTray(display,tray.plus,tray.minus);
          report(tray.value,tray.pairs+" zero pairs were needed. "+(id===6?"Subtracting a number adds its opposite.":a<0?"Remove signed groups; the opposite tokens remain.":"Add groups carrying the multiplicand’s sign."));
        } else if(id===8){
          display.append(table(["Multiplier","Fixed factor","Product"],Array.from({length:9},(_,i)=>[b-i,a,(b-i)*a])));
          report(-a,"The product changes by the opposite of the fixed factor as the multiplier drops by one.");
        } else if(id===9){
          const factors=values(inputs[0].value),neg=factors.filter(v=>v<0).length,zero=factors.filter(v=>v===0).length;
          display.append(table(["Positive factors","Negative factors","Zero factors"],[[factors.length-neg-zero,neg,zero]]));
          report(M.product(factors),zero?"A zero makes the product zero.":neg+" negative factors give a "+(neg%2?"negative":"positive")+" sign.");
        } else if(id===10){
          const grid=M.grid(values(inputs[0].value),values(inputs[1].value));
          if(extra.value==="1")grid[0][0]+=1n;
          const box=el("div","",{className:"integer-grid"});box.style.setProperty("--columns",grid.length);
          grid.forEach((row,r)=>row.forEach((v,c)=>{
            const cell=button(M.signed(v),()=>{
              if(current){predictionReady=true;}
              picks=M.choose(picks,r,c,grid.length);run();display.querySelector("button:not(:disabled)")?.focus();
            });
            cell.setAttribute("aria-label","Row "+(r+1)+", column "+(c+1)+", value "+M.signed(v));
            cell.setAttribute("aria-pressed",String(picks.some(([y,x])=>y===r&&x===c)));
            cell.disabled=M.choose(picks,r,c,grid.length)===picks;
            box.append(cell);
          }));
          display.append(box);
          const total=M.product(picks.map(([r,c])=>grid[r][c]));
          if(picks.length===grid.length&&!compared.includes(M.signed(total)))compared.push(M.signed(total));
          if(current){status.textContent=picks.length+" of "+grid.length+" chosen. Predict the complete product.";}
          else {
            const possible=[...new Set(M.gridSelections(grid).map(row=>M.signed(row.product)))];
            report(picks.length?total:"Choose a cell",picks.length+" of "+grid.length+" chosen. Products tried: "+(compared.join(", ")||"none")+". All possible products: "+possible.join(", ")+". Every full factored selection uses all the row and column factors.");
          }
        } else if(id===11){
          const result=M.evaluate(a+"/"+b);
          report(result.answer,"Multiply "+M.signed(b)+" by "+result.answer+" to recover "+M.signed(a)+". "+(result.result.d===1n?"The quotient is an integer.":"This quotient is outside the integers."));
        } else if(id===12){
          const eq=[
            [a+"*("+b+"+"+c+")",a+"*"+b+"+"+a+"*"+c],[a+"*("+b+"-"+c+")",a+"*"+b+"-"+a+"*"+c],
            [a+"*"+b,b+"*"+a],["("+a+"*"+b+")*"+c,a+"*("+b+"*"+c+")"],[a+"+"+b,b+"+"+a],
            ["("+a+"+"+b+")+"+c,a+"+("+b+"+"+c+")"],[a+"-"+b,b+"-"+a],["("+a+"-"+b+")-"+c,a+"-("+b+"-"+c+")"],
            ["("+a+"/"+b+")/"+c,a+"/("+b+"/"+c+")"],[a+"+0",String(a)],[a+"*1",String(a)],[a+"+"+(-a),"0"],[a+"/"+b,null]
          ][Number(extra.value)];
          const left=M.evaluate(eq[0]),right=eq[1]===null?null:M.evaluate(eq[1]);
          display.append(table(["Expression","Exact value"],[[eq[0],left.answer],...(right?[[eq[1],right.answer]]:[])]));
          report(left.answer,right?(M.equal(left.result,right.result)?"Equal here. A single example cannot prove a general property.":"Different results give a counterexample."):
            (left.result.d===1n?"The quotient is an integer for these values.":"This quotient gives a counterexample to integer closure."));
        } else if(id===13){
          if(extra.value==="1"){
            const value=M.evaluate(inputs[0].value).result;
            if(value.d!==1n)throw new Error("Start the pattern with an integer.");
            const run=M.modifiedPattern(value.n,32);
            report(run.repeated===null?"No repeat in the first 32 terms":run.repeated,run.terms.map(M.signed).join(" → "));return;
          }
          const result=M.evaluate(inputs[0].value),steps=el("ol");
          for(const step of result.steps)steps.append(el("li",step));
          display.append(steps);report(result.answer,"Evaluate groups first, then run each precedence level from left to right.");
        } else {
          if(c<0)throw new Error("Use zero or more steps.");
          const unit=units[Number(extra.value)],finish=a+b*c;
          display.append(table(["Start","Signed movement","New reading"],[[a,b*c,finish]]));
          report(finish,M.signed(a)+" + "+M.signed(b)+" × "+c+" = "+M.signed(finish)+" "+unit+".");
        }
      });
    }
    function tryChallenge(){
      current=true;predictionReady=false;defaultsFor();guess.value="";guessField.hidden=false;
      display.replaceChildren();status.textContent="";detail.textContent="";
      score.textContent="Use the displayed settings. Predict the result before running the experiment.";
      if(id===10)run();guess.focus();
    }
    function calculate(){
      if(!current){run();return;}
      checked(()=>{
        if(id===10&&(!predictionReady||picks.length!==3))throw new Error("Complete a valid grid selection first.");
        if(!M.equal(M.evaluate(guess.value).result,M.evaluate(answer).result)){
          score.textContent="Try again. Review the signs and the operation.";return;
        }
        const state=read();state[mission<0?"lab"+id:"mission"+mission]=true;save(state);
        current=false;guessField.hidden=true;score.textContent="Correct. Challenge completed.";run();
        host.dispatchEvent(new CustomEvent("integer-lab-complete",{bubbles:true}));
      });
    }
    function changed(){resetState();if(current){current=false;guessField.hidden=true;score.textContent="Settings changed. Start the challenge again to record completion.";}run();}
    for(const input of [...inputs,...extra?[extra]:[]])input.addEventListener("input",changed);
    if(id===2){
      const point=event=>{if(!track||current)return;const r=canvas.getBoundingClientRect();inputs[0].value=Math.max(-500,Math.min(500,track((event.clientX-r.left)*730/r.width,(event.clientY-r.top)*300/r.height)));run();};
      canvas.addEventListener("pointerdown",event=>{canvas.setPointerCapture(event.pointerId);point(event);});
      canvas.addEventListener("pointermove",event=>{if(canvas.hasPointerCapture(event.pointerId))point(event);});
      canvas.addEventListener("keydown",event=>{
        const step={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[event.key];
        if(step&&!current){event.preventDefault();inputs[0].value=Math.max(-500,Math.min(500,num(0)+step));run();}
      });
    }
    if(id===3)actions.append(button("Add an extra strike",()=>checked(()=>{if(!current&&moves.length<8){moves.push(num(2));run();}})),
      button("Reverse last strike",()=>checked(()=>{if(!current){if(moves.length)moves[moves.length-1]*=-1;else inputs[2].value=-num(2);run();}})),
      button("Undo extra strike",()=>{if(!current){moves.pop();run();}}));
    if(id===4){
      const edit=(x,y)=>checked(()=>{
        if(current)return;const a=num(0)+x,b=num(1)+y;
        if(Math.min(a,b)<0||Math.max(a,b)>500)return;
        inputs[0].value=a;inputs[1].value=b;run();
      });
      for(const [caption,x,y] of [["Add +",1,0],["Add −",0,1],["Remove +",-1,0],["Remove −",0,-1],["Add zero pair",1,1],["Cancel zero pair",-1,-1]])actions.append(button(caption,()=>edit(x,y)));
    }
    if(id===9)actions.append(button("Add negative factor",()=>{if(!current&&inputs[0].value.split(",").length<10){inputs[0].value+=",-1";run();}}),
      button("Remove last factor",()=>{if(!current&&inputs[0].value.includes(",")){inputs[0].value=inputs[0].value.slice(0,inputs[0].value.lastIndexOf(","));run();}}));
    if(id===10)actions.append(button("Use 4 × 4",()=>{inputs[0].value="2,-7,3,5";inputs[1].value="4,-2,6,-3";changed();}),
      button("Undo selection",()=>{picks.pop();run();}),button("Try another selection",()=>{picks=[];run();}));
    if(id===13)for(const symbol of ["0","1","2","3","4","5","6","7","8","9","+","−","×","÷","(",")","[","]"])actions.append(button(symbol,()=>{
      if(current)return;const field=inputs[0];field.setRangeText(symbol,field.selectionStart,field.selectionEnd,"end");field.focus();
    }));
    guess.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();calculate();}});
    actions.append(button("Run or check",calculate),button("Challenge",tryChallenge),button("Reset",()=>{defaultsFor();current=false;guessField.hidden=true;score.textContent="";run();}));
    host.replaceChildren(el("p",objective),controls,actions,guessField,score,status,display,detail);
    defaultsFor();if(mission>=0)tryChallenge();else run();
  }
  function master(host){
    const input=select(missionIds.map(i=>topics[i-1][0]));
    const work=el("div"),status=el("p");status.setAttribute("role","status");
    const certificate=el("section","",{className:"integer-certificate"});
    certificate.append(el("h2","Vyasa Academy · Integer Research Certificate"),el("p","Completed all ten research missions."));
    const print=button("Print completion certificate",()=>{document.body.classList.add("integer-certificate-print");window.print();});
    window.addEventListener("afterprint",()=>document.body.classList.remove("integer-certificate-print"));
    const open=()=>mount(work,missionIds[Number(input.value)],Number(input.value));
    const update=()=>{
      const result=read(),count=missionIds.filter((_,i)=>result["mission"+i]).length;
      status.textContent=count+" of 10 missions completed.";certificate.hidden=print.hidden=count!==10;
      [...input.options].forEach((option,i)=>option.textContent=topics[missionIds[i]-1][0]+(result["mission"+i]?" ✓":""));
    };
    input.addEventListener("change",open);host.addEventListener("integer-lab-complete",update);
    host.replaceChildren(label("Research mission",input),button("Open mission",open),status,print,certificate,work);update();
  }
  for(const host of document.querySelectorAll("[data-integer-lab]")){
    const id=Number(host.dataset.integerLab),details=host.closest("details");
    const init=()=>{if(host.dataset.active)return;host.dataset.active="true";if(id===15)master(host);else mount(host,id);};
    if(!details||details.open)init();else details.addEventListener("toggle",()=>{if(details.open)init();});
  }
  function openHash(hash){const panel=document.getElementById(hash.slice(1));if(panel?.tagName==="DETAILS")panel.open=true;}
  for(const link of document.querySelectorAll('a[href^="#lab-"]'))link.addEventListener("click",()=>openHash(link.hash));
  openHash(location.hash);
})();
