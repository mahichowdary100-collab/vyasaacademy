(() => {
  "use strict";
  const R=window.VyasaReasoning,P=R.P;
  const N=P.parse, V=P.decimal, S=P.show, mul=P.multiply, div=P.divide;
  const colours=["#267b9c","#9c5c38","#7960a0","#258269","#a34a6c","#677845"];
  const f=x=>String(Number(x.toFixed(4)));
  const fmt=x=>x[1]===1n?S(x):S(x)+" (≈ "+f(V(x))+")";
  const sites=[["School",1,1],["Library",4,1],["Park",2,3],["Hospital",5,3],["Market",5,5],["Homes",1,5]];
  function text(ctx,string,x,y,size=22){
    if(!ctx)return;
    ctx.font="600 "+size+"px system-ui";ctx.fillStyle="#17354d";ctx.fillText(string,x,y);
  }
  function line(ctx,points,ink="#255d80",width=4){
    if(!ctx)return;
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke();
  }
  function bars(ctx,names,values){
    if(!ctx)return;
    const max=Math.max(...values.map(V),1);
    const h=270/values.length;
    names.forEach((name,i)=>{
      const y=53+i*h;
      text(ctx,name.slice(0,22),24,y+20,20);
      ctx.fillStyle=colours[i%6];ctx.fillRect(300,y,Math.min(375,375*V(values[i])/max),Math.min(26,h-5));
      text(ctx,S(values[i]).slice(0,18),305,y+h-5,16);
    });
  }
  function pie(ctx,names,value,visible=names.length,selected=-1,hide=-1){
    if(!ctx)return;
    const model=R.pie(value);let theta=-Math.PI/2;
    ctx.beginPath();ctx.arc(234,190,150,0,Math.PI*2);
    ctx.fillStyle="#e3edf5";ctx.fill();ctx.strokeStyle="#8ca7bb";ctx.lineWidth=2;ctx.stroke();
    model.parts.slice(0,visible).forEach(({fraction,angle},i)=>{
      const to=theta+Math.PI*2*V(fraction);ctx.beginPath();ctx.moveTo(234,190);
      ctx.arc(234,190,150,theta,to);ctx.closePath();
      ctx.fillStyle=colours[i%6];ctx.fill();ctx.strokeStyle=i===selected?"#172c43":"#fff";ctx.lineWidth=i===selected?6:3;ctx.stroke();theta=to;
      ctx.fillStyle=colours[i%6];ctx.fillRect(456,50+45*i,22,20);text(ctx,names[i].slice(0,19)+" · "+(i===hide?"?":S(angle)+"°"),489,68+45*i,18);
    });
  }
  const mapPoint=(x,y,zoom)=>[334+58*(x-3)*zoom,186+58*(y-3)*zoom];
  function map(ctx,a,b,zoom){
    if(!ctx)return;
    const at=(x,y)=>mapPoint(x,y,zoom);
    ctx.fillStyle="#dceccf";ctx.fillRect(65,7,600,344);
    ctx.fillStyle="#b3dcea";ctx.beginPath();ctx.ellipse(420,251,58,27,.32,0,Math.PI*2);ctx.fill();
    for(let i=1;i<=5;i++){
      line(ctx,[at(i,1),at(i,5)],"#fcfcf5",10);
      line(ctx,[at(1,i),at(5,i)],"#fcfcf5",10);
    }
    line(ctx,[at(a[1],a[2]),at(b[1],a[2]),at(b[1],b[2])],"#99562f",8);
    line(ctx,[at(a[1],a[2]),at(b[1],b[2])],"#125575",4);
    sites.forEach(([label,x,y])=>{const [u,v]=at(x,y);ctx.fillStyle="#1c4b6a";ctx.beginPath();ctx.arc(u,v,7,0,Math.PI*2);ctx.fill();text(ctx,label,u+10,v-10,20);});
    text(ctx,"Fictional grid · each step = 1 km",158,368,19);
  }
  function graph(ctx,k,x1,x2){
    if(!ctx)return;
    const xMin=Math.min(x1,x2)/2,xMax=Math.max(x1,x2)*1.6,yMax=k/xMin;
    const at=(x,y)=>[75+600*x/xMax,310-256*y/yMax];
    const curve=Array.from({length:100},(_,i)=>xMin+(xMax-xMin)*i/99).map(x=>at(x,k/x));
    line(ctx,[[75,51],[75,310],[686,310]],"#4d728e",2);
    line(ctx,curve,colours[0],5);
    for(const x of [x1,x2]){
      const [u,v]=at(x,k/x);ctx.fillStyle="#963c1c";ctx.beginPath();ctx.arc(u,v,6,0,Math.PI*2);ctx.fill();
    }
    text(ctx,"x",686,337);text(ctx,"y",39,48);text(ctx,"y = k ÷ x",453,68);
  }
  function meter(ctx,label,progress,tank=false){
    if(!ctx)return;
    text(ctx,label,63,70,26);
    const k=Math.max(0,Math.min(1,V(progress)));
    if(tank){
      ctx.strokeStyle="#244a60";ctx.lineWidth=5;ctx.strokeRect(165,112,407,212);
      ctx.fillStyle="#78b5d8";ctx.fillRect(167,322-208*k,403,208*k);
      line(ctx,[[85,150],[85,96],[250,96],[250,120]],"#74613e",13);
    }else{
      ctx.fillStyle="#d4e4ed";ctx.fillRect(60,162,630,64);
      ctx.fillStyle="#2d829f";ctx.fillRect(60,162,630*k,64);
    }
    text(ctx,f(100*k)+"% complete",63,104,18);
  }
  function triangle(ctx,angles){
    if(!ctx)return;
    const [a,b]=angles.map(x=>V(x)*Math.PI/180);
    const L=Math.sin(b)/Math.sin(a+b);
    const x=L*Math.cos(a),y=L*Math.sin(a),lo=Math.min(x,0),hi=Math.max(x,1);
    const scale=Math.min(480/(hi-lo),240/y);
    const vertices=[[130-lo*scale,310],[130+(1-lo)*scale,310],[130+(x-lo)*scale,310-y*scale]];
    ctx.beginPath();vertices.forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v));ctx.closePath();
    ctx.fillStyle="#b4ddeb";ctx.fill();ctx.strokeStyle="#184362";ctx.lineWidth=4;ctx.stroke();
    vertices.forEach(([u,v],i)=>text(ctx,"ABC"[i],u+12,v-12,22));
  }
  const challenge=[
    ["A map at 1:50,000 shows a 6 cm straight line. Give the distance in kilometres.","3","Multiply by 50,000 cm per map centimetre, then divide by 100,000 cm per kilometre."],
    ["Share 84 units in 2:3:7. How much is the greatest share?","49","Add the weights and divide 84 by their sum. Multiply one unit by 7."],
    ["A group made 24 of 60 votes. Find its sector angle in degrees.","144","Multiply the fraction 24/60 by 360°."],
    ["Six workers take eight days. How many days do twelve equal-rate workers take for the same job?","4","Keep worker-days fixed and divide 48 by 12."],
    ["Two pumps take 3 and 2 hours alone. Enter the exact combined time in hours.","6/5","Add 1/3 and 1/2 tank per hour, then invert the result."]
  ];
  const dataset={
    survey:{labels:["Bus","Walk","Cycle","Car"],angles:[120,90,60,90],problems:[
      ["Bus, Walk and Cycle have 120°, 90° and 60°. What is the missing car angle in degrees?","90","Subtract the three angles from 360°."],
      ["If the 120° Bus sector represents 24 children, find the total number of participants.","72","Divide the known count by the fraction 120/360."],
      ["What fraction of all children cycle when the Cycle sector is 60°?","1/6","Divide 60° by 360°."],
      ["What percentage walk when the Walk sector is 90°?","25","90° is one quarter of the circle."],
      ["Of 72 children, how many more take the bus than cycle?","12","Their sectors differ by 60°, or one sixth of the total."]
    ]},
    sleep:{labels:["Sleep","School","Other"],angles:[150,105,105],problems:[
      ["A sleep sector measures 150°. How many hours does it represent in a day?","10","One day is 24 hours, so each hour is 15°."],
      ["What is the fraction of a day represented by 105°?","7/24","Divide 105° by 360° and simplify."],
      ["How many more hours are in sleep than in school?","3","The angles differ by 45° and each hour is 15°."]
    ]}
  };
  for(const lab of document.querySelectorAll("[data-lab]")){
    const key=lab.dataset.lab, inputs=Object.fromEntries([...lab.querySelectorAll("[data-input]")].map(x=>[x.dataset.input,x]));
    const canvas=lab.querySelector("canvas"), ctx=canvas.getContext("2d"), output=lab.querySelector("[data-output]"), holder=lab.querySelector("[data-table]");
    const initial=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value]));
    const storage="vyasa:class8:pr2:lab:"+key;
    const value=k=>inputs[k]?.value??"";
    const get=(k,zero=false)=>{
      const val=P.positive(value(k),zero);
      if(V(val)>1e9||(!zero&&V(val)<1e-8))throw new Error("Choose a positive value between 0.00000001 and 1 billion.");
      return val;
    };
    const list=(k,min,max,zero=false)=>R.weights(value(k),min,max,zero);
    const state={step:0,index:0,selected:-1,picking:-1,frame:0};
    function tell(message){if(output.textContent!==message)output.textContent=message;}
    function table(head,rows){
      const t=document.createElement("table"), thead=t.createTHead(), row=thead.insertRow();
      for(const field of head){const th=document.createElement("th");th.scope="col";th.textContent=field;row.append(th);}
      const body=t.createTBody();
      for(const record of rows){const line=body.insertRow();for(const entry of record)line.insertCell().textContent=String(entry);}
      holder.replaceChildren(t);
    }
    function remember(){
      const settings=Object.fromEntries(Object.entries(inputs).filter(([k])=>k!=="answer").map(([k,e])=>[k,e.value]));
      try{localStorage.setItem(storage,JSON.stringify(settings));}catch{}
    }
    try{
      const saved=JSON.parse(localStorage.getItem(storage));
      for(const [k,v] of Object.entries(saved??{}))if(inputs[k]&&typeof v==="string"&&v.length<82)inputs[k].value=v;
    }catch{}
    function current(){const d=key==="pie-detect"?dataset[value("mode")]:null,qs=d?.problems??challenge;return qs[state.index%qs.length];}
    function draw(){
      ctx?.setTransform(canvas.width/750,0,0,canvas.height/380,0,0);ctx?.clearRect(0,0,750,380);holder.replaceChildren();
      const mode=value("mode");
      try{
        let message="";
        if(key==="ratios"){
          const a=get("a"),b=get("b"),t=R.add(a,b),first=div(a,t),second=div(b,t),title={fruit:"Fruit",balls:"Balls",books:"Books",coins:"Coins",shapes:"Tiles"}[mode];
          bars(ctx,[title+" A",title+" B"],[a,b]);
          message="Simplest part-to-part ratio "+P.asRatio(P.ratio(a,b))+". Parts of the whole: "+S(first)+" and "+S(second)+".";
        }else if(key==="recipe"){
          const parts=list("list",2,6).slice(0,mode==="two"?2:6), scale=div(get("b"),get("a")), amounts=parts.map(x=>mul(x,scale));
          bars(ctx,parts.map((_,i)=>"Ingredient "+(i+1)),amounts);
          table(["Ingredient","Base","Scaled"],parts.map((x,i)=>[i+1,S(x),S(amounts[i])]));
          message="Scale factor "+S(scale)+" = target servings ÷ base servings. Blend total "+S(R.add(...amounts))+".";
        }else if(key==="direct"){
          const unit=get("a"), amounts=[N(1),get("b"),get("c")], costs=amounts.map(n=>mul(n,unit));
          if(mode==="graph"&&ctx){
            const mx=Math.max(...amounts.map(V)),my=mx*V(unit);
            const point=(x,y)=>[86+550*x/mx,300-220*y/my];
            line(ctx,[[86,65],[86,300],[668,300]],"#294e6e",3);line(ctx,[point(0,0),point(mx,my)],colours[0],5);
            amounts.forEach((x,i)=>{const [u,v]=point(V(x),V(costs[i]));ctx.beginPath();ctx.arc(u,v,7,0,2*Math.PI);ctx.fillStyle=colours[2];ctx.fill();});
            text(ctx,"Quantity (items)",520,345,20);text(ctx,"Cost (rupees)",34,43,20);
          }else bars(ctx,amounts.map(x=>S(x)+" items"),costs);
          table(["Items","Cost (rupees)","Cost per item"],amounts.map((x,i)=>[S(x),S(costs[i]),fmt(unit)]));
          message="Multiply quantity by "+fmt(unit)+". Comparison factor "+S(div(amounts[2],amounts[1]))+" applies to the cost too.";
        }else if(key==="map"){
          const a=sites[Number(value("from"))],b=sites[Number(value("to"))],scale=get("a"),ground=get("b");
          if(scale[1]!==1n)throw new Error("Enter a whole-number RF denominator.");
          const direct=Math.hypot(a[1]-b[1],a[2]-b[2]),road=Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]);
          const zoom=get("zoom"), viewedRF=div(scale,zoom);
          map(ctx,a,b,V(zoom));
          const mapCm=get("c"), knownRF=R.rf(mapCm,ground);
          message=a[0]+" to "+b[0]+": "+f(direct)+" km straight (blue); "+road+" km along the street grid (orange). Virtual ruler: "+f(direct*100000/V(viewedRF))+" cm between landmarks at this zoom (effective RF 1:"+fmt(viewedRF)+").\nBase-scale calculations: "+
            S(ground)+" km × 100,000 ÷ "+S(scale)+" = "+fmt(div(P.convert(ground,"km","cm"),scale))+" map cm. "+
            S(mapCm)+" map cm × "+S(scale)+" ÷ 100,000 = "+fmt(div(mul(mapCm,scale),N(100000)))+" ground km. "+
            "RF from your pair: 1:"+S(knownRF)+".";
        }else if(key==="mixture"){
          const parts=list("list",3,4),i=V(get("a"))-1;
          if(!Number.isInteger(i)||i<0||i>=parts.length)throw new Error("Choose a whole-number ingredient position from the list.");
          const scale=div(get("b"),parts[i]),result=parts.map(p=>mul(p,scale));
          bars(ctx,parts.map((_,j)=>"Ingredient "+(j+1)),result);
          table(["Ingredient","Weight","Actual amount"],parts.map((x,j)=>[j+1,S(x),S(result[j])]));
          message="Simplified ratio "+R.simplify(parts).join(":")+". Scale factor "+S(scale)+". Total "+S(R.add(...result))+".";
        }else if(key==="distribution"){
          const parts=list("list"),{shares,scale,total}=R.distribute(parts,get("a"),mode);
          bars(ctx,parts.map((_,i)=>"Recipient "+(i+1)),shares);
          table(["Recipient","Weight","Share"],shares.map((x,i)=>[i+1,S(parts[i]),S(x)]));
          message="One ratio unit is "+S(scale)+". The shares add to "+S(total)+".";
        }else if(key==="applications"){
          const parts=list("list",3,3);
          const {shares}=R.distribute(parts,mode==="angles"?N(180):get("a"));
          if(mode==="angles"){
            triangle(ctx,shares);message="Divide 180° by the sum of weights. Angles A, B and C: "+shares.map(x=>S(x)+"°").join(", ")+".";
          }else if(mode==="sides"){
            const sorted=[...shares].sort(P.compare);
            if(P.compare(R.add(sorted[0],sorted[1]),sorted[2])<=0)throw new Error("The two shortest sides must add to more than the longest.");
            const angle=(a,b,c)=>N(String(Math.acos(Math.max(-1,Math.min(1,(V(b)**2+V(c)**2-V(a)**2)/(2*V(b)*V(c)))))*180/Math.PI));
            triangle(ctx,[angle(...shares),angle(shares[1],shares[0],shares[2]),angle(shares[2],shares[1],shares[0])]);
            message="Triangle side lengths: "+shares.map(S).join(", ")+". The sum of the two shortest sides exceeds the longest.";
          }else{
            if(shares.some(x=>x[1]!==1n))throw new Error("These weights and total do not produce whole-coin counts.");
            const coins=list("coins",3,3),totals=shares.map((x,i)=>mul(x,coins[i]));
            bars(ctx,coins.map(x=>S(x)+"-rupee coins"),shares);
            table(["Denomination","Count","Value (rupees)"],coins.map((x,i)=>[S(x),S(shares[i]),S(totals[i])]));
            message="Total money: "+S(R.add(...totals))+" rupees.";
          }
        }else if(key==="pie-build"){
          const vals=list("list",2,6,true), names=value("names").split(",").map(t=>t.trim());
          if(names.length!==vals.length||names.some(x=>!x)||new Set(names).size!==names.length)throw new Error("Enter one unique category name for each value.");
          const m=R.pie(vals), visible=mode==="steps"?Math.min(state.step,names.length):names.length;
          pie(ctx,names,vals,visible,state.selected);
          if(mode==="steps"&&ctx){
            for(let deg=0;deg<360;deg+=10){
              const a=(deg-90)*Math.PI/180;
              const at=r=>[234+r*Math.cos(a),190+r*Math.sin(a)];
              line(ctx,[at(deg%30===0?151:156),at(163)],"#3b5368",1.2);
            }
          }
          table(["Category","Count","Fraction","Percent","Angle"],m.parts.map((x,i)=>[names[i],S(vals[i]),S(x.fraction),fmt(x.percent)+"%",fmt(x.angle)+"°"]));
          message="Total "+S(m.total)+". Simplest ratio "+m.ratio.join(":")+". "+(mode==="steps"?"After "+visible+" sector(s), the cumulative angle is "+S(R.add(...m.parts.slice(0,visible).map(x=>x.angle)))+"°.":"All angles sum to 360°.");
        }else if(key==="pie-detect"){
          const d=dataset[mode];pie(ctx,d.labels,d.angles.map(N),d.labels.length,-1,mode==="survey"&&state.index%d.problems.length===0?3:-1);
          message=current()[0];
        }else if(key==="inverse"){
          const k=get("a"),x=get("b"),x2=get("c"),y=div(k,x),y2=div(k,x2);
          graph(ctx,V(k),V(x),V(x2));
          table(["x","y","Product"],[[S(x),S(y),S(k)],[S(x2),S(y2),S(k)]]);
          message="x changes by factor "+S(div(x2,x))+" and y changes by factor "+S(div(x,x2))+". The paired product stays "+S(k)+".";
        }else if(key==="workforce"){
          const job=get("a"), workers=get("b"), per=get("c");
          if(workers[1]!==1n)throw new Error("Use a whole number of workers.");
          const rate=mul(workers,per), report=R.timeline(rate,job,get("d",true));
          meter(ctx,"Fixed job progress",report.ratio);
          message="Total rate "+S(rate)+" units/day. Duration "+fmt(report.finish)+" days. Finished "+S(report.done)+" units. Remaining "+fmt(report.remaining)+" days.";
        }else if(key==="speed"){
          const distance=get("a"),speed=get("b"),report=R.timeline(speed,distance,get("c",true));
          meter(ctx,"Journey on a fixed route",report.ratio);
          table(["Speed (km/h)","Time (h)"],[div(speed,N(2)),speed,mul(speed,N(2))].map(n=>[S(n),S(div(distance,n))]));
          message="Travel time "+fmt(report.finish)+" h = "+fmt(mul(report.finish,N(60)))+" min. Distance travelled "+S(report.done)+" km.";
        }else if(key==="water"){
          const total=get("a"), people=get("b"), item=get("c"), rate=mul(people,item), report=R.timeline(rate,total,get("d",true));
          if(people[1]!==1n)throw new Error("Use a whole number of pumps or people.");
          const filling=mode==="fill";
          meter(ctx,filling?"Tank filling":"Supply used",report.ratio,filling);
          message="Combined rate "+S(rate)+" units per time unit. Full duration "+fmt(report.finish)+". "+(filling?"Tank contains "+S(report.done)+" units.":"Supply remaining "+S(report.left)+" units.");
        }else if(key==="work-rate"){
          const times=list("list"), report=R.team(times,get("a",true)),labels=report.contributions.map((_,i)=>"Worker "+(i+1));
          meter(ctx,"One shared project",report.ratio);
          table(["Worker","Solo hours","Jobs per hour","Work completed"],labels.map((t,i)=>[t,S(times[i]),S(report.rates[i]),S(report.contributions[i])]));
          message="Combined rate "+S(report.rate)+" jobs per hour. Time to finish "+fmt(report.finish)+" h. Total work done "+S(report.done)+". Time remaining "+fmt(report.remaining)+" h.";
        }else if(key==="master"){
          if(mode==="free"){
            const options=[["Ratio builder","#ratios"],["Map explorer","#map"],["Distribution lab","#distribution"],["Pie chart builder","#pie-build"],["Inverse proportion graph","#inverse"]];
            for(const [label,link] of options){const a=document.createElement("a");a.href=link;a.textContent=label;const p=document.createElement("p");p.append(a);holder.append(p);}
            message="Select a model to set your own values.";
          }else message=current()[0];
          text(ctx,mode==="free"?"Choose a workspace":"Challenge "+(state.index%challenge.length+1)+" of "+challenge.length,70,100,27);
        }
        tell(message);
      }catch(err){tell(err.message);}
    }
    function size(){
      const width=canvas.getBoundingClientRect().width, pixels=Math.min(1500,Math.round(width*Math.min(2,devicePixelRatio||1)));
      if(pixels>0&&pixels!==canvas.width){canvas.width=pixels;canvas.height=Math.round(pixels*380/750);draw();}
    }
    canvas.addEventListener("pointerup",event=>{
      const box=canvas.getBoundingClientRect(),x=(event.clientX-box.left)*750/box.width,y=(event.clientY-box.top)*380/box.height;
      if(key==="map"&&state.picking>=0){
        const nearest=sites.map(([,p,q])=>{const [u,v]=mapPoint(p,q,V(get("zoom")));return Math.hypot(u-x,v-y);});
        const i=nearest.indexOf(Math.min(...nearest));
        if(nearest[i]>28)return;
        const first=state.picking===0;
        inputs[first?"from":"to"].value=String(i);state.picking=first?1:-1;draw();remember();
        if(first)tell(output.textContent+" Select the ending landmark.");
      }
      if(key==="pie-build"){
        const r=Math.hypot(x-234,y-190);if(r>150)return;
        try{
          const {parts}=R.pie(list("list",2,6,true)),bearing=(Math.atan2(y-190,x-234)*180/Math.PI+450)%360;
          let running=0;
          state.selected=parts.findIndex(p=>{running+=V(p.angle);return bearing<running;});
          if(value("mode")==="steps")state.selected=Math.min(state.selected,state.step-1);
          draw();const part=parts[state.selected],category=value("names").split(",")[state.selected]?.trim();
          if(part)tell(output.textContent+" Selected "+category+": "+S(part.angle)+"°, "+fmt(part.percent)+"%.");
        }catch(e){tell(e.message);}
      }
    });
    function play(){
      const k=key==="work-rate"?"a":key==="speed"?"c":"d";
      const finish=key==="work-rate"?R.team(list("list"),R.zero).finish:
        key==="speed"?div(get("a"),get("b")):div(get("a"),mul(get("b"),get("c")));
      cancelAnimationFrame(state.frame);
      if(matchMedia("(prefers-reduced-motion: reduce)").matches){inputs[k].value=S(finish);draw();return;}
      const start=performance.now();
      const step=now=>{
        const fraction=Math.min(1,(now-start)/1800);
        inputs[k].value=fraction===1?S(finish):f(V(finish)*fraction);draw();
        if(fraction<1)state.frame=requestAnimationFrame(step);
      };
      state.frame=requestAnimationFrame(step);
    }
    for(const [k,e] of Object.entries(inputs))e.addEventListener("input",()=>{if(k!=="answer"&&k!=="angle"){cancelAnimationFrame(state.frame);state.step=0;state.index=0;state.selected=-1;remember();draw();}});
    for(const b of lab.querySelectorAll("[data-action]"))b.addEventListener("click",()=>{
      const action=b.dataset.action;
      try{
        if(action==="play"){play();return;}
        if(action==="locate"){state.picking=0;tell("Select the starting landmark on the map, or use the start and end lists.");return;}
        if(action==="download"){
          const a=document.createElement("a");a.href=canvas.toDataURL("image/png");a.download="vyasa-pie-chart.png";a.click();return;
        }
        if(action==="reset"){cancelAnimationFrame(state.frame);state.selected=-1;state.picking=-1;for(const [k,v] of Object.entries(initial))inputs[k].value=v;state.step=0;state.index=0;remember();}
        if(action==="place"||action==="reveal"){
          inputs.mode.value="steps";
          const m=R.pie(list("list",2,6,true));
          if(state.step>=m.parts.length){state.step=0;state.selected=-1;draw();return;}
          if(action==="place"&&P.compare(P.parse(value("angle")),m.parts[state.step].angle)!==0){
            draw();tell(output.textContent+" Try count ÷ total × 360° for the next sector. Enter a fraction if the exact angle is fractional.");return;
          }
          state.selected=state.step;state.step++;inputs.angle.value="";
        }
        if(action==="next"){state.index++;inputs.answer.value="";}
        if(action==="hint"||action==="check"){
          if(key==="master"&&value("mode")==="free"){tell("Choose Guided or Challenge to answer a question.");return;}
          const [question,answer,hint]=current();
          if(action==="hint"){tell(question+"\n"+(value("mode")==="challenge"?"Use Guided mode for a hint.":hint));return;}
          tell(question+"\n"+(P.equivalent(value("answer"),answer)?"Correct. "+hint:"Try again. "+(value("mode")==="challenge"?"Review which relationship applies.":hint)));return;
        }
        draw();
      }catch(err){tell(err.message);}
    });
    if(typeof ResizeObserver==="function")new ResizeObserver(size).observe(canvas);
    draw();
  }
})();
