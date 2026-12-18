(function(root,factory){
  "use strict";
  if(typeof module==="object"&&module.exports)module.exports=factory(require("../peek-math.js"));
  else root.VyasaBeyond=factory(root.PeekMath);
})(globalThis,M=>{
  "use strict";
  const dp=s=>M.decimal(String(s).replace(/−/g,"-"));
  function rational(value){
    const s=String(value).trim().replace(/−/g,"-");
    const r=/^([+-]?\d{1,24})\s*\/\s*([+-]?\d{1,24})$/.exec(s);
    if(r)return M.fraction(BigInt(r[1]),BigInt(r[2]));
    const k=/^([+-]?)(\d{1,12})?\.(\d{0,18})\((\d{1,24})\)$/.exec(s);
    if(k){
      const [,sign,whole="0",head,repeat]=k;
      const factor=M.pow(repeat.length)-1n;
      return M.fraction((BigInt(whole+head)*factor+BigInt(repeat))*(sign==="-"?-1n:1n),M.pow(head.length)*factor);
    }
    const d=/^([+-]?)(?:(\d{1,24})(?:\.(\d{0,24}))?|\.(\d{1,24}))$/.exec(s);
    if(!d)throw new RangeError("Use a decimal, fraction, or repeating notation such as 0.(3).");
    const tail=d[3]??d[4]??"";
    return M.fraction(BigInt((d[2]??"0")+tail)*(d[1]==="-"?-1n:1n),M.pow(tail.length));
  }
  const equivalent=(a,b)=>{
    const x=rational(a),y=rational(b);
    return x.n===y.n&&x.d===y.d;
  };
  function shift(value,places){
    if(!Number.isInteger(places)||Math.abs(places)>10)throw new RangeError("Use −10 to 10 places.");
    const x=dp(value),scale=x.scale-places;
    return scale>=0?{units:x.units,scale}:{units:x.units*M.pow(-scale),scale:0};
  }
  function scaledDivision(a,b){
    const x=dp(a),y=dp(b);
    if(y.units===0n)throw new RangeError("Division by zero is undefined.");
    return {scale:y.scale,dividend:M.format(shift(a,y.scale)),divisor:String(y.units),quotient:M.divide(x,y)};
  }
  function terminating(x){
    let d=x.d;
    for(const factor of [2n,5n])while(d%factor===0n)d/=factor;
    return d===1n;
  }
  function compare(a,b){
    const x=rational(a),y=rational(b),delta=x.n*y.d-y.n*x.d;
    return delta===0n?0:delta>0n?1:-1;
  }
  function calendar(years,rule="gregorian"){
    if(!Number.isInteger(years)||years<1||years>1000000)throw new RangeError("Use between 1 and 1,000,000 years.");
    const leaps=rule==="none"?0:rule==="four"?Math.floor(years/4):rule==="century"?Math.floor(years/4)-Math.floor(years/100):M.leapsThrough(years);
    const days=BigInt(years*365+leaps),modelUnits=3652422n*BigInt(years);
    return {leaps,days,model:M.fixed(modelUnits,4),difference:M.fixed(days*10000n-modelUnits,4,true)};
  }
  function cyclic(value,times){
    if(!/^\d{1,18}$/.test(value)||!Number.isInteger(times)||times<1||times>99)throw new RangeError("Use a digit block and a multiplier from 1 to 99.");
    const result=(BigInt(value)*BigInt(times)).toString().padStart(value.length,"0");
    return {result,rotation:result.length===value.length&&(value+value).includes(result)};
  }
  function hidato(grid,placed,finish){
    const cells=grid.flatMap((row,r)=>row.flatMap((v,c)=>v===null?[]:[{r,c,v:placed?.[r]?.[c]??v,clue:v}]));
    if(cells.length!==finish)return {valid:false,message:"The number of cells does not match the final number."};
    const map=new Map();
    for(const spot of cells){
      if(!Number.isInteger(spot.v)||spot.v<1||spot.v>finish||map.has(spot.v)||spot.clue&&spot.clue!==spot.v)return {valid:false,message:"Use each number once and retain all clues."};
      map.set(spot.v,spot);
    }
    for(let i=1;i<finish;i++){
      const a=map.get(i),b=map.get(i+1);
      if(Math.max(Math.abs(a.r-b.r),Math.abs(a.c-b.c))!==1)return {valid:false,message:i+" and "+(i+1)+" must touch."};
    }
    return {valid:true,message:"All consecutive numbers touch and all clues are preserved."};
  }
  return {...M,dp,rationalText:rational,equivalent,shift,scaledDivision,terminating,compare,calendar,cyclic,hidato};
});
