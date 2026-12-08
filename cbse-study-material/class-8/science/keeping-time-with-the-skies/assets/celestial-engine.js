((root,factory)=>{
  "use strict";
  if(typeof module==="object"&&module.exports)module.exports=factory(require("../../../../class-7/science/chapter-12/astronomy-geometry.js"));
  else root.VyasaSky=factory(root.AstronomyGeometry);
})(globalThis,G=>{
  "use strict";
  const rad=x=>x*Math.PI/180;
  const deg=x=>x*180/Math.PI;
  const wrap=(x,period=360)=>((x%period)+period)%period;
  const clamp=x=>Math.max(-1,Math.min(1,x));
  const yearDays=365.2422, siderealMonth=27.32166, lunarMonth=29.53059, siderealSeconds=86164.09;
  const dayMillis=86400000;
  const months=["Chaitra","Vaisakha","Jyeshtha","Ashadha","Shravana","Bhadra","Ashvina","Kartika","Agrahayana","Pausha","Magha","Phalguna"];
  const stars=[
    ["Polaris",2.53,89.26,1.98],["Sirius",6.75,-16.72,-1.46],["Canopus",6.40,-52.70,-.74],
    ["Betelgeuse",5.92,7.41,.5],["Rigel",5.24,-8.20,.13],["Bellatrix",5.42,6.35,1.64],
    ["Saiph",5.80,-9.67,2.07],["Alnitak",5.68,-1.94,1.74],["Alnilam",5.60,-1.20,1.69],
    ["Mintaka",5.53,-.30,2.23],["Vega",18.62,38.78,.03],["Altair",19.85,8.87,.77],
    ["Deneb",20.69,45.28,1.25],["Arcturus",14.26,19.18,-.05],["Dubhe",11.06,61.75,1.79],
    ["Merak",11.03,56.38,2.37],["Phecda",11.90,53.69,2.44],["Megrez",12.26,57.03,3.31],
    ["Alioth",12.90,55.96,1.77],["Mizar",13.40,54.93,2.23],["Alkaid",13.79,49.31,1.86],
    ["Capella",5.28,46.00,.08],["Aldebaran",4.60,16.51,.85],["Antares",16.49,-26.43,.9],
    ["Spica",13.42,-11.16,.97],["Fomalhaut",22.96,-29.62,1.16]
  ];
  const lines=[["Betelgeuse","Bellatrix"],["Betelgeuse","Alnitak"],["Bellatrix","Mintaka"],["Alnitak","Alnilam"],["Alnilam","Mintaka"],["Mintaka","Rigel"],["Alnitak","Saiph"],["Rigel","Saiph"],["Dubhe","Merak"],["Merak","Phecda"],["Phecda","Megrez"],["Megrez","Dubhe"],["Megrez","Alioth"],["Alioth","Mizar"],["Mizar","Alkaid"]];
  function range(x,min,max,label) {
    if(!Number.isFinite(x)||x<min||x>max)throw new RangeError(label+" must be between "+min+" and "+max+".");
    return x;
  }
  function rotation(hours){return range(hours,0,1e6,"Hours")*15;}
  function phase(angle){
    if(!Number.isFinite(angle))throw new RangeError("Enter a finite elongation.");
    const a=G.phase(angle);
    return {...a,stage:a.angle===0?"New":a.angle===180?"Full":a.angle<180?"Waxing":"Waning",age:a.angle*lunarMonth/360};
  }
  function tithi(angle){
    if(!Number.isFinite(angle))throw new RangeError("Enter a finite elongation.");
    return Math.floor(wrap(angle)/12)+1;
  }
  function horizontal(latitude,declination,hourAngle) {
    const p=rad(range(latitude,-90,90,"Latitude")),d=rad(range(declination,-90,90,"Declination")),h=rad(hourAngle);
    const east=-Math.cos(d)*Math.sin(h), north=Math.sin(d)*Math.cos(p)-Math.cos(d)*Math.sin(p)*Math.cos(h);
    const up=Math.sin(d)*Math.sin(p)+Math.cos(d)*Math.cos(p)*Math.cos(h);
    const altitude=deg(Math.asin(clamp(up)));
    const azimuth=Math.hypot(east,north)<1e-9?null:wrap(deg(Math.atan2(east,north)));
    return {altitude,azimuth,east,north,up};
  }
  function solar(latitude,hours,orbitAngle){
    const declination=G.solarDeclination(orbitAngle),position=horizontal(latitude,declination,(hours-12)*15);
    const altitude=G.solarElevation(latitude,hours,declination),daylight=G.daylightHours(latitude,declination);
    const sunriseAzimuth=daylight>1e-7&&daylight<24-1e-7?deg(Math.acos(clamp(Math.sin(rad(declination))/Math.cos(rad(latitude))))):null;
    return {...position,altitude,declination,daylight,sunriseAzimuth};
  }
  function shadow(height,altitude,azimuth=0){
    range(height,0,10000,"Height");range(altitude,-90,90,"Altitude");
    if(altitude<=0)return {length:null,azimuth:null};
    if(altitude>=90-1e-8)return {length:0,azimuth:null};
    return {length:height/Math.tan(rad(altitude)),azimuth:azimuth===null?null:wrap(azimuth+180)};
  }
  function hourLine(latitude,hour){
    range(latitude,-90,90,"Latitude");range(hour,6,18,"Dial hour");
    if(Math.abs(latitude)<1e-8)return null;
    const angle=rad((hour-12)*15);
    return deg(Math.atan2(Math.sin(rad(latitude))*Math.sin(angle),Math.cos(angle)));
  }
  function leap(year){
    if(!Number.isInteger(year))throw new RangeError("Enter a whole Gregorian year.");
    return year%4===0&&(year%100!==0||year%400===0);
  }
  function calendar(years){
    range(years,0,5000,"Elapsed years");
    const solar=yearDays*years,lunar=lunarMonth*12*years,gap=solar-lunar,extra=Math.floor(gap/lunarMonth);
    return {solar,lunar,gap,extra,residual:gap-extra*lunarMonth,fixedDrift:(yearDays-365)*years};
  }
  function parseDate(date){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new RangeError("Use a date in YYYY-MM-DD form.");
    const day=Date.parse(date+"T00:00:00Z");
    if(!Number.isFinite(day)||new Date(day).toISOString().slice(0,10)!==date)throw new RangeError("Enter a valid calendar date.");
    return day;
  }
  function sakaStart(year){range(year,1600,2399,"Gregorian year");return Date.UTC(year,2,leap(year)?21:22);}
  function monthSizes(year){return [leap(year)?31:30,31,31,31,31,31,30,30,30,30,30,30];}
  function gregorianToSaka(date){
    const time=parseDate(date);
    let year=new Date(time).getUTCFullYear();
    if(time<sakaStart(year))year--;
    let day=(time-sakaStart(year))/dayMillis,month=0;
    const sizes=monthSizes(year);
    while(day>=sizes[month])day-=sizes[month++];
    return {year:year-78,month:month+1,name:months[month],day:day+1};
  }
  function sakaToGregorian(year,month,day){
    if(!Number.isInteger(year)||!Number.isInteger(month)||!Number.isInteger(day))throw new RangeError("Enter whole Saka values.");
    range(month,1,12,"Saka month");
    const civil=year+78,start=sakaStart(civil),sizes=monthSizes(civil);
    range(day,1,sizes[month-1],"Day of month");
    const offset=sizes.slice(0,month-1).reduce((a,b)=>a+b,0)+day-1;
    return new Date(start+offset*dayMillis).toISOString().slice(0,10);
  }
  function siderealTime(date,hourUTC,longitude) {
    const days=(parseDate(date)+range(hourUTC,0,24,"UTC hour")*3600000-Date.UTC(2000,0,1,12))/dayMillis;
    const jd=days/36525;
    return wrap(280.46061837+360.98564736629*days+.000387933*jd*jd-jd*jd*jd/38710000+range(longitude,-180,180,"Longitude"))/15;
  }
  function starView(date,hour,latitude,longitude){
    const lst=siderealTime(date,hour,longitude);
    return {lst,stars:stars.map(([name,ra,dec,mag])=>({name,mag,...horizontal(latitude,dec,15*(lst-ra))}))};
  }
  function satellitePeriod(altitude){
    range(altitude,100,50000,"Altitude");
    return 2*Math.PI*Math.sqrt(((6371+altitude)**3)/398600.4418)/60;
  }
  return {yearDays,siderealMonth,lunarMonth,siderealSeconds,months,stars,lines,rotation,phase,tithi,horizontal,solar,shadow,hourLine,leap,calendar,gregorianToSaka,sakaToGregorian,siderealTime,starView,satellitePeriod};
});
