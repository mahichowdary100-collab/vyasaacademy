(() => {
  "use strict";
  const M=window.VyasaBeyond;
  const title=[
    "Place Value and Number Line","Powers of Ten Machine","Metric Unit Converter",
    "Decimal Area Studio","Decimal Multiplication Workshop","Product Size Investigator",
    "Scaling a Decimal Divisor","Long Division Step Lab","Repeating Remainder Observatory",
    "Cyclic Number Workshop","Rates and Shopping Lab","Terminating or Repeating?",
    "Leap Year and Calendar Lab","Digit Product Builder","Master Decimal Research Centre","Hidato Number Paths"
  ];
  const configurations=[
    [["Decimal","Interval start","Interval end"],["3.16","3.1","3.2"],"3.16","Find the exact value of the displayed marker."],
    [["Decimal","Shift right (negative shifts left)"],["0.306","3"],"306","Predict the scaled value."],
    [["Quantity"],["0.039"],"39","Predict the converted measurement."],
    [["Length","Width"],["5.7","13.3"],"75.81","Find the area of the rectangle."],
    [["First factor","Second factor"],["5.96","24.8"],"147.808","Predict the product before placing the decimal point."],
    [["Value","Scale factor"],["0.75","0.4"],"0.3","Predict the product and compare it with both inputs."],
    [["Dividend","Divisor"],["4.68","0.13"],"36","Scale both inputs by the same power of ten, then find the quotient."],
    [["Dividend","Divisor"],["237","8"],"29.625","Regroup by place value and predict the quotient."],
    [["Dividend","Divisor"],["1","7"],"0.(142857)","Identify the recurring digits. Use parentheses around the repeating block."],
    [["Digit block","Multiplier"],["142857","4"],"571428","Multiply the digit block and see whether the result is a rotation."],
    [["Total","Quantity"],["234.45","12.6"],"521/28","Predict the exact unit rate. A reduced fraction is accepted."],
    [["Fraction or decimal"],["5/8"],"0.625","Predict the exact quotient, then check whether it terminates."],
    [["Years from year 1"],["400"],"146097","Count Gregorian days across the given number of years."],
    [["First number","Second number"],["28.5","4.0"],"114","Arrange the five given digits once each and predict the product."]
  ];
  const storage="vyasa:class7:beyond:labs";
  const text=(tag,value="",attrs={})=>Object.assign(document.createElement(tag),{textContent:value,...attrs});
  function button(name,fn){const node=text("button",name,{type:"button"});node.addEventListener("click",fn);return node;}
  function label(name,input){const node=text("label",name+" ");node.append(input);return node;}
  function select(options){const node=text("select");options.forEach((choice,i)=>node.add(new Option(choice,i)));return node;}
  function table(head,rows){
    const box=text("div","",{className:"square-table"}),node=text("table"),tr=node.createTHead().insertRow();
    head.forEach(h=>tr.append(text("th",h,{scope:"col"})));
    rows.forEach(row=>{const line=node.tBodies[0]?.insertRow()||node.createTBody().insertRow();row.forEach(cell=>line.insertCell().textContent=String(cell));});
    box.append(node);return box;
  }
  function load(){try{return JSON.parse(localStorage.getItem(storage))||{};}catch{return {};}}
  function record(id){const result=load();result[id]=true;try{localStorage.setItem(storage,JSON.stringify(result));}catch{}}
  const value=r=>M.expansion(r,45).text;
  const scale=(x,s)=>M.fixed(x.units,x.scale+s,true);
  function diagram(kind,items){
    const canvas=text("canvas","",{className:"integer-canvas",width:800,height:260}),g=canvas.getContext("2d");
    g.fillStyle="#112d4a";g.fillRect(0,0,800,260);g.fillStyle="#d6eeff";g.font="23px system-ui";g.textAlign="center";
    if(kind==="line"){
      const [marker,left,right]=items.map(Number);
      if(!items.every(x=>Number.isFinite(Number(x)))||right<=left||marker<left||marker>right)throw new Error("Choose an ascending interval containing the marker.");
      g.strokeStyle="#d6eeff";g.lineWidth=3;g.beginPath();g.moveTo(62,151);g.lineTo(738,151);g.stroke();
      for(let i=0;i<=10;i++){g.fillRect(62+i*67.6,141,3,20);}
      [left,right].forEach((v,i)=>g.fillText(String(v),i?738:62,201));
      const x=62+(marker-left)/(right-left)*676;
      g.fillStyle="#ffd28d";g.beginPath();g.arc(x,151,11,0,7);g.fill();g.fillText(items[0],Math.min(755,Math.max(45,x)),112);
    }else{
      const [a,b]=items.map(Number);
      if(a<=0||b<=0)throw new Error("Use positive side lengths.");
      const k=Math.min(610/a,145/b),w=a*k,h=b*k,x=(800-w)/2;
      g.fillStyle="#249b94";g.fillRect(x,51,w,h);g.strokeStyle="#baf0dc";g.lineWidth=3;g.strokeRect(x,51,w,h);
      g.fillStyle="white";g.fillText(items[0],400,36);g.fillText(items[1],Math.max(40,x-45),51+h/2);
    }
    canvas.setAttribute("role","img");canvas.setAttribute("aria-label",kind==="line"?"Marker "+items[0]+" on interval "+items[1]+" to "+items[2]:"Rectangle with sides "+items.join(" and "));
    return canvas;
  }
  function setup(host,id,mission=-1){
    const [labels,initial,answer,objective]=configurations[id-1];
    const panel=text("div"),working=text("p"),status=text("p"),score=text("p"),settings=text("div","",{className:"integer-controls"}),commands=text("div","",{className:"integer-controls"});
    status.setAttribute("role","status");score.setAttribute("role","status");
    const inputs=labels.map((name,i)=>{
      const x=text("input","",{type:"text",value:initial[i],maxLength:48,autocomplete:"off",inputMode:"decimal"});
      settings.append(label(name,x));return x;
    });
    const extra=id===3?select(["Metres to millimetres","Kilometres to metres","Grams to kilograms","Litres to millilitres","Centimetres to metres"]):id===11?select(["Unit rate","Total for a quantity"]):id===13?select(["Gregorian","No leap years","Every fourth year","Century exception only"]):null;
    if(extra)settings.append(label(id===13?"Leap rule":"Model",extra));
    const prediction=text("input","",{type:"text",placeholder:"Your exact answer",autocomplete:"off"});
    const pred=label("Prediction",prediction);pred.hidden=true;
    let step=0,trial=false;
    function result(number,reason){status.textContent="Result: "+number;working.textContent=reason;}
    function run(){
      panel.replaceChildren();status.textContent="";working.textContent="";
      try{
        const [a,b,c]=inputs.map(input=>input.value.trim());
        if(id===1){
          const x=M.dp(a);
          panel.append(diagram("line",[a,b,c]),table(["Units scaled as integer","Power-of-ten denominator"],[[x.units,M.pow(x.scale)]]));
          result(M.format(x),"The marker keeps its exact decimal value as you change the displayed interval.");
        }else if(id===2){
          const x=M.shift(a,Number(b));
          result(M.format(x),"Each position right multiplies by 10. Each position left divides by 10.");
        }else if(id===3){
          const powers=[3,3,-3,3,-2];
          result(M.format(M.shift(a,powers[Number(extra.value)])),"Multiply or divide by the conversion factor for the units selected.");
        }else if(id>=4&&id<=6){
          const x=M.dp(a),y=M.dp(b),product=M.product(x,y),formatted=M.format(product);
          if(id===4)panel.append(diagram("area",[a,b]));
          panel.append(table(["First integer digits","Second integer digits","Product decimal places"],[[x.units,y.units,product.scale]]));
          const relation=(v)=>["smaller than","equal to","greater than"][M.compare(formatted,v)+1];
          result(formatted,"Multiply the integer digits and add the input decimal-place counts. This is "+relation(a)+" the first input and "+relation(b)+" the second.");
        }else if(id>=7&&id<=9){
          const work=M.scaledDivision(a,b),x=M.expansion(work.quotient,42);
          panel.append(table(["Scaled dividend","Whole-number divisor","Exact fraction"],[[work.dividend,work.divisor,work.quotient.n+"/"+work.quotient.d]]));
          if(id!==7)panel.append(table(["Regrouped remainder","Next digit","Amount subtracted","New remainder"],x.rows.slice(0,step||42).map(r=>[r.brought,r.digit,r.used,r.rest])));
          result(x.text,work.scale?"Both inputs were multiplied by "+M.pow(work.scale)+". A repeated remainder repeats its digits.":"Each regrouped remainder is ten times the previous remainder. Parentheses indicate a repeating block.");
        }else if(id===10){
          const rotated=M.cyclic(a,Number(b));
          result(rotated.result,rotated.rotation?"This product rotates or preserves the chosen digit block.":"This product is not a rotation of the chosen block.");
        }else if(id===11){
          const pair=[M.dp(a),M.dp(b)],total=extra.value==="1";
          const quotient=total?null:M.divide(...pair);
          const answerText=total?M.format(M.product(...pair)):value(quotient);
          result(answerText,total?"The total is the unit amount times the quantity.":"Divide the total by the quantity. The exact fraction is "+quotient.n+"/"+quotient.d+".");
        }else if(id===12){
          const q=M.rationalText(a);
          result(value(q),M.terminating(q)?"The reduced denominator has no prime factors other than 2 or 5.":"A different prime factor prevents a finite decimal expansion.");
        }else if(id===13){
          const data=M.calendar(Number(a),["gregorian","none","four","century"][Number(extra.value)]);
          panel.append(table(["Leap days","Gregorian or selected rule days","Seasonal model days","Calendar minus model"],[[data.leaps,data.days,data.model,data.difference]]));
          result(data.days,"The Gregorian rule counts multiples of 4, removes multiples of 100, and restores multiples of 400.");
        }else{
          if(!/^[24580]{2}\.[24580]$/.test(a)||!/^[24580]\.[24580]$/.test(b)||a[0]==="0"||[...a+b].filter(x=>x!==".").sort().join("")!=="02458")throw new Error("Enter a two-digit whole part and one decimal digit for the first factor, and one digit on either side of the point for the second. Use 0, 2, 4, 5 and 8 once.");
          result(M.format(M.product(M.dp(a),M.dp(b))),"You can compare products by multiplying the integer digit strings and dividing by 100.");
        }
      }catch(error){status.textContent=error.message;}
    }
    function preset(){inputs.forEach((x,i)=>x.value=initial[i]);if(extra)extra.value="0";step=0;}
    function challenge(){
      trial=true;preset();panel.replaceChildren();working.textContent="";status.textContent="";
      score.textContent="Predict for the displayed inputs before viewing the working.";
      prediction.value="";pred.hidden=false;prediction.focus();
    }
    function scoreOrRun(){
      if(!trial){run();return;}
      try{
        if(!M.equivalent(prediction.value,answer)){score.textContent="Try again. Check your place values and units.";return;}
        record(mission<0?"lab"+id:"mission"+mission);
        score.textContent="Correct. Challenge completed.";trial=false;pred.hidden=true;run();
        host.dispatchEvent(new CustomEvent("beyond-lab-complete",{bubbles:true}));
      }catch(error){score.textContent=error.message;}
    }
    const changed=()=>{if(trial){trial=false;pred.hidden=true;score.textContent="Values changed. Start the challenge again to record a result.";}step=0;run();};
    for(const input of [...inputs,...(extra?[extra]:[])])input.addEventListener("input",changed);
    if(id===8||id===9)commands.append(button("Next decimal step",()=>{if(!trial){step++;run();}}),button("All steps",()=>{if(!trial){step=0;run();}}));
    commands.append(button("Run or check",scoreOrRun),button("Challenge",challenge),button("Reset",()=>{
      trial=false;preset();pred.hidden=true;score.textContent="";run();
    }));
    prediction.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();scoreOrRun();}});
    host.replaceChildren(text("p",objective),settings,commands,pred,score,status,panel,working);
    if(mission>=0)challenge();else run();
  }
  function master(host){
    const ids=[1,2,3,4,5,7,8,9,12,13],menu=select(ids.map(i=>title[i-1])),work=text("div"),status=text("p");
    const award=text("section","",{className:"integer-certificate"});
    award.append(text("h2","Vyasa Academy · Decimal Research Certificate"),text("p","Completed all ten decimal research missions."));
    const print=button("Print certificate",()=>{document.body.classList.add("integer-certificate-print");window.print();});
    window.addEventListener("afterprint",()=>document.body.classList.remove("integer-certificate-print"));
    const open=()=>setup(work,ids[Number(menu.value)],Number(menu.value));
    function update(){
      const data=load(),count=ids.filter((_,i)=>data["mission"+i]).length;
      status.textContent=count+" of 10 missions completed.";print.hidden=award.hidden=count!==10;
      [...menu.options].forEach((opt,i)=>opt.textContent=title[ids[i]-1]+(data["mission"+i]?" ✓":""));
    }
    status.setAttribute("role","status");host.append(label("Research mission",menu),button("Open mission",open),status,print,award,work);
    menu.addEventListener("change",open);host.addEventListener("beyond-lab-complete",update);update();
  }
  function hidato(host){
    const puzzles=window.VyasaHidatoPuzzles;
    const menu=select(["Practice board A · 9 cells","Practice board B · 16 cells","Practice board C · 25 cells"]);
    const panel=text("div"),message=text("p");message.setAttribute("role","status");
    function open(){
      const puzzle=puzzles[Number(menu.value)],board=text("div","",{className:"beyond-hidato"});
      board.style.setProperty("--board-cols",puzzle.grid[0].length);
      const cells=puzzle.grid.map((row,r)=>row.map((clue,c)=>{
        if(clue===null){board.append(text("span","",{className:"beyond-empty"}));return null;}
        const entry=text("input","",{value:clue?String(clue):"",type:"text",inputMode:"numeric",maxLength:2,readOnly:!!clue,disabled:!puzzle.answer});
        entry.setAttribute("aria-label","Row "+(r+1)+", column "+(c+1)+(clue?", clue "+clue:""));
        board.append(entry);return entry;
      }));
      panel.replaceChildren(board);message.textContent=puzzle.answer?"Fill each blank, then check your path.":"The printed diagram has "+puzzle.count+" visible cells and ends at "+puzzle.last+". This version needs teacher review.";
      if(puzzle.answer)panel.append(button("Check path",()=>{
        message.textContent=M.hidato(puzzle.grid,cells.map(row=>row.map(x=>x?Number(x.value):null)),puzzle.last).message;
      }),button("Reset grid",open));
    }
    host.append(text("p","These original practice boards use the number-path rule explained by NCERT. Use each number once. Consecutive numbers may share a side or a corner."),label("Practice puzzle",menu),panel,message);
    menu.addEventListener("change",open);open();
  }
  for(const host of document.querySelectorAll("[data-beyond-lab]")){
    const id=Number(host.dataset.beyondLab),details=host.closest("details");
    const init=()=>{if(host.dataset.ready)return;host.dataset.ready="true";if(id===15)master(host);else if(id===16)hidato(host);else setup(host,id);};
    if(!details||details.open)init();else details.addEventListener("toggle",()=>{if(details.open)init();});
  }
  function reveal(hash){const node=document.getElementById(hash.slice(1));if(node?.tagName==="DETAILS")node.open=true;}
  for(const anchor of document.querySelectorAll('a[href^="#lab-"]'))anchor.addEventListener("click",()=>reveal(anchor.hash));
  reveal(location.hash);
})();
