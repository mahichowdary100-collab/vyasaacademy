(() => {
  "use strict";
  const S=window.VyasaSky;
  const colour={ink:"#eaf3ff",muted:"#adc0d3",line:"#55799b",gold:"#ffd87d",aqua:"#77d8df",sky:"#111f3a",moon:"#ebedf0"};
  const fmt=(n,digits=2)=>Number(n.toFixed(digits)).toString();
  const rad=x=>x*Math.PI/180;
  function label(ctx,x,y,content,fill=colour.ink,size=12){
    ctx.fillStyle=fill;ctx.font="600 "+size+"px system-ui";ctx.textAlign="center";ctx.fillText(content,x,y);
  }
  function circle(ctx,x,y,r,fill,stroke){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
  }
  function line(ctx,a,b,stroke=colour.line,width=1){
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
  }
  function paint(canvas,fn){
    const w=canvas.clientWidth;
    if(!w)return;
    const h=Math.min(345,Math.max(200,w*.47)),dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.height=h+"px";
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    ctx.scale(dpr,dpr);ctx.fillStyle=colour.sky;ctx.fillRect(0,0,w,h);fn(ctx,w,h);
  }
  function moon(ctx,x,y,r,state,flip=false){
    circle(ctx,x,y,r,"#293952");
    const right=(state.stage!=="Waning")!==flip;
    ctx.beginPath();
    for(let i=-30;i<=30;i++){
      const py=i/30*r,edge=Math.sqrt(Math.max(0,r*r-py*py)),px=x+(right?edge:-edge);
      if(i===-30)ctx.moveTo(px,y+py);else ctx.lineTo(px,y+py);
    }
    for(let i=30;i>=-30;i--){
      const py=i/30*r,edge=Math.sqrt(Math.max(0,r*r-py*py)),px=x+(right?1:-1)*edge*(1-2*state.fraction);
      ctx.lineTo(px,y+py);
    }
    ctx.closePath();ctx.fillStyle=colour.moon;
    if(state.fraction>1e-7)ctx.fill();
    circle(ctx,x,y,r,null,"#a9bad1");
  }
  function orbit(ctx,w,h,state,names=true){
    const cx=w*.35,cy=h*.49,r=Math.min(w*.20,h*.31);
    circle(ctx,cx,cy,r,null,colour.line);
    circle(ctx,w*.065,cy,Math.min(12,w*.035),colour.gold);
    circle(ctx,cx,cy,r*.24,"#448cc4");
    const angle=rad(state.angle);
    const x=cx-r*Math.cos(angle),y=cy-r*Math.sin(angle);
    circle(ctx,x,y,r*.115,"#b3c7df");
    line(ctx,[w*.085,cy-r*.39],[cx-r*.26,cy-r*.39],colour.gold,2);
    moon(ctx,w*.77,cy,r*.75,state);
    if(names){
      label(ctx,w*.09,cy+r+16,"Sun",colour.gold);
      label(ctx,cx,cy+r+16,"Orbit model");
      label(ctx,w*.77,cy+r+16,"Earth view");
    }
  }
  function solarChart(ctx,w,h,latitude,season,hour){
    const left=30,right=w-22,top=27,bottom=h-31;
    const point=(time,elevation)=>[left+(right-left)*time/24,bottom-(bottom-top)*(elevation+90)/180];
    const zero=point(0,0);
    line(ctx,zero,point(24,0),"#7797ab");
    let prev;
    for(let t=0;t<=24;t+=.25){
      const alt=S.solar(latitude,t,season).altitude,p=point(t,alt);
      if(prev)line(ctx,prev,p,alt>=0?colour.gold:colour.line,2);
      prev=p;
    }
    const dot=point(hour,S.solar(latitude,hour,season).altitude);
    circle(ctx,...dot,5,colour.aqua);
    for(const t of [0,6,12,18,24])label(ctx,point(t,0)[0],h-12,String(t),colour.muted);
    label(ctx,w/2,17,"Solar altitude through one apparent solar day");
  }
  function timeline(ctx,w,h,items){
    const left=Math.min(72,w*.20),usable=w-left-42;
    const max=Math.max(...items.map(x=>x[1]),1);
    const dy=(h-41)/items.length;
    items.forEach(([name,num],i)=>{
      const y=22+i*dy;
      label(ctx,left/2,y+17,name,colour.muted,11);
      ctx.fillStyle=i%2?colour.aqua:colour.gold;
      ctx.fillRect(left,y,usable*num/max,22);
      label(ctx,Math.min(w-19,left+usable*num/max+20),y+16,fmt(num),colour.ink,10);
    });
  }
  function starMap(ctx,w,h,result,labels,connect){
    const cx=w*.5,cy=h*.49,r=Math.min(w*.39,h*.38),position=new Map();
    circle(ctx,cx,cy,r,"#132741",colour.line);circle(ctx,cx,cy,r*.66,null,colour.line);circle(ctx,cx,cy,r*.33,null,colour.line);
    for(const body of result.stars){
      if(body.altitude<0)continue;
      const angle=rad(body.azimuth??0),distance=r*(1-body.altitude/90);
      position.set(body.name,[cx+distance*Math.sin(angle),cy-distance*Math.cos(angle)]);
    }
    if(connect)for(const [a,b] of S.lines){
      if(position.has(a)&&position.has(b))line(ctx,position.get(a),position.get(b),"#6a829d");
    }
    for(const body of result.stars){
      if(!position.has(body.name))continue;
      const [x,y]=position.get(body.name);
      circle(ctx,x,y,Math.max(1.1,3.15-body.mag*.52),colour.ink);
      if(labels&&(body.mag<=1.4||body.name==="Polaris"))label(ctx,x,y-6,body.name,colour.muted,10);
    }
    label(ctx,cx,cy-r-9,"N");label(ctx,cx+r+12,cy,"E");
    label(ctx,cx,cy+r+17,"S");label(ctx,cx-r-12,cy,"W");
    label(ctx,w*.5,h-5,"Zenith at centre · geometric horizon on outer circle",colour.muted,10);
  }
  function storage(key){
    try {const data=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(data)?data:[];}
    catch {return [];}
  }
  function persist(key,records){
    try{localStorage.setItem(key,JSON.stringify(records));return true;}
    catch{return false;}
  }
  function download(records){
    const url=URL.createObjectURL(new Blob([JSON.stringify(records,null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="celestial-observations.json";a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  for(const panel of document.querySelectorAll("[data-sky-lab]")){
    const kind=panel.dataset.skyLab, form=panel.querySelector("form"), canvas=panel.querySelector("canvas"), output=panel.querySelector("[data-reading]");
    const val=name=>form.elements.namedItem(name)?.value;
    const n=name=>Number(val(name));
    const checked=name=>form.elements.namedItem(name)?.checked??false;
    const show=(...sentences)=>{output.replaceChildren(...sentences.map(sentence=>Object.assign(document.createElement("p"),{textContent:sentence})));};
    const plot=fn=>paint(canvas,fn);
    const phaseLine=p=>p.name+" · "+p.stage+" · "+fmt(100*p.fraction,1)+"% illuminated · model age "+fmt(p.age)+" days.";
    const key="vyasa:class8:sky:"+kind;
    let angle=.28,sky3d=null,noteMessage="",sundialEvaluated=false;
    function notebook(action,record){
      const placeholder=panel.querySelector("[data-notebook]");
      if(action==="save"){
        const note=val("note").trim();
        const ok=note&&persist(key,[...storage(key),{...record,note}].slice(-60));
        noteMessage=ok?"Observation saved in this browser.":"Enter an observation and allow local storage.";
        if(ok)form.elements.namedItem("note").value="";
      }
      if(action==="clear")noteMessage=persist(key,[])?"Saved observations cleared.":"Local storage is unavailable.";
      if(action==="export"){download(storage(key));noteMessage="Observation export started.";}
      if(noteMessage)output.append(Object.assign(document.createElement("p"),{textContent:noteMessage}));
      placeholder.replaceChildren(...storage(key).map(row=>Object.assign(document.createElement("li"),{textContent:row.reference+" · "+row.note})));
    }
    function render(action=""){
      try{
        if(kind==="museum"){
          const selection=val("exhibit"),values={day:24,month:S.lunarMonth,year:S.yearDays,satellite:S.satellitePeriod(n("altitude"))};
          const units={day:"hours",month:"days",year:"days",satellite:"minutes"};
          show("Model repeat: "+fmt(values[selection])+" "+units[selection]+".",selection==="satellite"?"Circular Kepler model at "+n("altitude")+" km. Satellite location and visibility need independent orbit data.":"This duration corresponds to a repeating astronomical observation.");
          plot((c,w,h)=>timeline(c,w,h,[[units[selection],values[selection]]]));
          return;
        }
        if(kind==="rotation"){
          const hours=n("elapsed"),longitude=n("longitude"),turned=S.rotation(hours);
          const a=rad(longitude+turned),x=Math.cos(a),y=Math.sin(a),day=x>=-1e-9;
          show("Earth rotated "+fmt(turned)+"°. Model longitude "+longitude+"°. "+(Math.abs(x)<1e-9?"The city is on the day–night boundary.":day?"The city is on the lit side.":"The city is on the night side."),"The Sun direction stays fixed in this equatorial view.");
          plot((c,w,h)=>{
            const r=Math.min(w*.29,h*.35),cx=w*.5,cy=h*.5;
            circle(c,cx,cy,r,"#27456b",colour.line);
            c.beginPath();c.arc(cx,cy,r,-Math.PI/2,Math.PI/2);c.closePath();c.fillStyle="#468ab0";c.fill();
            circle(c,cx+x*r*.92,cy-y*r*.92,6,colour.gold);
            label(c,w*.82,cy-12,"Sunlight from right",colour.gold,11);
            label(c,cx,h-11,"View from above the North Pole");
          });
          return;
        }
        if(kind==="sun-path"||kind==="sundial"||kind==="seasons"||kind==="research"){
          const latitude=n("latitude"),hour=n("hour"),season=n("orbit"),sun=S.solar(latitude,hour,season);
          const direction=sun.azimuth===null?"at zenith or nadir":fmt(sun.azimuth)+"° azimuth from north";
          const base="Sun altitude "+fmt(sun.altitude)+"° · "+direction+" · daylight "+fmt(sun.daylight)+" h.";
          if(kind==="sun-path"){
            const shadow=S.shadow(n("height"),sun.altitude,sun.azimuth);
            show(base,shadow.length===null?"No direct solar shadow in this model.":"Shadow length "+fmt(shadow.length)+" m"+(shadow.azimuth===null?".":" · shadow bearing "+fmt(shadow.azimuth)+"°."),sun.sunriseAzimuth===null?"No geometric sunrise crossing today.":"Geometric sunrise bearing "+fmt(sun.sunriseAzimuth)+"°.");
          }else if(kind==="sundial"){
            const support=hour>=6&&hour<=18,theta=support?S.hourLine(latitude,hour):null;
            const available=theta!==null&&sun.altitude>0;
            const proposed=n("proposed");
            if(action==="check")sundialEvaluated=true;
            show(base,available?"Expected signed hour-line angle "+fmt(theta)+"° from the noon line.":"This horizontal polar dial comparison needs nonzero latitude, daylight and a selected hour from 6 through 18.",
              sundialEvaluated&&available?(Math.abs(proposed-theta)<=2?"Your hour line is within 2°.":"Your hour line differs by "+fmt(Math.abs(proposed-theta))+"°."): "Set the proposed hour line and check it.");
            plot((c,w,h)=>{
              const centre=[w*.5,h*.73],r=Math.min(w*.39,h*.58);
              for(let t=6;t<=18;t++){
                const a=S.hourLine(latitude,t);
                if(a===null)continue;
                const x=centre[0]+r*Math.sin(rad(a)),y=centre[1]-r*Math.cos(rad(a));
                line(c,centre,[x,y],t===12?colour.gold:colour.line,2);
                if(t%2===0)label(c,x,y-7,String(t),colour.muted,10);
              }
              line(c,centre,[centre[0]+r*Math.sin(rad(proposed)),centre[1]-r*Math.cos(rad(proposed))],colour.aqua,3);
              label(c,w*.5,h-12,"Proposed hour line in teal");
            });
            return;
          }else if(kind==="seasons"){
            const opposite=S.solar(-latitude,hour,season);
            show(base,"Opposite latitude daylight: "+fmt(opposite.daylight)+" h.",
              sun.sunriseAzimuth===null?"No ordinary sunrise crossing in this geometric model.":"Geometric sunrise bearing "+fmt(sun.sunriseAzimuth)+"° from north.");
          }else{
            const p=S.phase(n("phase"));
            show(base,phaseLine(p),"Keep latitude fixed and compare the effect of changing one control.");
            notebook(action,{reference:"Latitude "+latitude+"°, hour "+hour,latitude,hour,season,age:p.age});
          }
          plot((c,w,h)=>solarChart(c,w,h,latitude,season,hour));
          return;
        }
        if(kind==="day-compare"){
          const days=n("days"),gap=(86400-S.siderealSeconds)*days/60;
          show("Mean solar day 24 h. Sidereal day about 23 h 56 min 4 s.","After "+days+" ideal repeat cycles the difference accumulates to "+fmt(gap)+" minutes.");
          plot((c,w,h)=>timeline(c,w,h,[["Sun (h)",days*24],["Stars (h)",days*S.siderealSeconds/3600]]));
          return;
        }
        if(kind==="orbital"||kind==="phase"||kind==="diary"){
          const state=S.phase(n("phase"));
          show(phaseLine(state),kind==="phase"?"Tithi "+S.tithi(state.angle)+" · half-open 12° sectors, enrichment.":"The Moon’s sunlit hemisphere remains oriented towards the Sun in this model.");
          if(kind==="diary"){
            parseObservationDate(val("date"));
            notebook(action,{reference:val("date")+" · "+state.name,date:val("date"),fraction:state.fraction,angle:state.angle});
          }
          if(kind==="orbital")plot((c,w,h)=>orbit(c,w,h,state,checked("names")));
          else plot((c,w,h)=>{
            moon(c,w*.5,h*.48,Math.min(w*.27,h*.35),state,checked("flip"));
            label(c,w*.5,h-10,state.name+" · model view");
          });
          return;
        }
        if(kind==="month-compare"){
          const days=n("days"),stellar=360*days/S.siderealMonth,synodic=360*days/S.lunarMonth;
          show("Elapsed "+fmt(days)+" days. Relative to stars "+fmt(stellar)+"° · relative to Sun "+fmt(synodic)+"°.","Mean periods: 27.32 days sidereal and 29.53 days synodic.");
          plot((c,w,h)=>timeline(c,w,h,[["Stars (°)",stellar],["Sun (°)",synodic]]));
          return;
        }
        if(kind==="calendar"||kind==="leap"){
          const years=n("years"),model=S.calendar(years);
          if(kind==="leap"){
            if(!val("year"))throw new Error("Enter a whole Gregorian year.");
            const year=n("year"),isLeap=S.leap(year);
            if(year<1601||year>2500)throw new Error("Use a Gregorian year from 1601 to 2500.");
            show(year+(isLeap?" is a Gregorian leap year.":" is an ordinary Gregorian year."),"After "+years+" fixed 365-day years, the same calendar dates arrive about "+fmt(model.fixedDrift)+" days earlier relative to the seasons.","A complete 400-year Gregorian cycle contains 97 leap years and 146,097 days.");
            plot((c,w,h)=>timeline(c,w,h,[["Drift (d)",model.fixedDrift]]));
          }else{
            const focus=val("calendar");
            show("After "+years+" years: seasonal "+fmt(model.solar)+" days · twelve-month lunar totals "+fmt(model.lunar)+" days.","Lunar shortfall "+fmt(model.gap)+" days. "+(focus==="mixed"?"Model inserts "+model.extra+" extra month"+(model.extra===1?"":"s")+", leaving "+fmt(model.residual)+" days of residual shortfall.":focus==="lunar"?"A purely lunar calendar allows the dates to shift through the seasons.":"The solar year is the seasonal reference."));
            plot((c,w,h)=>timeline(c,w,h,[["Solar (d)",model.solar],["Lunar (d)",model.lunar],["Adjusted",model.lunar+model.extra*S.lunarMonth]]));
          }
          return;
        }
        if(kind==="calendar-india"){
          const date=val("date"),converted=S.gregorianToSaka(date);
          const civil=S.sakaToGregorian(converted.year,converted.month,converted.day);
          const state=S.phase(n("phase"));
          show(date+" corresponds to "+converted.day+" "+converted.name+" "+converted.year+" Saka. Reverse conversion "+civil+".",
            "Model elongation "+fmt(state.angle)+"° → tithi "+S.tithi(state.angle)+". This is separate from the civil conversion.");
          plot((c,w,h)=>timeline(c,w,h,[["Tithi",S.tithi(state.angle)],["Cycle",30]]));
          return;
        }
        const date=val("date"),hour=n("hour"),latitude=n("latitude"),longitude=n("longitude");
        const view=S.starView(date,hour,latitude,longitude);
        const equinox=Date.UTC(Number(date.slice(0,4)),2,20);
        const seasonalAngle=((Date.parse(date+"T00:00:00Z")-equinox)/86400000+hour/24)*360/S.yearDays;
        const localHour=((hour+longitude/15)%24+24)%24;
        const solarAltitude=S.solar(latitude,localHour,seasonalAngle).altitude;
        const labels=checked("labels"),connect=checked("lines");
        const seen=view.stars.filter(b=>b.altitude>=0).sort((a,b)=>a.mag-b.mag);
        const polaris=view.stars.find(b=>b.name==="Polaris");
        show("Local sidereal time "+fmt(view.lst)+" h · "+seen.length+" catalogue stars above the geometric horizon.",
          "Bright examples: "+(seen.slice(0,4).map(b=>b.name+" "+fmt(b.altitude)+"° high").join(", ")||"none in the small catalogue")+".",
          "Approximate solar altitude: "+fmt(solarAltitude)+"°. "+(solarAltitude>=0?"Daylight hides many stars shown in the geometric map.":"A star above the horizon may still be obscured by twilight or local conditions."),
          "Polaris altitude "+fmt(polaris.altitude)+"°. The north celestial pole is at your geographic latitude above the north horizon when latitude is positive.");
        if(action==="planetarium"&&!sky3d)window.VyasaSkyDome?.(panel,renderer=>{sky3d=renderer;render();});
        if(action==="rotate")angle+=Math.PI/6;
        if(sky3d)sky3d(view,angle,connect);
        plot((c,w,h)=>starMap(c,w,h,view,labels,connect));
      }catch(error){show(error.message);}
    }
    function parseObservationDate(date){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new Error("Choose a valid observation date.");
      return S.gregorianToSaka(date);
    }
    form.addEventListener("submit",event=>event.preventDefault());
    form.addEventListener("input",event=>{if(event.target.type!=="textarea"){sundialEvaluated=false;render();}});
    form.addEventListener("click",event=>{
      const button=event.target.closest("[data-action]");
      if(button)render(button.dataset.action);
    });
    if("ResizeObserver" in window){
      const observer=new ResizeObserver(()=>render());
      observer.observe(panel);
      window.addEventListener("pagehide",event=>{if(!event.persisted)observer.disconnect();},{once:true});
    }
    render();
  }
})();
