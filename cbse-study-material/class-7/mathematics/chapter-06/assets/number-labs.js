(() => {
  "use strict";
  const root=document.querySelector("[data-number-labs]");
  const N=window.VyasaNumberPlay;
  if(!root||!N)return;
  const make=(tag,text)=>{
    const element=document.createElement(tag);
    if(text!==undefined)element.textContent=String(text);
    return element;
  };
  const number=(label,value,min,max)=>({label,value,min,max});
  const input=(label,value)=>({label,value});
  const select=(label,choices)=>({label,choices});
  const text=(heading,detail)=>({heading,detail});
  const table=(labels,rows)=>({labels,rows});
  const matrix=(name,values)=>table(["Row",...values[0].map((_,i)=>"Column "+(i+1))],values.map((r,i)=>[name+" "+(i+1),...r]));
  const vector=(source,limit=18)=>{
    const chunks=source.trim().split(/[\s,]+/);
    if(chunks.length>limit)throw new RangeError("Use at most "+limit+" values.");
    return chunks.map(N.integer);
  };
  const grid=input("Enter rows separated by a slash","8 1 6 / 3 5 7 / 4 9 2");
  const squares=source=>source.split("/").map(row=>vector(row,12));
  function describeGrid(values){
    const sums=N.gridSums(values);
    return [matrix("Row",values),table(["Lines","Totals"],[["Rows",sums.rows.join(", ")],["Columns",sums.columns.join(", ")],["Diagonals",sums.diagonals.join(", ")||"Rectangular grid"]]),
      text(sums.magic?"All line totals match":"The line totals differ",sums.distinct?"Every entry is distinct.":"Some entries are repeated.")];
  }
  function height(source){
    const values=vector(source);
    if(values.some(x=>x<1n||x>1000n))throw new RangeError("Use heights from 1 to 1,000.");
    const counts=N.tallerBefore(values);
    return [{art:"height",values:values.map(Number),counts},table(["Position",...values.map((_,i)=>i+1)],[["Height",...values],["Taller earlier",...counts]])];
  }
  const factories=[
    ["Interactive Height Arrangement Studio","Reorder the heights and compare each count before and after a swap.",
      [input("Heights from the front","5 2 7 3 6"),number("Swap position",2,1,17)],(source,i)=>{
        const heights=vector(source).map(String);
        if(i>=heights.length)throw new RangeError("Choose a position with a neighbour to its right.");
        [heights[i-1],heights[i]]=[heights[i],heights[i-1]];
        return [text("Swapped adjacent positions "+i+" and "+(i+1),"Each new count uses the people earlier in the new line."),...height(heights.join(" "))];
      }],
    ["Number Information Detective","Reconstruct the unique rank order for a valid set of clues.",
      [input("Taller-before clues","0 1 1 2 4 1 5")],source=>{
        const clues=vector(source,18).map(Number);
        const rank=N.restoreLine(clues);
        return [text("Height ranks: "+rank.join(", "),"Start from the back and leave the named number of taller ranks in front."),...height(rank.join(" "))];
      }],
    ["Odd and Even Pairing Laboratory","Arrange counters in pairs and investigate leftovers.",
      [number("Number of counters",13,0,48)],n=>[{art:"pairs",count:n},text(n+" is "+N.parity(n),Math.floor(n/2)+" complete pairs and "+(n%2)+" leftover.")]],
    ["Parity Operation Machine","Combine signed inputs and track both exact value and parity.",
      [input("First integer","27"),select("Operation",[["+","Add"],["-","Subtract"],["*","Multiply"]]),input("Second integer","15")],(a,operator,b)=>{
        const result=N.operation(a,operator,b);
        return [table(["Phase","First","Second","Result"],[["Values",a,b,result],["Parity",N.parity(a),N.parity(b),N.parity(result)]]),text("Why the parity works",operator==="*"?"An even factor guarantees pairs. A product is odd only if both factors are odd.":"The parity depends on whether the two inputs have the same parity.")];
      }],
    ["Rectangular Grid Parity Explorer","Pair whole rows or columns and inspect the leftover cells.",
      [number("Rows",5,1,15),number("Columns",7,1,17)],(r,c)=>[{art:"rectangle",rows:r,columns:c},text(r+" × "+c+" = "+r*c,"The total is "+N.parity(r*c)+". Both dimensions must be odd for an unpaired cell.")]],
    ["Algebraic Parity Research Studio","Compare the pattern for even and odd values of n.",
      [input("Coefficient a","5"),input("Constant b","2")],(a,b)=>{
        const rows=Array.from({length:7},(_,i)=>i-3).map(n=>{const v=N.operation(N.operation(a,"*",n),"+",b);return [n,v,N.parity(v)];});
        return [text("Parity of an + b",N.parity(a)==="even"?"The product an is always even, giving an always-"+N.parity(b)+" result.":"An odd coefficient preserves n’s parity before adding b."),table(["n","Value","Parity"],rows)];
      }],
    ["Row and Column Sum Laboratory","Edit a grid, then compare the exact totals in each direction.",
      [grid],source=>describeGrid(squares(source))],
    ["Magic Square Construction Laboratory","Fill all three rows and check the diagonal constraints.",
      [grid],source=>{
        const values=squares(source), result=N.gridSums(values);
        if(values.length!==3||values[0].length!==3)throw new RangeError("Use exactly three rows of three cells.");
        const digits=new Set(values.flat());
        const normal=Array.from({length:9},(_,i)=>BigInt(i+1)).every(v=>digits.has(v));
        return [...describeGrid(values),text(result.magic&&normal?"Normal magic square verified":"Normal square check","A normal 3 × 3 square uses 1 through 9 exactly once and all eight lines total 15.")];
      }],
    ["Generalised Magic Square Machine","Shift, scale, rotate or reflect a verified square.",
      [input("First entry in the progression","1"),input("Common difference","1"),number("Symmetry 0–7",0,0,7)],
      (first,step,variant)=>describeGrid(N.magicSquare(first,step,variant))],
    ["Mathematical Heritage Museum","Compare the mathematical structure of documented examples.",
      [select("Square",[["lo","Lo Shu pattern"],["chautisa","Chautīsā Yantra"],["nav","Navagraha example"],["kubera","Kubera example"]])],id=>{
        const data={
          lo:[[[8,1,6],[3,5,7],[4,9,2]],"The NCERT chapter presents the Lo Shu story as a legend."],
          chautisa:[[[7,12,1,14],[2,13,8,11],[16,3,10,5],[9,6,15,4]],"This is the layout presented for the Khajuraho inscription."],
          nav:[[[2,7,6],[9,5,1],[4,3,8]],"This 3 × 3 arrangement is shown in the NCERT cultural examples."],
          kubera:[[[27,20,25],[22,24,26],[23,28,21]],"The displayed Kubera example centres on 24."]
        }[id];
        return [text("Verified line sums",data[1]),...describeGrid(data[0])];
      }],
    ["Virahāṅka Sequence Generator","Generate textbook-indexed terms by summing the previous two.",
      [number("Number of terms",10,1,50)],n=>[table(["Position","Term","Parity"],Array.from({length:n},(_,i)=>[i+1,N.rhythms(i+1),N.parity(N.rhythms(i+1))])),
        text("Recurrence","The first values are 1 and 2. The parity pattern repeats odd, even, odd.")]],
    ["Mathematical Rhythm Composer","Build an ordered rhythm using 1-beat and 2-beat syllables.",
      [number("Target beats",5,1,12),input("Your ordered rhythm","1 2 2")],(beats,source)=>{
        const values=vector(source,24).map(Number);
        if(values.some(v=>v!==1&&v!==2))throw new RangeError("A short note is 1 beat and a long note is 2 beats.");
        const total=values.reduce((a,b)=>a+b,0);
        const patterns=N.compose(beats);
        return [text(total===beats?"Rhythm verified":"Check the total",values.join(" + ")+" makes "+total+" beats. There are "+N.rhythms(beats)+" ordered rhythms for "+beats+" beats."),{sound:values},
          table(["Examples","Duration order"],patterns.slice(0,8).map((p,i)=>[i+1,p.join(" + ")]))];
      }],
    ["Fibonacci Nature Exploration Centre","Compare idealised petal-count models with the sequence.",
      [select("Model petal count",[["13","13"],["21","21"],["34","34"],["24","24 (comparison)"]])],count=>{
        const n=Number(count), index=Array.from({length:16},(_,i)=>Number(N.rhythms(i+1))).indexOf(n);
        return [{art:"flower",count:n},text(index<0?n+" is not among the displayed sequence values":n+" occurs at textbook position "+(index+1),"This model illustrates a chosen petal count. Real flowers can vary within a species.")];
      }],
    ["Cryptarithm Detective Laboratory","Enter a digit assignment or ask the bounded column solver.",
      [input("Addition puzzle","UT + TA = TAT"),input("Your assignments, e.g. U=9 T=1 A=0","")],(equation,mapping)=>{
        if(mapping.trim()){
          const assigned=Object.create(null);
          mapping.trim().split(/[\s,]+/).forEach(pair=>{
            if(!/^[A-Za-z]=\d$/.test(pair))throw new SyntaxError("Use assignments such as U=9 T=1 A=0.");
            const key=pair[0].toUpperCase();
            if(Object.hasOwn(assigned,key))throw new SyntaxError("Enter each letter once.");
            assigned[key]=Number(pair[2]);
          });
          return [text(N.checkMapping(equation,assigned)?"Valid assignment":"Try the columns again","Each letter keeps its digit, different letters use different digits and a multi-digit number cannot begin with zero.")];
        }
        const search=N.solve(equation,{limit:12,maxNodes:100000});
        return [text(search.complete?search.solutions.length+" solutions found":"Search stopped at its limit","Carry tens into the next column and check the leading digits."),
          table(["Solution","Mapping"],search.solutions.map((match,i)=>[i+1,Object.entries(match).sort().map(([key,digit])=>key+"="+digit).join("  ")]))];
      }],
    ["Master Number Research Studio","Predict an exact value before validating the model.",
      [select("Experiment",[["shift","Magic sum after shifting every cell"],["beats","Ordered 1 and 2 beat rhythms"],["odd","Position in positive odd numbers"]]),number("Input n",5,1,30),input("Your prediction","30")],
      (kind,n,prediction)=>{
        const results={shift:15n+3n*BigInt(n),beats:N.rhythms(n),odd:2n*BigInt(n)-1n};
        const explanations={shift:"Three entries in each line increase by n.",beats:"Choose 1 or 2 first, and add the two smaller counts.",odd:"Take the nth even number and subtract 1."};
        return [text(N.integer(prediction)===results[kind]?"Prediction verified":"Revisit the rule",explanations[kind]+" Result "+results[kind]+".")];
      }]
  ];

  function illustration(result) {
    const canvas=make("canvas");
    canvas.width=720;
    canvas.height=260;
    canvas.setAttribute("role","img");
    canvas.className="number-canvas";
    const ctx=canvas.getContext("2d");
    if(!ctx)return make("p","The data below describe the illustration.");
    ctx.fillStyle="#132843";
    ctx.fillRect(0,0,720,260);
    ctx.font="16px system-ui";
    ctx.textAlign="center";
    let label="";
    if(result.art==="height"){
      const scale=150/Math.max(...result.values), step=640/result.values.length;
      result.values.forEach((value,i)=>{
        const x=40+i*step,h=value*scale;
        ctx.fillStyle="#65dbce";ctx.fillRect(x,210-h,step*.7,h);
        ctx.fillStyle="#fff";ctx.fillText(value,x+step*.35,199-h);
        ctx.fillText(result.counts[i],x+step*.35,234);
      });
      label="Height bars "+result.values.join(", ")+" and taller-before counts "+result.counts.join(", ");
    } else if(result.art==="pairs"){
      for(let i=0;i<result.count;i++){
        const pair=Math.floor(i/2), x=45+((pair%8)*82)+(i%2)*24, y=62+Math.floor(pair/8)*68;
        ctx.fillStyle=i===result.count-1&&result.count%2?"#efb16d":"#70dacc";
        ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();
      }
      label=Math.floor(result.count/2)+" pairs and "+(result.count%2)+" leftover.";
    } else if(result.art==="rectangle"){
      const unit=Math.min(185/result.rows,620/result.columns);
      for(let y=0;y<result.rows;y++)for(let x=0;x<result.columns;x++){
        const pair=result.rows%2===0?Math.floor(y/2):y===result.rows-1?Math.floor(x/2):Math.floor(y/2);
        ctx.fillStyle=y===result.rows-1&&x===result.columns-1&&result.rows%2&&result.columns%2?"#f6bb6b":(pair%2?"#72b8ef":"#63d4c8");
        ctx.fillRect(50+x*unit,36+y*unit,Math.max(1,unit-2),Math.max(1,unit-2));
      }
      label=result.rows+" rows by "+result.columns+" columns, "+result.rows*result.columns+" unit cells.";
    } else {
      for(let i=0;i<result.count;i++){
        ctx.save();ctx.translate(360,130);ctx.rotate(i*Math.PI*2/result.count);
        ctx.fillStyle=i%2?"#e9b478":"#f5cf94";
        ctx.beginPath();ctx.ellipse(67,0,34,Math.min(16,90/result.count),0,0,Math.PI*2);ctx.fill();ctx.restore();
      }
      ctx.fillStyle="#7b4d30";ctx.beginPath();ctx.arc(360,130,32,0,Math.PI*2);ctx.fill();
      label="Idealised flower with "+result.count+" petals.";
    }
    canvas.setAttribute("aria-label",label);
    return canvas;
  }

  let audio=null;
  function stopAudio(){
    if(audio){audio.close();audio=null;}
  }
  function soundControl(values){
    const button=make("button","Play rhythm");
    button.type="button";
    button.onclick=()=>{
      if(audio){stopAudio();button.textContent="Play rhythm";return;}
      try{
        const context=new AudioContext();
        audio=context;
        button.textContent="Stop rhythm";
        let start=context.currentTime+.03;
        values.forEach(beat=>{
          const tone=context.createOscillator(), level=context.createGain();
          tone.frequency.value=beat===1?580:370;
          level.gain.setValueAtTime(.05,start);
          const finish=start+.18*beat;
          level.gain.exponentialRampToValueAtTime(.001,finish);
          tone.connect(level).connect(context.destination);
          tone.start(start);tone.stop(finish);
          start=finish+.02;
        });
        setTimeout(()=>{if(audio===context)stopAudio();button.textContent="Play rhythm";},Math.ceil((start-context.currentTime)*1000)+80);
      }catch{button.textContent="Audio unavailable";}
    };
    return button;
  }
  function present(data){
    if(data.art)return illustration(data);
    if(data.sound)return soundControl(data.sound);
    if(data.labels){
      const holder=make("div"), tbl=make("table");
      holder.className="square-table";
      const head=tbl.createTHead().insertRow();
      data.labels.forEach(name=>{const th=make("th",name);th.scope="col";head.append(th);});
      const body=tbl.createTBody();
      data.rows.forEach(values=>{const r=body.insertRow();values.forEach(value=>r.insertCell().textContent=String(value));});
      holder.append(tbl);
      return holder;
    }
    const box=make("div");
    box.append(make("h3",data.heading),make("p",data.detail));
    return box;
  }

  const chooser=make("select"), heading=make("h2"), instructions=make("p"), form=make("form"), output=make("div");
  const label=make("label","Choose an experiment");
  label.append(chooser);
  output.setAttribute("aria-live","polite");
  factories.forEach(([name],i)=>{const item=make("option",name);item.value=i;chooser.append(item);});
  root.append(label,heading,instructions,form,output);
  function open(){
    stopAudio();
    const [name,help,fields,compute]=factories[Number(chooser.value)];
    heading.textContent=name;instructions.textContent=help;
    const controls=fields.map(field=>{
      const label=make("label",field.label), control=make(field.choices?"select":"input");
      if(field.choices){
        field.choices.forEach(([value,name])=>{const option=make("option",name);option.value=value;control.append(option);});
      }else{
        control.type=field.min===undefined?"text":"number";
        if(field.min!==undefined){control.min=field.min;control.max=field.max;control.step=1;}
        control.maxLength=240;control.value=field.value;
      }
      label.append(control);
      return [label,control];
    });
    const run=make("button","Run experiment");
    run.type="submit";
    form.replaceChildren(...controls.map(([label])=>label),run);
    form.onsubmit=event=>{
      event.preventDefault();
      stopAudio();
      try{
        const inputs=controls.map(([,field])=>field.type==="number"?field.valueAsNumber:field.value);
        output.replaceChildren(...compute(...inputs).map(present));
      }catch(error){output.replaceChildren(make("p",error.message));}
    };
    form.requestSubmit();
  }
  const chosen=Number(new URLSearchParams(location.search).get("lab"));
  if(Number.isInteger(chosen)&&chosen>=1&&chosen<=factories.length)chooser.value=chosen-1;
  chooser.onchange=open;
  window.addEventListener("pagehide",stopAudio);
  open();
})();
