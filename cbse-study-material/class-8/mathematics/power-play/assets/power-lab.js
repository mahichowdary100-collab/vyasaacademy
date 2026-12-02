(() => {
  "use strict";
  const M=window.VyasaPowerMath, reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const intFormat=new Intl.NumberFormat("en-IN",{maximumFractionDigits:0});
  const small=new Intl.NumberFormat("en-IN",{maximumSignificantDigits:5});
  const scoreKey="vyasa:class8:power-play:labs";
  let completed=[];
  try { const saved=JSON.parse(localStorage.getItem(scoreKey)); if(Array.isArray(saved))completed=saved; } catch { /* Storage is optional. */ }
  function graphic(canvas) {
    if(!canvas)return null;
    const w=canvas.clientWidth,h=canvas.clientHeight,ctx=canvas.getContext("2d");
    if(!w||!h||!ctx)return null;
    const dpr=Math.min(2,devicePixelRatio||1), width=Math.round(w*dpr), height=Math.round(h*dpr);
    if(canvas.width!==width)canvas.width=width;
    if(canvas.height!==height)canvas.height=height;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.font="13px system-ui";
    return {ctx,w,h};
  }
  function graph(canvas,rows,series,log,through=Infinity) {
    const stage=graphic(canvas);
    if(!stage)return;
    const {ctx,w,h}=stage;
    const left=50,right=w-13,bottom=h-36,top=19;
    const values=rows.flatMap(row=>series.map(([key])=>row[key]));
    const mapped=log?values.filter(x=>x>0).map(Math.log10):values;
    const lo=log?(mapped.length?Math.floor(Math.min(...mapped)):0):0;
    const hi=log?Math.max(lo+1,Math.ceil(Math.max(...mapped))):Math.max(1,...mapped);
    const Y=v=>bottom-(v-lo)/(hi-lo)*(bottom-top);
    const X=i=>left+(right-left)*i/Math.max(1,rows.length-1);
    ctx.strokeStyle="#ced9ef";ctx.fillStyle="#28385d";
    ctx.font="11px system-ui";
    for(let i=0;i<=4;i++){
      const v=lo+(hi-lo)*i/4,y=Y(v);
      ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();
      ctx.textAlign="right";ctx.fillText(log?"10^"+v.toFixed(1):small.format(v),left-5,y+3);
    }
    ctx.textAlign="center";
    ctx.fillText("Stage 0",left,bottom+20);
    ctx.fillText(String(rows.at(-1).n),right-1,bottom+20);
    for(const [key,color] of series){
      ctx.strokeStyle=color;ctx.lineWidth=2.6;ctx.beginPath();let began=false;
      for(const row of rows){
        if(row.n>through)break;
        const value=row[key]; if(log && value<=0){began=false;continue;}
        const x=X(row.n),y=Y(log?Math.log10(value):value);
        if(began)ctx.lineTo(x,y);else ctx.moveTo(x,y);
        began=true;
      }
      ctx.stroke();
    }
  }
  function table(host, headers, rows) {
    if(!host)return;
    const element=document.createElement("table");
    const head=element.createTHead().insertRow();
    for(const name of headers){const th=document.createElement("th");th.scope="col";th.textContent=name;head.append(th);}
    const body=element.createTBody();
    for(const row of rows){const tr=body.insertRow();for(const item of row)tr.insertCell().textContent=item;}
    host.replaceChildren(element);
  }
  function exact(value){
    if(value.d===1n)return intFormat.format(value.n);
    return M.show(value)+" ≈ "+M.approximation(value).split(" (")[0];
  }
  function blocks(canvas,count,label,paper=false){
    const stage=graphic(canvas);if(!stage)return;
    const {ctx,w,h}=stage;
    const n=Math.min(count,12), depth=Math.min(47,w*.13), left=w*.2,right=w*.75,y=h*.75, step=Math.min(12,h*.055);
    const shade=paper?["#d9e7f0","#f8f3df","#8faec0"]:["#153960","#63a9b8","#30869b"];
    function polygon(points,color){ctx.beginPath();points.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle="#16385d55";ctx.stroke();}
    for(let i=0;i<n;i++){
      const q=y-i*step;
      polygon([[left,q],[right,q],[right+depth,q-depth*.55],[left+depth,q-depth*.55]],shade[1]);
      polygon([[left,q],[right,q],[right,q+step*.76],[left,q+step*.76]],shade[0]);
      polygon([[right,q],[right+depth,q-depth*.55],[right+depth,q-depth*.55+step*.76],[right,q+step*.76]],shade[2]);
    }
    ctx.textAlign="center";ctx.fillStyle="#1e3659";ctx.fillText(label,w/2,Math.min(h-12,y+36));
  }
  const handlers={
    fold(c){
      const n=c.num("n",0,50,true), model=M.folding(c.val("mm"),n);
      const factor={mm:1n,m:1000n,km:1000000n}[c.val("unit")];
      const want=BigInt(c.val("compare"));
      const reached=model.mm.n>=want*model.mm.d;
      c.result(n+" folds · "+intFormat.format(model.layers)+" layers · "+exact(M.divide(model.mm,M.fraction(factor)))+" "+c.val("unit")+". The theoretical stack is "+(reached?"at or above":"below")+" the selected reference.");
      blocks(c.canvas,Number(model.layers),n+" ideal folds · "+(n>3?"symbolic layers":"layers shown"),true);
      const smallGraph=c.canvas?.parentNode.querySelector("[data-fold-graph]");
      if(smallGraph){
        const rows=Array.from({length:n+1},(_,i)=>({n:i,y:2**i*Number(model.mm.n)/Number(model.mm.d)/2**n/Number(factor)}));
        graph(smallGraph,rows,[["y","#3560b8"]],false);
      }
    },
    build(c){
      const n=c.num("n",1,20,true), a=M.rational(c.val("base")), value=M.power(a,n);
      const factors=Array(Math.min(n,6)).fill("("+M.show(a)+")").join(" × ");
      c.result(factors+(n>6?" × …":"")+" · "+n+" factors. Exact value: "+M.show(value)+".");
      blocks(c.canvas,n,n+" factors · "+(n>12?"symbolic stack":"one tile per factor"));
    },
    laws(c){
      const a=M.rational(c.val("a")), b=M.rational(c.val("b")), m=c.num("m",-8,8,true), n=c.num("n",-8,8,true);
      const law=c.val("law");let left,right,rule;
      if(law==="product"){left=M.multiply(M.power(a,m),M.power(a,n));right=M.power(a,m+n);rule="Join equal factors: "+m+" + "+n+" = "+(m+n)+".";}
      if(law==="quotient"){left=M.divide(M.power(a,m),M.power(a,n));right=M.power(a,m-n);rule="Cancel repeated factors: "+m+" − ("+n+") = "+(m-n)+".";}
      if(law==="nested"){left=M.power(M.power(a,m),n);right=M.power(a,m*n);rule="Use "+n+" groups of "+m+" factors if the exponents are positive. The resulting exponent is "+(m*n)+".";}
      if(law==="sameProduct"){left=M.multiply(M.power(a,n),M.power(b,n));right=M.power(M.multiply(a,b),n);rule="Pair corresponding factors and keep exponent "+n+".";}
      if(law==="sameQuotient"){left=M.divide(M.power(a,n),M.power(b,n));right=M.power(M.divide(a,b),n);rule="Divide the two bases and keep exponent "+n+".";}
      if(law==="zero"){left=M.divide(M.power(a,3),M.power(a,3));right=M.power(a,0);rule="Equal nonzero powers cancel completely.";}
      if(law==="negative"){const e=Math.abs(n)||1;left=M.power(a,-e);right=M.divide(M.fraction(1n),M.power(a,e));rule="The negative exponent gives a reciprocal, with nonzero base.";}
      if(left.n!==right.n||left.d!==right.d)throw new Error("These operations do not agree.");
      table(c.table,["Left value","Transformed value"],[[M.show(left),M.show(right)]]);
      c.result(rule+" Both sides agree.");
    },
    factors(c){
      const n=c.num("n",1,1000000,true);
      const all=window.VyasaChapterFactorTools.primeFactors(n), entries=all.slice(0,c.state.reveal);
      let quotient=n;
      const tree=c.form.querySelector("[data-tree]");
      tree.replaceChildren();
      for(const p of entries){
        const li=document.createElement("li");
        li.textContent=quotient+" = "+p+" × "+quotient/p;
        tree.append(li);quotient/=p;
      }
      const count=new Map();
      all.forEach(p=>count.set(p,(count.get(p)||0)+1));
      const groups=[...count].map(([p,k])=>p+"^"+k).join(" × ")||"1";
      c.result(quotient!==1?"Remaining quotient: "+quotient+". Reveal another prime factor.":groups+". "+
        ([...count.values()].every(k=>k%2===0)?"Perfect square.":"Not a perfect square.")+" "+
        ([...count.values()].every(k=>k%3===0)?"Perfect cube.":"Not a perfect cube."));
    },
    reciprocal(c){
      const base=M.rational(c.val("base")), n=c.num("n",-5,5,true);
      const current=M.power(base,n), rows=Array.from({length:11},(_,i)=>({k:i-5,value:M.power(base,i-5)}));
      table(c.table,["Exponent","Exact fraction or integer","Decimal"],rows.map(({k,value})=>[k,M.show(value),M.approximation(value)]));
      const stage=graphic(c.canvas);
      if(stage){
        const {ctx,w,h}=stage,numeric=rows.map(({value})=>Number(value.n)/Number(value.d));
        const lo=Math.min(0,...numeric),hi=Math.max(1,...numeric);
        if(Number.isFinite(hi)&&Number.isFinite(lo)){
          const x=v=>25+(v-lo)/(hi-lo)*(w-50);
          ctx.strokeStyle="#5e73a5";ctx.beginPath();ctx.moveTo(25,h*.52);ctx.lineTo(w-25,h*.52);ctx.stroke();
          numeric.forEach((v,i)=>{ctx.fillStyle=i===n+5?"#bb6d16":"#3555a4";ctx.beginPath();ctx.arc(x(v),h*.52,i===n+5?6:3,0,Math.PI*2);ctx.fill();});
        }
      }
      c.result("Exact value at exponent "+n+": "+M.show(current)+". Going down one rung divides by the nonzero base.");
    },
    sign(c){
      const n=c.num("n",-8,8,true), b=c.num("base",-12,12,true), outside=b<0&&c.val("brackets")==="outside";
      let value,sign;
      try{
        value=M.power(M.fraction(BigInt(outside?-b:b)),n);
        if(outside)value=M.fraction(-value.n,value.d);
        sign=value.n===0n?"zero":value.n<0n?"negative":"positive";
      }catch{sign="undefined";}
      c.result(c.state.checked?(c.val("prediction")===sign?"Correct. ":"Try again. ")+"The value is "+sign+(value?" ("+M.show(value)+").":". Use a nonzero base for exponent zero or below."):"Choose a sign, then check your prediction.");
    },
    scientific(c){
      const x=M.scientific(c.val("value")), compare=M.compareDecimal(c.val("value"),c.val("compare"));
      c.result((x.exponent===null?"Zero is written separately.":x.coefficient+" × 10^"+x.exponent+". Ordinary form: "+x.ordinary+".")+" The first input is "+(compare===0?"equal to":compare<0?"less than":"greater than")+" the second.");
    },

    pond(c){
      const start=c.num("start",.01,500), factor=c.num("factor",.1,5), n=c.num("days",0,24,true), capacity=c.num("capacity",1,10000);
      const rows=M.growth(start,0,factor,n).map(row=>({n:row.n,uncapped:row.exponential,filled:Math.min(capacity,row.exponential)}));
      const last=rows.at(-1),half=rows.find(row=>row.filled>=capacity/2)?.n,full=rows.find(row=>row.filled>=capacity)?.n;
      c.result("Day "+n+": occupied "+small.format(last.filled)+" m², remaining "+small.format(capacity-last.filled)+" m². Uncapped "+small.format(last.uncapped)+" m². First at least half: "+(half??"outside range")+". First full: "+(full??"outside range")+".");
      table(c.table,["Day","Uncapped m²","Occupied m²","Remaining m²"],rows.map(row=>[row.n,small.format(row.uncapped),small.format(row.filled),small.format(capacity-row.filled)]));
      graph(c.canvas,rows,[["uncapped","#5546b5"],["filled","#007c68"]],false);
    },
    choices(c){
      const kind=c.val("kind"), choices=c.num("choices",1,26,true), slots=c.num("slots",1,15,true), third=c.num("third",1,15,true), repeating=c.val("repeat")==="yes";
      let factors,count;
      if(kind==="clothes"||kind==="menu"){
        factors=[choices,slots,third];count=BigInt(choices*slots*third);
      }else{
        if((kind==="code"||kind==="number")&&choices>10)throw new RangeError("Decimal digits offer at most 10 symbols.");
        factors=Array.from({length:slots},(_,i)=>Math.max(0,choices-(repeating?0:i)));
        if(kind==="number")factors[0]=Math.max(0,choices-1);
        count=factors.reduce((value,options)=>value*BigInt(options),1n);
        if(kind!=="number")count=M.combinations(choices,slots,repeating);
      }
      c.result(factors.join(" × ")+" = "+intFormat.format(count)+" possible "+(kind==="number"?"numbers":"ordered outcomes")+
        ((kind!=="clothes"&&kind!=="menu"&&repeating&&kind!=="number")?" ("+choices+"^"+slots+").":"."));
      const stage=graphic(c.canvas);if(!stage)return;
      const {ctx,w,h}=stage;
      const options=Math.min(6,factors[0]);
      ctx.fillStyle="#263966";ctx.textAlign="center";ctx.fillText("Start",w*.18,h*.5);
      ctx.strokeStyle="#5877bf";
      for(let i=0;i<options;i++){
        const y=(i+1)*h/(options+1);
        ctx.beginPath();ctx.moveTo(w*.22,h*.5);ctx.lineTo(w*.74,y);ctx.stroke();
        ctx.fillText("Option "+(i+1),w*.84,y+4);
      }
      if(factors[0]>options)ctx.fillText("… "+(factors[0]-options)+" more",w*.78,h-10);
    },
    universe(c){
      const samples=[
        [-5,15e-6,"Typical animal cell diameter"],[-4,100e-6,"Example dust grain diameter"],[-2,.01,"Model wooden cube edge"],
        [0,1.7,"Example person’s height"],[1,30,"Model building height"],[4,8849,"Mount Everest summit above sea level"],
        [7,1.2756e7,"Earth equatorial diameter"],[8,3.844e8,"Mean Earth–Moon separation"],[11,1.496e11,"Earth–Sun scale of 1 AU"],
        [13,9.46e15,"One light-year, a unit of distance"],[21,9.46e20,"Approximate Milky Way diameter"]
      ];
      const zoom=c.num("zoom",-6,21,true);
      const near=samples.reduce((best,s)=>Math.abs(Math.log10(s[1])-zoom)<Math.abs(Math.log10(best[1])-zoom)?s:best);
      const label=near[2];
      c.result("Zoom: 10^"+zoom+" metres. Nearest representative scale: "+label+" ≈ "+near[1].toExponential(3)+" m.");
      const scene=graphic(c.canvas);if(!scene)return;
      const {ctx,w,h}=scene,y=h*.47, pos=k=>24+(w-48)*(k+6)/27;
      ctx.strokeStyle="#364d81";ctx.beginPath();ctx.moveTo(24,y);ctx.lineTo(w-24,y);ctx.stroke();
      ctx.textAlign="center";
      for(const k of [-6,0,6,12,18,21]){
        ctx.fillStyle="#364d81";ctx.fillText("10^"+k,pos(k),y+25);
      }
      for(const [,value] of samples){
        ctx.fillStyle="#5079b4";ctx.beginPath();ctx.arc(pos(Math.log10(value)),y,3,0,2*Math.PI);ctx.fill();
      }
      ctx.fillStyle="#a35f17";ctx.beginPath();ctx.arc(pos(zoom),y,7,0,2*Math.PI);ctx.fill();
      ctx.fillText("Selected exponent "+zoom,w/2,y-22);
    },
    race(c){
      const start=c.num("start",0,10000),step=c.num("increment",0,10000),factor=c.num("factor",.1,10),n=c.num("stages",0,24,true);
      const rows=M.growth(start,step,factor,n),cross=rows.find(row=>row.exponential>row.linear)?.n;
      const index=Math.min(n,c.state.stage??n),last=rows[index],log=c.val("axis")==="log";
      c.result("Stage "+index+": linear "+small.format(last.linear)+", exponential "+small.format(last.exponential)+". First exponential lead: "+(cross??"outside range")+". "+(log?"Log axis omits zero values.":"Linear axis."));
      table(c.table,["Stage","Fixed addition","Fixed multiplication"],rows.slice(0,index+1).map(row=>[row.n,small.format(row.linear),small.format(row.exponential)]));
      graph(c.canvas,rows,[["linear","#3f58b6"],["exponential","#007e67"]],log,index);
    },
    detective(c){
      if(!c.state.checked){c.result("Choose your assumptions and compare the model with your prediction.");return;}
      const a=M.rational(c.val("a")), b=M.rational(c.val("b")), guess=M.rational(c.val("prediction")), scenario=c.val("model");
      if(a.n<0n||b.n<0n||guess.n<0n)throw new RangeError("Enter nonnegative assumptions and a nonnegative prediction.");
      const model=scenario==="years"?M.multiply(M.multiply(a,b),M.fraction(86400n)):
        scenario==="distance"?M.multiply(a,M.fraction(1000n)):M.multiply(a,b);
      const text={years:"days/year × years × 86,400 seconds/day",objects:"groups × objects/group",walk:"days × km/day",money:"units × simulated cost per unit",distance:"kilometres × 1000 metres/km"};
      const error=M.fraction(model.n*guess.d-guess.n*model.d,model.d*guess.d);
      c.result("Calculation: "+text[scenario]+". Model: "+exact(model)+". Your estimate is "+
        (error.n===0n?"equal to the model.":(error.n>0n?"below":"above")+" the model by "+exact(M.fraction(error.n<0n?-error.n:error.n,error.d))+".")+" The answer inherits the assumptions you chose.");
    }
  };
  document.querySelectorAll("[data-power-lab]").forEach(lab=>{
    const key=lab.dataset.powerLab, form=lab.querySelector("[data-bench]"), report=form.querySelector("[data-result]");
    const mode=lab.querySelector("[data-mode]"), guide=lab.querySelector("[data-guide]"), challenge=lab.querySelector("[data-challenge]");
    const feedback=challenge.querySelector("[data-challenge-result]"), hint=challenge.querySelector("[data-hint-text]");
    const state={reveal:1,checked:false,stage:null,timer:null};
    const c={
      state,form,canvas:form.querySelector("canvas"),table:form.querySelector("[data-table]"),
      result:message=>{if(report.textContent!==message)report.textContent=message;},
      val:name=>form.elements[name].value,
      num(name,min,max,integer=false){
        const value=form.elements[name].valueAsNumber;
        if(!Number.isFinite(value)||value<min||value>max||(integer&&!Number.isInteger(value)))throw new RangeError("Choose "+name+" from "+min+" through "+max+".");
        return value;
      }
    };
    function draw(){try{handlers[key](c);}catch(error){c.result(error.message);c.table?.replaceChildren();}}
    function pause(){clearInterval(state.timer);state.timer=null;}
    function move(delta){
      const control=form.elements.n;
      control.value=String(Math.max(Number(control.min),Math.min(Number(control.max),Number(control.value)+delta)));
      draw();
    }
    function play(){
      pause();
      if(key==="race")state.stage=0;
      if(reduced.matches){if(key==="fold")form.elements.n.value=50;else state.stage=null;draw();return;}
      state.timer=setInterval(()=>{
        if(key==="fold"){if(Number(form.elements.n.value)>=50){pause();return;}move(1);}
        else {
          if(state.stage>=Number(form.elements.stages.value)){pause();return;}
          state.stage++;draw();
        }
      },260);
    }
    function changeMode(){
      guide.hidden=mode.value!=="guide";
      challenge.hidden=mode.value!=="challenge";
      feedback.textContent=completed.includes(key)?"Challenge already completed. You can try again.":"";
    }
    function reset(){
      pause();form.reset();challenge.reset();mode.value="guide";hint.hidden=true;
      Object.assign(state,{reveal:1,stage:null,checked:false});
      changeMode();draw();
    }
    form.addEventListener("submit",event=>event.preventDefault());
    form.addEventListener("input",()=>{
      pause();state.checked=false;state.stage=null;if(key==="factors")state.reveal=1;draw();
    });
    form.querySelectorAll("[data-action]").forEach(control=>control.addEventListener("click",()=>{
      const a=control.dataset.action;
      if(a==="plus"||a==="up")move(1);
      if(a==="minus"||a==="down")move(-1);
      if(a==="play")play();
      if(a==="pause")pause();
      if(a==="split"||a==="all"){state.reveal=a==="all"?32:state.reveal+1;draw();}
      if(a==="check"){state.checked=true;draw();}
    }));
    lab.querySelector("[data-reset]").addEventListener("click",reset);
    mode.addEventListener("change",changeMode);
    challenge.querySelector("[data-hint]").addEventListener("click",()=>{hint.hidden=!hint.hidden;});
    challenge.addEventListener("submit",event=>{
      event.preventDefault();
      const correct=challenge.elements.answer.valueAsNumber===window.VyasaPowerLabAnswers[key];
      feedback.textContent=correct?"Correct. Challenge completed.":"Try the experiment again or open the hint.";
      if(correct&&!completed.includes(key)){
        completed.push(key);
        try{localStorage.setItem(scoreKey,JSON.stringify(completed));}catch{/* Progress remains in this session. */}
      }
    });
    if(c.canvas&&"ResizeObserver" in window)new ResizeObserver(draw).observe(c.canvas);
    if(c.canvas&&"IntersectionObserver" in window)new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause();}).observe(lab);
    changeMode();draw();
  });
})();
