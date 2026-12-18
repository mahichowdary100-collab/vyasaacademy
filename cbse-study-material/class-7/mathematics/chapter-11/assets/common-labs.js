(() => {
  "use strict";
  const M=window.VyasaCommonGround;
  const definition=[
    ["Factor and Multiple Discovery Museum","Compare factors, repeated multiples and exact divisibility.",["Number","Divisor to test"],["36","9"],"4"],
    ["Prime Number Discovery Centre","Classify a number and locate primes up to an adjustable limit.",["Number","Sieve limit"],["49","100"],"7"],
    ["Prime Factor Tree Studio","Try different first branches and compare their prime leaves.",["Root number","First proper factor"],["90","3"],"4"],
    ["Prime Division Machine","Divide by a prime at each step until the quotient reaches 1.",["Starting number"],["180"],"5"],
    ["Factor Construction Laboratory","Select available prime copies. Every selected product divides the original.",["Starting number","Prime copy list"],["840","2,2,7"],"28"],
    ["Largest Square Tile Architecture Studio","Fit whole squares over a rectangular floor.",["Length","Width","Tile side"],["84","108","12"],"12"],
    ["Equal Packaging Research Centre","Find the greatest equal bag weight and show all leftovers.",["Separate amounts","Bag size"],["84,108","12"],"12"],
    ["Jump Jackpot Number-Line Arena","Choose a constant jump and try to land on every treasure.",["Treasure positions","Jump size"],["28,42","14"],"14"],
    ["HCF Research Laboratory","Compare common-factor listings with minimum prime counts.",["Two to six inputs"],["24,36,60"],"12"],
    ["LCM Synchronisation Laboratory","Track repeating events that begin together.",["Event periods","Start reading"],["6,8","0"],"24"],
    ["Prime Factor Comparison Studio","Compare the number of copies, including zero for an absent prime.",["Inputs"],["45,75"],"15"],
    ["Simultaneous HCF and LCM Machine","Compare the common-divisor and any-divisor ladders.",["Inputs"],["84,180"],"12"],
    ["Patterns and Conjectures Research Centre","Investigate generalisations and discover counterexamples.",["First","Second","Scale"],["8","10","3"],"2"],
    ["HCF–LCM Relationship Laboratory","Verify a theorem for two numbers and explore the three-number case.",["Known input","HCF","LCM"],["24","12","72"],"36"]
  ];
  const storage="vyasa:class7:common-ground:labs";
  const read=()=>{try{return JSON.parse(localStorage.getItem(storage))||{};}catch{return {};}};
  const save=data=>{try{localStorage.setItem(storage,JSON.stringify(data));}catch{}};
  const e=(tag,text="",attrs={})=>Object.assign(document.createElement(tag),{textContent:text,...attrs});
  const action=(text,fn)=>{const b=e("button",text,{type:"button"});b.addEventListener("click",fn);return b;};
  function label(text,input){const out=e("label",text+" ");out.append(input);return out;}
  function selector(options){const node=e("select");options.forEach((name,i)=>node.add(new Option(name,i)));return node;}
  function table(headers,rows){
    const shell=e("div","",{className:"square-table"}),node=e("table"),head=node.createTHead().insertRow();
    for(const h of headers)head.append(e("th",h,{scope:"col"}));
    const body=node.createTBody();
    for(const row of rows){const tr=body.insertRow();for(const value of row)tr.insertCell().textContent=String(value);}
    shell.append(node);return shell;
  }
  function parse(text){return text.split(",").map(x=>M.positive(x));}
  function chart(kind,values,extra){
    const canvas=e("canvas","",{width:900,height:310,className:"integer-canvas"}),ctx=canvas.getContext("2d");
    ctx.fillStyle="#142d46";ctx.fillRect(0,0,900,310);
    ctx.font="23px system-ui";ctx.fillStyle="#f5fbff";ctx.textAlign="center";
    if(kind==="tiles") {
      const [w,h,d]=values.map(Number),scale=Math.min(770/w,228/h),ww=w*scale,hh=h*scale,x=(900-ww)/2,y=34;
      ctx.fillStyle=extra?"#1e7d7b":"#98753f";ctx.fillRect(x,y,ww,hh);
      ctx.strokeStyle="#d8f5ef";ctx.lineWidth=1;
      if(w/d<=70&&h/d<=70){
        for(let i=d;i<w;i+=d){ctx.beginPath();ctx.moveTo(x+i*scale,y);ctx.lineTo(x+i*scale,y+hh);ctx.stroke();}
        for(let i=d;i<h;i+=d){ctx.beginPath();ctx.moveTo(x,y+i*scale);ctx.lineTo(x+ww,y+i*scale);ctx.stroke();}
      }
      ctx.strokeRect(x,y,ww,hh);
      ctx.fillStyle="white";ctx.fillText(w+" × "+h+" with choice "+d,450,294);
      canvas.setAttribute("aria-label","Floor measures "+w+" by "+h+". Tile side "+d+(extra?", fits exactly.":", leaves a remainder."));
    } else {
      const last=Math.max(...values.map(Number)),x=n=>55+790*Number(n)/last;
      const step=Number(extra);ctx.strokeStyle="#c2e0f3";ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(55,180);ctx.lineTo(845,180);ctx.stroke();
      const shown=last/step;
      for(let i=0;i<=Math.min(45,Math.floor(shown));i++){
        const nx=x(step*i);
        ctx.fillStyle="#75d6c7";ctx.fillRect(nx-2,168,4,24);
      }
      ctx.fillStyle="#ffd07a";
      values.forEach((position,i)=>{
        const nx=x(position),y=110-34*(i%2);
        ctx.beginPath();ctx.arc(nx,180,8,0,2*Math.PI);ctx.fill();
        ctx.fillText(String(position),nx,y);
      });
      ctx.fillText("0",55,220);
      ctx.fillStyle="white";ctx.fillText("Jump "+step+(shown>45?" · first 45 jumps shown":""),450,276);
      canvas.setAttribute("aria-label","Number line from zero to "+last+", jump "+step+", targets "+values.join(", ")+".");
    }
    canvas.setAttribute("role","img");
    return canvas;
  }
  function treeList(tree){
    const li=e("li",String(tree.value));
    if(tree.left){const ul=e("ul");ul.append(treeList(tree.left),treeList(tree.right));li.append(ul);}
    return li;
  }
  function mount(host,id,mission=-1){
    const [title,goal,labels,initial,target]=definition[id-1];
    const controls=e("div","",{className:"integer-controls"});
    const commands=e("div","",{className:"integer-controls"});
    const panel=e("div"),status=e("p"),score=e("p"),instruction=e("p");
    status.setAttribute("role","status");score.setAttribute("role","status");
    const fields=labels.map((labelText,i)=>{
      const input=e("input","",{type:"text",value:initial[i],spellcheck:false,autocomplete:"off",maxLength:95,inputMode:initial[i].includes(",")?"text":"numeric"});
      controls.append(label(labelText,input));return input;
    });
    const prediction=e("input","",{type:"text",inputMode:"numeric",maxLength:40,autocomplete:"off",placeholder:"Positive whole number"});
    const predictionLabel=label("Your prediction",prediction);predictionLabel.hidden=true;
    let trial=false,step=0,branches=[];
    const mode=id===13?selector(["Consecutive pairs","Scaling","Two-number identity counterexample"]):null;
    if(mode)controls.append(label("Investigation",mode));
    function preset(){fields.forEach((field,i)=>field.value=initial[i]);if(mode)mode.value="0";step=0;branches=[];}
    function output(value,reason){status.textContent="Result: "+value;instruction.textContent=reason;}
    function run(){
      panel.replaceChildren();instruction.textContent="";
      try {
        const list=()=>parse(fields[0].value),value=i=>M.positive(fields[i].value);
        if(id===1){
          const [n,d]=[value(0),value(1)],parts=M.factors(n);
          panel.append(table(["Factors","First five multiples","Remainder"],[[parts.join(", "),[1n,2n,3n,4n,5n].map(k=>n*k).join(", "),n%d]]));
          output(n/d,n%d===0n?d+" divides "+n+" exactly. The displayed quotient is a complementary factor.":"The division leaves remainder "+n%d+". The displayed whole quotient cannot verify divisibility.");
        } else if(id===2){
          const n=value(0),limit=Number(M.positive(fields[1].value,500n)),primes=[];
          const marked=Array(limit+1).fill(false);
          for(let j=2;j<=limit;j++)if(!marked[j]){primes.push(j);for(let k=j*j;k<=limit;k+=j)marked[k]=true;}
          panel.append(e("p",primes.join(", ")));
          const factor=M.primeFactors(n)[0];
          output(factor||1n,n===1n?"1 is neither prime nor composite.":M.isPrime(n)?"Prime: there are only two positive divisors.":"Composite: the displayed result is its smallest prime divisor.");
        } else if(id===3){
          const n=value(0),d=value(1),tree=M.factorTree(n,d),ul=e("ul");
          ul.append(treeList(tree));panel.append(ul);
          const primes=M.primeFactors(n);
          const current=M.format(primes);
          if(!branches.some(row=>row[0]===d))branches.push([d,current]);
          panel.append(table(["First split","Prime leaves"],branches));
          output(primes.length,"The leaves are prime and their product still equals "+n+". Each valid first split gives the same prime inventory.");
        } else if(id===4){
          const n=value(0),rows=M.division(n);
          panel.append(table(["Dividend","Prime divisor","Quotient"],rows.slice(0,step||rows.length).map(r=>[r.before,r.divisor,r.after])));
          output(rows.length,rows.length?"Each exact division records one prime copy. Stop at 1.":"The unit has no prime factors.");
        } else if(id===5){
          const n=value(0),parts=M.primeFactors(n),copies=parse(fields[1].value);
          for(const prime of copies){const index=parts.indexOf(prime);if(index<0)throw new Error("There are not enough copies of "+prime+" in the original number.");parts.splice(index,1);}
          const answer=copies.reduce((a,b)=>a*b,1n);
          panel.append(table(["Chosen primes","Unused primes"],[[copies.join(" × "),M.format(parts)]]));
          output(answer,"The remaining prime copies make the complementary factor "+n/answer+". Include 1 by choosing zero copies in the general rule.");
        } else if(id===6||id===7){
          const values=id===6?[value(0),value(1)]:list(),size=value(id===6?2:1);
          const result=M.allocate(values,size),maximum=M.hcf(values);
          if(id===6)panel.append(chart("tiles",[...values,size],result.exact));
          panel.append(table(["Original","Whole portions","Remainder"],values.map((n,i)=>[n,result.counts[i],result.remainder[i]])));
          output(maximum,(result.exact?"The selected size fits exactly. ":"The selected size leaves a remainder. ")+"The greatest possible size is the HCF.");
        } else if(id===8){
          const values=list(),jump=value(1),result=M.jumps(jump,values);
          panel.append(chart("jumps",values,jump));
          panel.append(table(["Treasure","Reachable?","Whole jumps"],values.map((n,i)=>[n,result.reachable[i]?"Yes":"No",result.counts[i]])));
          output(M.hcf(values),"A jump hits a treasure exactly when its size divides the target. The longest successful jump is the HCF.");
        } else if(id===9||id===11){
          const values=list(),h=M.hcf(values),l=M.lcm(values);
          panel.append(table(["Prime","Counts in inputs","Minimum","Maximum"],M.compare(values).map(r=>[r.prime,r.counts.join(", "),r.min,r.max])));
          if(id===9)panel.append(e("p","Common factors: "+M.factors(h).join(", ")+"."));
          output(h,"Minimum prime counts produce the HCF. Maximum counts produce the LCM, "+l+".");
        } else if(id===10){
          const raw=fields[1].value.trim();
          const periods=list(),time=M.meeting(periods,raw);
          panel.append(table(["Period","First three event readings"],periods.map(p=>[p,[1n,2n,3n].map(i=>i*p+BigInt(raw)).join(", ")])));
          output(time.interval,"The first positive shared delay uses the LCM. The next joint clock reading is "+time.next+".");
        } else if(id===12){
          const values=list(),a=M.ladder(values,"hcf"),b=M.ladder(values,"lcm");
          for(const [name,col] of [["Common-divisor ladder",a],["Any-divisor ladder",b]]){
            panel.append(e("h3",name),table(["Prime","Before","After"],col.steps.map(r=>[r.divisor,r.before.join(", "),r.after.join(", ")])),e("p","Column product: "+col.product+". Final row: "+col.rest.join(", ")+"."));
          }
          output(a.product,"Both columns start with the same inputs. The HCF ladder stops when no prime divides every entry. The LCM ladder continues until all entries are 1.");
        } else if(id===13){
          const [a,b,k]=[value(0),value(1),value(2)];
          if(mode.value==="0"){
            const distance=a>b?a-b:b-a;
            output(M.hcf([a,b]),"Their difference is "+distance+". Every common divisor also divides the difference. Try pairs one or two apart.");
          }else if(mode.value==="1"){
            const scaled=[a*k,b*k];
            panel.append(table(["Before","After"],[[a,scaled[0]],[b,scaled[1]]]));
            output(M.hcf([a,b])*k,"A common scale increases the HCF by exactly that scale. The same reasoning works prime by prime.");
          }else{
            const tuple=[a,b,k],left=M.hcf(tuple)*M.lcm(tuple),right=a*b*k;
            output(left,"The original product is "+right+". "+(left===right?"This trial agrees, but agreement of an example is not a general proof.":"The difference gives a counterexample to the three-input claim."));
          }
        } else {
          const [known,h,l]=[value(0),value(1),value(2)],candidate=M.missing(known,h,l);
          panel.append(table(["Possible compatible pair"],M.pairs(h,l).map(pair=>[pair.join(", ")])));
          output(candidate??"No valid missing number",candidate===null?"A candidate from the product identity must also pass both HCF and LCM checks.":"The other input equals (HCF × LCM) ÷ known input. Its HCF and LCM both match the given pair.");
        }
      }catch(error){status.textContent=error.message;}
    }
    function challenge(){
      trial=true;preset();panel.replaceChildren();instruction.textContent="";status.textContent="";
      predictionLabel.hidden=false;prediction.value="";
      score.textContent="Predict the highlighted result for these inputs before revealing the working.";prediction.focus();
    }
    function check(){
      if(!trial){run();return;}
      try{
        if(M.positive(prediction.value)!==BigInt(target)){score.textContent="Try again. Check which mathematical quantity the objective asks for.";return;}
        const data=read();data[mission<0?"lab"+id:"mission"+mission]=true;save(data);
        trial=false;predictionLabel.hidden=true;score.textContent="Correct. Challenge completed.";run();
        host.dispatchEvent(new CustomEvent("common-lab-complete",{bubbles:true}));
      }catch(error){score.textContent=error.message;}
    }
    for(const field of [...fields,...(mode?[mode]:[])])field.addEventListener("input",()=>{
      if(trial){trial=false;predictionLabel.hidden=true;score.textContent="Settings changed. Start the challenge again to record a result.";}
      step=0;run();
    });
    if(id===4){
      commands.append(action("Next ladder step",()=>{if(trial)return;if(step===0)step=1;else step++;run();}),
        action("Show complete ladder",()=>{if(!trial){step=0;run();}}));
    }
    if(id===3)commands.append(action("Try another first divisor",()=>{
      if(trial)return;
      try{
        const factors=M.factors(fields[0].value).slice(1,-1);
        if(!factors.length)throw new Error("Choose a composite root.");
        const index=factors.findIndex(n=>String(n)===fields[1].value);
        fields[1].value=factors[(index+1)%factors.length];run();
      }catch(error){status.textContent=error.message;}
    }));
    if(id===5)commands.append(action("Empty prime selection",()=>{
      if(trial)return;fields[1].value="";panel.replaceChildren();
      output("1","The empty selection gives the unit factor. Add some available prime copies to construct a different divisor.");
    }));
    commands.append(action("Run or check",check),action("Challenge",challenge),action("Reset",()=>{
      trial=false;preset();score.textContent="";predictionLabel.hidden=true;run();
    }));
    prediction.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();check();}});
    host.replaceChildren(e("p",goal),controls,commands,predictionLabel,score,status,panel,instruction);
    if(mission<0)run();else challenge();
  }
  function master(host){
    const ids=[1,2,3,5,6,7,8,9,10,14];
    const menu=selector(ids.map(id=>definition[id-1][0]));
    const work=e("div"),status=e("p");status.setAttribute("role","status");
    const award=e("section","",{className:"integer-certificate"});
    award.append(e("h2","Vyasa Academy · Number Theory Research Certificate"),e("p","Completed all ten Finding Common Ground research missions."));
    const print=action("Print certificate",()=>{document.body.classList.add("integer-certificate-print");window.print();});
    window.addEventListener("afterprint",()=>document.body.classList.remove("integer-certificate-print"));
    const open=()=>mount(work,ids[Number(menu.value)],Number(menu.value));
    function update(){
      const saved=read(),count=ids.filter((_,i)=>saved["mission"+i]).length;
      status.textContent=count+" of 10 missions completed.";
      print.hidden=award.hidden=count!==10;
      [...menu.options].forEach((option,i)=>option.textContent=definition[ids[i]-1][0]+(saved["mission"+i]?" ✓":""));
    }
    host.append(label("Research mission",menu),action("Open mission",open),status,print,award,work);
    menu.addEventListener("change",open);host.addEventListener("common-lab-complete",update);update();
  }
  function mystery(host){
    const colors={2:["green","#247b4c"],3:["purple","#9b4086"],5:["orange","#a85505"],7:["blue","#3456a2"]};
    const input=e("input","",{type:"text",inputMode:"numeric",value:"104"});
    const out=e("p");out.setAttribute("role","status");
    const canvas=e("canvas","",{width:340,height:240,className:"integer-canvas"});
    canvas.style.maxWidth="23rem";canvas.setAttribute("role","img");
    function draw(){
      const ctx=canvas.getContext("2d");ctx.fillStyle="#f8fcff";ctx.fillRect(0,0,340,240);
      try{
        const n=M.positive(input.value,1000000n),parts=M.primeFactors(n);
        const labels=parts.length?parts.map(p=>(colors[Number(p)]||["red"])[0]+(p>7n?" "+p:"")):["gray"];
        const segments=parts.length?parts.map(p=>(colors[Number(p)]||["red","#ac322e"])[1]):["#777c85"];
        segments.forEach((color,i)=>{
          const step=2*Math.PI/segments.length;
          ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=26;
          ctx.arc(170,120,77,i*step-Math.PI/2,(i+1)*step-Math.PI/2-(segments.length>1?.035:0));ctx.stroke();
        });
        ctx.font="34px system-ui";ctx.fillStyle="#19273c";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(n),170,120);
        out.textContent=n+" = "+M.format(parts)+". Ring segments: "+labels.join(", ")+".";
        canvas.setAttribute("aria-label",out.textContent);
      }catch(error){out.textContent=error.message;canvas.setAttribute("aria-label","No valid number selected.");}
    }
    host.append(label("Number to decode",input),canvas,out);input.addEventListener("input",draw);draw();
  }
  for(const host of document.querySelectorAll("[data-common-lab]")){
    const id=Number(host.dataset.commonLab),details=host.closest("details");
    const init=()=>{if(host.dataset.ready)return;host.dataset.ready="true";if(id===15)master(host);else if(id===16)mystery(host);else mount(host,id);};
    if(!details||details.open)init();else details.addEventListener("toggle",()=>{if(details.open)init();});
  }
  function reveal(hash){const node=document.getElementById(hash.slice(1));if(node?.tagName==="DETAILS")node.open=true;}
  for(const anchor of document.querySelectorAll('a[href^="#lab-"]'))anchor.addEventListener("click",()=>reveal(anchor.hash));
  reveal(location.hash);
})();
