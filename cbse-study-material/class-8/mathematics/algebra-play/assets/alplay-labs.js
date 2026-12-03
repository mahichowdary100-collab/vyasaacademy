(() => {
  "use strict";
  const E=window.VyasaAlgebraPlay,P=E.P,A=window.VyasaAlgebra,N=P.parse,S=P.show;
  const apply=(a,b,x)=>P.sum(P.multiply(a,x),b);
  const list=s=>s.split(",").map(x=>x.trim());
  const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
  const display=(a,b)=>{
    if(!a[0])return S(b);
    const x=S(a),y=S(b);
    return (x==="1"?"x":x==="-1"?"−x":x+"x")+(b[0]===0n?"":b[0]>0n?" + "+y:" − "+y.slice(1));
  };
  const challenges=[
    ["A trick quadruples x, adds 24, divides by four and subtracts x. What remains?","6","After dividing by four, the expression is x+6."],
    ["Find the top of a pyramid with bottom row 3, 4, 5, 6.","36","Use the weights 1, 3, 3 and 1."],
    ["Find the upper-left cell of a calendar 2 × 2 block whose total is 52.","9","Subtract 16, then divide by 4."],
    ["Find the largest product from digits 1, 3, 7 in two-digit × one-digit form.","217","Put 7 as the multiplier and compare with the best arrangement with multiplier 3."],
    ["Two numbers are reverses. Their positive difference is 45. By how much do the digits differ?","5","The positive difference is nine times the digit gap."],
    ["After two rounds the balance is 4x − 3f. For a starting balance of 9 and fee of 8, what remains?","12","Substitute into 4x − 3f."]
  ];
  for(const host of document.querySelectorAll("[data-lab]")){
    const key=host.dataset.lab, fields=Object.fromEntries([...host.querySelectorAll("[data-input]")].map(e=>[e.dataset.input,e]));
    const initial=Object.fromEntries(Object.entries(fields).map(([k,e])=>[k,e.value]));
    const model=host.querySelector("[data-alplay-model]"),message=host.querySelector("[data-output]");
    const storage="vyasa:class8:alplay:lab:"+key;
    const state={index:0,revealed:false,digits:[],held:null,slots:[null,null,null],swap:null};
    const val=k=>fields[k].value,n=k=>Number(val(k)),exact=k=>N(val(k)),set=(k,v)=>{fields[k].value=String(v);};
    function tell(text){if(message.textContent!==text)message.textContent=text;}
    function store(){
      const saved=Object.fromEntries(Object.entries(fields).filter(([k])=>k!=="answer"&&k!=="x").map(([k,e])=>[k,e.value]));
      try{localStorage.setItem(storage,JSON.stringify({...saved,puzzleIndex:state.index}));}catch{}
    }
    try{
      const saved=JSON.parse(localStorage.getItem(storage));
      for(const [k,v] of Object.entries(saved??{}))if(fields[k]&&typeof v==="string"&&v.length<=90)set(k,v);
      if(Number.isInteger(saved?.puzzleIndex)&&saved.puzzleIndex>=0)state.index=saved.puzzleIndex%challenges.length;
    }catch{}
    function table(headers,rows,winner=()=>false){
      const t=document.createElement("table"),top=t.createTHead().insertRow();
      for(const text of headers){const th=document.createElement("th");th.scope="col";th.textContent=text;top.append(th);}
      const body=t.createTBody();
      for(const [i,values] of rows.entries()){
        const tr=body.insertRow();if(winner(i))tr.dataset.best="";
        for(const x of values)tr.insertCell().textContent=String(x);
      }
      model.append(t);
    }
    function pyramid(rows){
      const group=document.createElement("div");group.className="ap-pyramid";
      group.setAttribute("aria-label","Number pyramid from top to bottom");
      function swap(a,b){
        const values=list(val("list"));
        if(!Number.isInteger(a)||a<0||a>=values.length||b===a)return;
        [values[a],values[b]]=[values[b],values[a]];
        set("list",values.join(","));
        state.swap=null;draw();store();
        model.querySelector("[data-pyramid-cell='"+b+"']")?.focus();
      }
      [...rows].reverse().forEach((values,i)=>{
        const row=document.createElement("div");row.className="ap-row";row.setAttribute("aria-label","Row "+(i+1));
        for(const [j,value] of values.entries()){
          const draggable=key==="pyramid"&&i===rows.length-1;
          const cell=document.createElement(draggable?"button":"span");
          cell.className="ap-cell";cell.textContent=typeof value==="string"?value:S(value);
          if(draggable){
            cell.type="button";cell.draggable=true;cell.dataset.pyramidCell=j;
            cell.setAttribute("aria-label","Bottom box "+(j+1)+", "+S(value));
            cell.setAttribute("aria-pressed",String(state.swap===j));
            cell.addEventListener("dragstart",e=>e.dataTransfer?.setData("application/x-vyasa-pyramid",String(j)));
            cell.addEventListener("dragover",e=>{if(e.dataTransfer?.types.includes("application/x-vyasa-pyramid"))e.preventDefault();});
            cell.addEventListener("drop",e=>{
              const v=e.dataTransfer?.getData("application/x-vyasa-pyramid");
              if(v&&/^\d+$/.test(v)){e.preventDefault();swap(Number(v),j);}
            });
            cell.addEventListener("click",()=>{
              if(state.swap!==null&&state.swap!==j){swap(state.swap,j);return;}
              state.swap=state.swap===j?null:j;
              row.querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",String(state.swap===i)));
            });
          }
          row.append(cell);
        }
        group.append(row);
      });
      if(key==="pyramid"){
        const tip=document.createElement("p");
        tip.textContent="Drag one bottom box onto another, or select two boxes in order to swap them.";
        model.append(tip);
      }
      model.append(group);
    }
    function whole(k,min,max){
      const x=n(k);
      if(!val(k).trim()||!Number.isSafeInteger(x)||x<min||x>max)throw new Error("Use a whole number between "+min+" and "+max+" for "+host.querySelector("[data-input="+k+"]").labels[0].firstChild.textContent.trim()+".");
      return x;
    }

    function weightGraph(weights){
      const canvas=document.createElement("canvas");canvas.className="ap-weight-graph";
      canvas.setAttribute("aria-label","Bar chart of the contribution weights. The numerical weights are in the table.");
      canvas.setAttribute("role","img");model.append(canvas);
      const ctx=canvas.getContext("2d");if(!ctx)return;
      const w=Math.max(300,Math.min(640,canvas.clientWidth||640)), h=w/2, dpr=Math.min(2,devicePixelRatio||1);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle="#173852";
      const max=Math.max(...weights.map(Number)), dx=(w-38)/weights.length, bar=dx*.64;
      ctx.font="600 12px system-ui";ctx.textAlign="center";
      weights.forEach((value,i)=>{
        const x=20+i*dx+dx/2, height=Number(value)*(h-58)/max;
        ctx.fillStyle="#3d8e9d";ctx.fillRect(x-bar/2,h-31-height,bar,height);
        ctx.fillStyle="#173852";ctx.fillText(value,x,Math.max(13,h-39-height));ctx.fillText(String(i+1),x,h-12);
      });
    }
    function digitTiles(digits,best){
      if(String(state.digits)!==String(digits)){state.digits=digits;state.held=null;state.slots=[null,null,null];}
      const row=document.createElement("div"), dest=document.createElement("div"), explanation=document.createElement("p");
      row.className=dest.className="ap-tiles";
      explanation.textContent="Select or drag a digit tile, then place it in a box. To return a tile, select its filled box without a digit selected.";
      function place(tile,index,focus){
        if(!Number.isInteger(tile)||tile<0||tile>=3)return;
        state.slots=state.slots.map(v=>v===tile?null:v);
        state.slots[index]=tile;state.held=null;draw();
        if(focus)model.querySelector("[data-slot='"+focus+"']")?.focus();
      }
      for(const [i,digit] of digits.entries()){
        const b=document.createElement("button");b.type="button";b.textContent=String(digit);
        b.setAttribute("aria-label","Digit "+digit+", tile "+(i+1));
        b.setAttribute("aria-pressed",String(state.held===i));
        b.draggable=true;
        b.addEventListener("dragstart",e=>{if(e.dataTransfer)e.dataTransfer.setData("application/x-vyasa-digit",String(i));});
        b.addEventListener("click",()=>{
          state.held=state.held===i?null:i;
          row.querySelectorAll("button").forEach((btn,j)=>btn.setAttribute("aria-pressed",String(state.held===j)));
        });
        row.append(b);
      }
      for(const [index,name] of ["Tens","Units","Multiplier"].entries()){
        const b=document.createElement("button");b.type="button";b.dataset.slot=name;
        const tile=state.slots[index];b.textContent=name+": "+(tile===null?"empty":digits[tile]);
        b.addEventListener("dragover",e=>{if(e.dataTransfer?.types.includes("application/x-vyasa-digit"))e.preventDefault();});
        b.addEventListener("drop",e=>{
          const raw=e.dataTransfer?.getData("application/x-vyasa-digit");
          if(raw&&/^[0-2]$/.test(raw)){e.preventDefault();place(Number(raw),index,name);}
        });
        b.addEventListener("click",()=>{
          if(state.held!==null){place(state.held,index,name);return;}
          state.slots[index]=null;draw();model.querySelector("[data-slot='"+name+"']")?.focus();
        });
        dest.append(b);
      }
      model.append(explanation,row,dest);
      if(state.slots.every(i=>i!==null)){
        const [a,b,c]=state.slots.map(i=>digits[i]);
        return a===0?"Your arrangement starts with zero. Move a nonzero digit to the tens box.":(10*a+b)+" × "+c+" = "+((10*a+b)*c)+((10*a+b)*c===best?". This is a maximum.":". Compare its value with the highest product.");
      }
      return "";
    }
    function draw(){
      model.replaceChildren();
      try{
        if(key==="expression"){
          const expr=val("expr");
          const simplified=A.format(A.parse(expr)), value=A.evaluate(expr,{x:val("x")});
          table(["Input","Expanded and collected","Substituted result"],[[expr,simplified,value]]);
          tell("Simplified expression: "+simplified+". For x = "+val("x")+", the result is "+value+".");
        }else if(["magic","design","reverse"].includes(key)){
          const op=key==="magic"?"*2,+4,/2,-x":val("ops"),steps=E.affine(op),last=steps.at(-1);
          const x=key==="reverse"?E.inverse(exact("target"),last.a,last.b):exact("x");
          const rows=steps.map(({a,b,token})=>[token,display(a,b),S(apply(a,b,x))]);
          if(key!=="magic"||state.revealed)table(["Operation","Symbolic value","Numerical value"],rows);
          tell(key==="reverse"?"Equation "+display(last.a,last.b)+" = "+S(exact("target"))+". Undo addition, then division by the coefficient gives x = "+S(x)+". Check: "+S(apply(last.a,last.b,x))+".":
            "Output "+S(apply(last.a,last.b,x))+". "+(!last.a[0]?(state.revealed||key==="design"?"The x terms cancel, so this result is constant.":"Try another input, then reveal the algebra."):"The result still depends on x. Coefficient: "+S(last.a)+"."));
        }else if(key==="date"){
          const leap=val("leap")==="leap";
          const output=val("mode")==="encode"?100*whole("month",1,12)+whole("day",1,31)+165:whole("target",266,1396);
          const x=E.decodeDate(output,leap);
          table(["Step","Result"],[["Reported output",output],["Subtract 165",x.code],["Quotient by 100",x.month],["Remainder by 100",x.day]]);
          tell(x.day+" "+months[x.month-1]+". The encoded output is "+output+".");
        }else if(key==="pyramid"||key==="pyramid-solver"){
          let base=list(val("list")).map(x=>x==="?"?null:N(x));
          if(base.length<2||base.length>8)throw new Error("Enter 2 to 8 values separated by commas.");
          let explanation="";
          if(key==="pyramid-solver"){
            const m=E.missing(base,exact("target"));base[m.i]=m.answer;
            explanation="Known contribution "+S(m.known)+" and unknown coefficient "+m.weight+". Missing value "+S(m.answer)+". ";
          }
          if(base.includes(null))throw new Error("Enter a number in every bottom cell or use the Algebraic Pyramid Solver.");
          const rows=E.pyramid(base);pyramid(rows);
          tell(explanation+"The top is "+S(rows.at(-1)[0])+". Add each adjacent pair to build the next row.");
        }else if(key==="coefficients"){
          const count=whole("n",2,12),rows=Array.from({length:count},(_,i)=>E.weights(i+1).map(String));
          table(["Pyramid size","Top weights"],rows.map((r,i)=>[i+1,r.join(", ")]));weightGraph(rows.at(-1));
          tell("The top weights for "+count+" rows are "+rows.at(-1).join(", ")+". The sum of the weights is "+2**(count-1)+".");
        }else if(key==="fibonacci"){
          const count=whole("n",2,40),top=2*count-1,bottom=Array.from({length:count},(_,i)=>N(E.fib(i+1)));
          if(count<=8)pyramid(E.pyramid(bottom));
          else table(["Position","Index","Value"],[["First entry",1,1],["Last bottom entry",count,E.fib(count)],["Top",top,E.fib(top)]]);
          tell("Each upward row begins two terms later. The top is F"+top+" = "+E.fib(top)+".");
        }else if(key==="calendar"){
          const isCalendar=val("kind")==="calendar",stride=isCalendar?7:whole("stride",2,12),height=whole("rows",1,6),cols=whole("cols",1,7);
          const weekday=whole("weekday",0,6),days=whole("days",28,31),count=height*cols,base=count*((height-1)*stride+cols-1)/2;
          const start=val("mode")==="decode"?(whole("target",1,100000)-base)/count:whole("start",1,10000);
          if(!Number.isInteger(start))throw new Error("This total cannot come from a block with a whole-number start.");
          const result=E.calendarBlock({start,rows:height,cols,stride,weekday,days,isCalendar});
          table(Array.from({length:cols},(_,i)=>"Column "+(i+1)),result.grid);
          tell("Start "+start+". Sum = "+result.count+" × start + "+result.base+" = "+result.total+".");
        }else if(key==="shape-grid"){
          const a=whole("a",0,9),b=whole("b",0,9),c=whole("c",0,9),d=whole("d",0,9),s=exact("s"),t=exact("t");
          const x=E.shapeGrid(N(a),N(b),N(c),N(d),s,t);
          table(["Square count","Triangle count","Given total","Checked total"],[[a,b,S(s),S(P.sum(P.multiply(N(a),x.x),P.multiply(N(b),x.y)))],[c,d,S(t),S(P.sum(P.multiply(N(c),x.x),P.multiply(N(d),x.y)))]]);
          tell("Square = "+S(x.x)+", triangle = "+S(x.y)+". Both clues check by substitution.");
        }else if(key==="product"){
          const digits=E.digits(val("digits")),ranked=E.products(digits);
          const trial=digitTiles(digits,ranked[0].product);
          table(["Arrangement","Product"],ranked.map(r=>[r.key,r.product]),i=>ranked[i].product===ranked[0].product);
          tell((trial?trial+" ":"")+"Maximum "+ranked[0].product+". Best arrangement(s): "+ranked.filter(r=>r.product===ranked[0].product).map(r=>r.key).join(", ")+".");
        }else if(key==="reversal"){
          const [a,b]=E.digits(val("digits"),2);
          if(a===0)throw new Error("Choose a genuine two-digit starting number.");
          const x=10*a+b,y=10*b+a,d=Math.abs(x-y),sum=x+y;
          table(["Original","Reverse","Difference","Sum"],[[x,y,d,sum]]);
          tell("Difference "+d+" = 9 × "+Math.abs(a-b)+". Sum "+sum+" = 11 × "+(a+b)+".");
        }else if(key==="cyclic"){
          const [a,b,c]=E.digits(val("digits")),value=100*a+10*b+c;
          const cycles=[value,100*b+10*c+a,100*c+10*a+b], sum=cycles.reduce((s,n)=>s+n),repeated=value*1001,mode=val("mode");
          const pad=(x,n)=>String(x).padStart(n,"0");
          if(mode!=="repeat")table(["Rotation 1","Rotation 2","Rotation 3","Sum"],[[...cycles.map(x=>pad(x,3)),sum]]);
          if(mode!=="cycle")table(["Repeated block","After ÷7","After ÷11","After ÷13"],[[pad(repeated,6),repeated/7,repeated/77,value]]);
          tell((mode!=="repeat"?"Cyclic sum = 111 × "+(a+b+c)+" = "+sum+". ":"")+(mode!=="cycle"?"The repeated block is 1001 × "+value+".":""));
        }else if(key==="master"){
          if(val("mode")==="free"){
            const x=whole("x",0,1000000),fee=whole("fee",0,1000000),count=whole("n",1,20),balances=E.rounds(BigInt(x),BigInt(fee),count);
            table(["Completed rounds","Balance"],balances.map((value,i)=>[i,value]));
            tell("Final balance "+balances.at(-1)+". Every round uses twice the previous balance minus the fee.");
          }else tell(challenges[state.index][0]);
        }
      }catch(e){tell(e.message);}
    }
    for(const [k,e] of Object.entries(fields))e.addEventListener("input",()=>{if(k!=="answer"){state.swap=null;draw();store();}});
    for(const button of host.querySelectorAll("[data-act]"))button.addEventListener("click",()=>{
      try{
        const mode=button.dataset.act;
        if(mode==="reset"){for(const [k,v] of Object.entries(initial))set(k,v);state.index=0;state.revealed=false;state.digits=[];state.swap=null;}
        if(mode==="reveal")state.revealed=!state.revealed;
        if(mode==="next"){state.index=(state.index+1)%challenges.length;set("answer","");}
        if(mode==="hint"){
          const [q,,hint]=challenges[state.index];
          tell(val("mode")==="guided"?q+"\n"+hint:"Hints are available in Guided mode.");return;
        }
        if(mode==="check"){
          if(key==="master"&&val("mode")==="free"){tell("Switch to Guided or Challenge to check a puzzle answer.");return;}
          const task=key==="product"?["Maximum product",String(E.products(E.digits(val("digits")))[0].product),"Check the best two-digit partner for each multiplier."]:challenges[state.index];
          tell(task[0]+"\n"+(P.equivalent(val("answer"),task[1])?"Correct. "+task[2]:"Try again. "+(key==="product"||val("mode")==="guided"?task[2]:"Review the applicable rule.")));return;
        }
        draw();store();
      }catch(e){tell(e.message);}
    });
    draw();
  }
})();
