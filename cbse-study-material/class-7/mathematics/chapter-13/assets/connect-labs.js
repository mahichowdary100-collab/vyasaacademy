(() => {
  "use strict";
  const M=window.VyasaConnect;
  const configs=[
    ["Survey Studio","Count responses without treating a missing response as a no.",["yes","no","—","yes","yes","no"].join(", "),"5"],
    ["Fair Share Workshop","Redistribute every recorded value into equal portions.","3, 8, 10, 5, 4","6"],
    ["Compare Team Means","Compare representative results even when the samples have unequal sizes.","6, 8, 10","8","7, 9"],
    ["Median Ordering Desk","Sort the observations and choose the middle position or pair.","14, 5, 16, 8, 11","11"],
    ["Range Studio","Compare the minimum and maximum with the central values.","12, 17, 25, 14, 16","13"],
    ["Zero and Missing Values","Keep observed zeros. Enter —, NA or ? for a missing observation.","0, 8, NA, 4","4"],
    ["Outlier Investigator","Apply a change to one observation and compare both centres.","4, 5, 5, 6, 40","12","40"],
    ["Dot Plot Builder","Stack one dot per observation, including repeats.","1, 2, 2, 3, 3, 3, 5","3"],
    ["Bar Graph Builder","Read the first value from each named category.","Library,12,10\nPlayground,18,16\nClassroom,14,15","44"],
    ["Clustered Bar Studio","Compare matched categories using equal bar spacing and a shared axis.","January,25,19\nFebruary,24,17\nMarch,26,23","75"],
    ["Scale and Baseline Lab","Compare a zero-based chart with a magnified view of the same values.","Morning,45,47\nNoon,48,51\nEvening,50,52","143"],
    ["Evidence and Scope","Calculate a sample difference and state how far the evidence applies.","3, 5, 7","2","5, 7, 9"],
    ["Measurement Error Lab","Use absolute differences before averaging the errors.","15, 5, 10","1","14, 4, 9"],
    ["Missing Observation Calculator","Recover the last value from a target mean and the other readings.","4, 7, 9","12","8"]
  ];
  const key="vyasa:class7:connect:labs";
  const saved=()=>{try{return JSON.parse(localStorage.getItem(key))||{};}catch{return {};}};
  function complete(id){const x=saved();x[id]=true;try{localStorage.setItem(key,JSON.stringify(x));}catch{}}
  const e=(tag,content="",attrs={})=>Object.assign(document.createElement(tag),{textContent:content,...attrs});
  const b=(name,action)=>{const x=e("button",name,{type:"button"});x.addEventListener("click",action);return x;};
  function label(name,input){const x=e("label",name+" ");x.append(input);return x;}
  function select(options){const x=e("select");options.forEach((name,i)=>x.add(new Option(name,i)));return x;}
  function table(header,rows){
    const wrap=e("div","",{className:"square-table"}),node=e("table"),thead=node.createTHead().insertRow(),body=node.createTBody();
    header.forEach(h=>thead.append(e("th",h,{scope:"col"})));
    rows.forEach(row=>{const r=body.insertRow();row.forEach(value=>r.insertCell().textContent=String(value));});
    wrap.append(node);return wrap;
  }
  function canvas(kind,series,labels=[],crop=false){
    const node=e("canvas","",{className:"integer-canvas",width:850,height:340}),ctx=node.getContext("2d");
    const colors=["#2387a4","#a95024","#744597"];
    ctx.fillStyle="#f3f9ff";ctx.fillRect(0,0,850,340);
    ctx.fillStyle="#142d4b";ctx.font="18px system-ui";ctx.textAlign="center";
    const all=series.flat(),low=Math.min(...all),high=Math.max(...all);
    if(kind==="dots"){
      const min=low,max=Math.max(high,low+1000),X=n=>55+(n-min)/(max-min)*740;
      series.forEach((values,j)=>{
        const base=series.length===1?245:126+j*132,counts=M.frequencies(values);
        ctx.strokeStyle="#204c67";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(45,base);ctx.lineTo(810,base);ctx.stroke();
        const gap=Math.min(18,100/Math.max(1,...counts.map(p=>p[1])));
        counts.forEach(([n,count])=>{
          for(let i=0;i<count;i++){ctx.fillStyle=colors[j];ctx.beginPath();ctx.arc(X(n),base-10-i*gap,5,0,Math.PI*2);ctx.fill();}
        });
        ctx.fillStyle="#142d4b";
        const marks=counts.length<=10?counts.map(p=>p[0]):Array.from({length:6},(_,i)=>min+(max-min)*i/5);
        marks.forEach(v=>ctx.fillText(M.format(v),X(v),base+26));
      });
    }else{
      const start=crop?Math.max(0,low-1000):Math.min(0,low),bounds=M.scale(start,Math.max(high,start+1000));
      const lower=crop?start:bounds.min,upper=bounds.max;
      const Y=n=>285-(n-lower)/(upper-lower)*230,width=730/labels.length,tw=width*.65/series.length;
      ctx.strokeStyle="#a4bbca";ctx.lineWidth=1;
      for(let i=0;i<=5;i++){
        const n=lower+(upper-lower)*i/5,y=Y(n);
        ctx.beginPath();ctx.moveTo(70,y);ctx.lineTo(805,y);ctx.stroke();
        ctx.fillStyle="#142d4b";ctx.fillText(String(Math.round(n/100)/10),40,y+5);
      }
      labels.forEach((label,i)=>{
        const center=70+(i+.5)*width;
        ctx.fillStyle="#142d4b";ctx.font="15px system-ui";ctx.fillText(label,center,310,width);
        for(let j=0;j<series.length;j++){
          const n=series[j][i],left=center+(j-series.length/2)*tw,y0=Y(Math.max(0,lower)),y1=Y(n);
          ctx.fillStyle=colors[j];ctx.fillRect(left,Math.min(y0,y1),tw-3,Math.abs(y0-y1));
        }
      });
    }
    node.setAttribute("role","img");
    node.setAttribute("aria-label",(kind==="dots"?"Dot plot.":"Bar graph. "+labels.join(", "))+" Series "+series.map(v=>v.map(M.format).join(", ")).join("; ")+(crop?". Zoomed baseline.":"."));
    return node;
  }
  function mount(host,id,mission=-1){
    const [name,objective,initial,expected,initial2]=configs[id-1];
    const controls=e("div","",{className:"integer-controls"}),display=e("div"),status=e("p"),score=e("p"),explain=e("p");
    status.setAttribute("role","status");score.setAttribute("role","status");
    const raw=id>=9&&id<=11?e("textarea",initial,{rows:4}):e("input","",{type:"text",value:initial});
    raw.maxLength=700;raw.setAttribute("aria-label","Observations");
    controls.append(label(id===1?"Responses":id>=9&&id<=11?"Category, series A, series B (one row per category)":"Observations",raw));
    let second=null;
    if(initial2!==undefined){
      second=e("input","",{type:"text",value:initial2,maxLength:700,autocomplete:"off"});
      controls.append(label(id===7?"Value to remove":id===13?"Measurements":id===14?"Target mean":"Second data set",second));
    }
    const zoom=id===11?e("input","",{type:"checkbox"}):null;if(zoom)controls.append(label("Zoom vertical scale",zoom));
    const input=e("input","",{type:"text",placeholder:"Enter the exact result",autocomplete:"off",maxLength:48});
    const prediction=label("Your prediction",input);prediction.hidden=true;
    let trial=false;
    function result(value,copy){status.textContent="Result: "+value;explain.textContent=copy;}
    function describe(x){
      return table(["Count","Total","Mean","Median","Range"],[[x.count,M.format(x.total),M.fractionText(x.meanExact),M.fractionText(x.medianExact),M.format(x.range)]]);
    }
    function run(){
      display.replaceChildren();explain.textContent="";
      try{
        if(id===1){
          const values=raw.value.trim().split(/[\s,;]+/).filter(Boolean);
          const counts=values.reduce((a,v)=>{a[v.toLowerCase()]=(a[v.toLowerCase()]||0)+1;return a;},Object.create(null));
          const yes=counts.yes||0,no=counts.no||0;
          if(yes+no===0||Object.keys(counts).some(k=>!["yes","no","—","na","?","-"].includes(k)))throw new Error("Enter yes, no or — for each response.");
          display.append(table(["Yes","No","Missing"],[[yes,no,values.length-yes-no]]));
          result(yes+no,"Only yes and no are recorded responses. The unanswered slots remain missing.");return;
        }
        if(id>=9&&id<=11){
          const rows=M.parseGroups(raw.value);
          const labels=rows.map(r=>r.label),num=rows[0].values.length;
          const all=Array.from({length:num},(_,j)=>rows.map(r=>r.values[j]));
          const series=id===9?[all[0]]:all;
          display.append(canvas("bars",series,labels,zoom?.checked),table(["Category",...series.map((_,i)=>"Series "+String.fromCharCode(65+i))],rows.map(r=>[r.label,...r.values.slice(0,series.length).map(M.format)])));
          result(M.format(all[0].reduce((a,c)=>a+c,0)),zoom?.checked?"The chart is magnified for comparisons. Read the labels to avoid overestimating the relative difference.":"This is the total of the first series. Bars share a scale. Compare adjacent bars in the same category.");return;
        }
        const data=M.parseObserved(raw.value),x=M.statistics(data.values);
        if(id===3||id===12){
          const other=M.parseObserved(second.value).values,y=M.statistics(other);
          display.append(canvas("dots",[data.values,other]),describe(x),describe(y));
          if(id===3)result(M.fractionText(x.meanExact),"Divide each total by its own number of observations. The displayed answer is the first mean.");
          else result(M.fractionText(M.fraction(y.meanExact.n*x.meanExact.d-x.meanExact.n*y.meanExact.d,y.meanExact.d*x.meanExact.d)),"This is the second mean minus the first. A gap between these samples does not tell us how all individuals compare.");
        }else if(id===7){
          const removed=M.read(second.value),copy=[...data.values],index=copy.indexOf(removed);
          if(index<0||copy.length<2)throw new Error("Choose one recorded value to remove and keep at least one other value.");
          copy.splice(index,1);
          display.append(canvas("dots",[data.values,copy]),describe(x),describe(M.statistics(copy)));
          result(M.fractionText(x.meanExact),"The first table is the original sample. Compare mean and median after removing the selected observation.");
        }else if(id===13){
          const errors=M.error(data.values,M.parseObserved(second.value).values);
          display.append(table(["Absolute errors in order"],errors.sorted.map(v=>[M.format(v)])),describe(errors));
          result(M.fractionText(errors.meanExact),"Average absolute differences. This prevents positive and negative estimation errors from cancelling.");
        }else if(id===14){
          const target=M.read(second.value),n=x.count+1;
          result(M.format(target*n-x.total),"Required total "+M.format(target*n)+" minus observed total "+M.format(x.total)+". Check by recomputing the completed mean.");
        }else{
          display.append(canvas("dots",[data.values]),describe(x));
          if(id===4||id===8)result(M.fractionText(x.medianExact),"The sorted middle observation(s): "+x.pair.map(M.format).join(" and ")+".");
          else if(id===5)result(M.format(x.range),"Maximum "+M.format(x.high)+" minus minimum "+M.format(x.low)+".");
          else result(M.fractionText(x.meanExact),"Total "+M.format(x.total)+" divided by "+x.count+" observed values. Missing values: "+data.missing+".");
        }
      }catch(error){status.textContent=error.message;}
    }
    function reset(){raw.value=initial;if(second)second.value=initial2;if(zoom)zoom.checked=false;}
    function challenge(){trial=true;reset();display.replaceChildren();status.textContent="";explain.textContent="";score.textContent="Predict the result before revealing the model.";input.value="";prediction.hidden=false;input.focus();}
    function check(){
      if(!trial){run();return;}
      try{
        if(!window.VyasaBeyond.equivalent(input.value,expected)){score.textContent="Try again. Check the observations and the chosen measure.";return;}
        complete(mission<0?"lab"+id:"mission"+mission);trial=false;prediction.hidden=true;score.textContent="Correct. Challenge completed.";run();
        host.dispatchEvent(new CustomEvent("connect-complete",{bubbles:true}));
      }catch(error){score.textContent=error.message;}
    }
    for(const x of [raw,second,zoom].filter(Boolean))x.addEventListener("input",()=>{
      if(trial){trial=false;prediction.hidden=true;score.textContent="Inputs changed. Start a new challenge to record the result.";}
      run();
    });
    const buttons=e("div","",{className:"integer-controls"});
    buttons.append(b("Run or check",check),b("Challenge",challenge),b("Reset",()=>{trial=false;reset();score.textContent="";prediction.hidden=true;run();}));
    input.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();check();}});
    host.replaceChildren(e("p",objective),controls,buttons,prediction,score,status,display,explain);
    if(mission>=0)challenge();else run();
  }
  function master(host){
    const ids=[1,2,4,5,6,7,8,9,12,13], menu=select(ids.map(i=>configs[i-1][0])),work=e("div"),status=e("p");
    const award=e("section","",{className:"integer-certificate"});award.append(e("h2","Vyasa Academy · Data Research Certificate"),e("p","Completed all ten statistics research missions."));
    const print=b("Print certificate",()=>{document.body.classList.add("integer-certificate-print");window.print();});
    window.addEventListener("afterprint",()=>document.body.classList.remove("integer-certificate-print"));
    status.setAttribute("role","status");
    function update(){
      const values=saved(),count=ids.filter((_,i)=>values["mission"+i]).length;
      status.textContent=count+" of 10 missions completed.";award.hidden=print.hidden=count!==10;
      [...menu.options].forEach((o,i)=>o.textContent=configs[ids[i]-1][0]+(values["mission"+i]?" ✓":""));
    }
    const open=()=>mount(work,ids[Number(menu.value)],Number(menu.value));
    host.append(label("Research mission",menu),b("Open mission",open),status,print,award,work);
    menu.addEventListener("change",open);host.addEventListener("connect-complete",update);update();
  }
  function lock(host){
    let code="";
    const field=e("input","",{type:"text",maxLength:3,inputMode:"numeric",autocomplete:"off",pattern:"[0-9]{3}"}),log=e("ol"),status=e("p");
    status.setAttribute("role","status");
    function fresh(){
      code=Array.from({length:3},()=>Math.floor(Math.random()*10)).join("");field.value="";log.replaceChildren();status.textContent="A new original code has been set.";
    }
    function guess(){
      try{
        const {exact,misplaced}=M.checkedCode(code,field.value.trim());
        log.append(e("li",field.value+": "+exact+" correctly placed, "+misplaced+" correct but misplaced."));
        status.textContent=exact===3?"Code unlocked.":"Use the two counts to rule out possibilities. Digits may repeat.";
      }catch(error){status.textContent=error.message;}
    }
    field.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();guess();}});
    host.append(e("p","Use counts of matching digits to deduce a fresh code."),label("Three-digit guess",field),b("Check guess",guess),b("New practice code",fresh),log,status);fresh();
  }
  for(const host of document.querySelectorAll("[data-connect-lab]")){
    const id=Number(host.dataset.connectLab),box=host.closest("details");
    const init=()=>{if(host.dataset.ready)return;host.dataset.ready="true";if(id===15)master(host);else if(id===16)lock(host);else mount(host,id);};
    if(!box||box.open)init();else box.addEventListener("toggle",()=>{if(box.open)init();});
  }
  function reveal(hash){const target=document.getElementById(hash.slice(1));if(target?.tagName==="DETAILS")target.open=true;}
  for(const a of document.querySelectorAll('a[href^="#lab-"]'))a.addEventListener("click",()=>reveal(a.hash));
  reveal(location.hash);
})();
