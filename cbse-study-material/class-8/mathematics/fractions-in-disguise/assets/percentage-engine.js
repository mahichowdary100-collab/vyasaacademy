(function(root){
  "use strict";
  const math=typeof module==="object"&&module.exports
    ? require("../../proportional-reasoning-1/assets/proportion-engine.js")
    : root.VyasaProportion;
  const {parse,positive,sum,multiply,divide,negate,compare,show,decimal}=math;
  const one=parse(1), hundred=parse(100);
  const rate=(p)=>divide(parse(String(p).trim().replace(/%$/,"")),hundred);
  const percentOf=(base,p)=>multiply(parse(base),rate(p));
  const percentage=(part,base)=>multiply(divide(parse(part),positive(base)),hundred);
  const difference=(a,b)=>sum(parse(a),negate(parse(b)));
  function factor(p){
    const f=sum(one,rate(p));
    if(compare(f,0)<0)throw new Error("A decrease cannot exceed 100% in this model.");
    return f;
  }
  const change=(base,p)=>multiply(positive(base,true),factor(p));
  const reverse=(after,p)=>divide(positive(after,true),factor(p));
  function changes(start,rates){
    if(rates.length>20)throw new Error("Use at most 20 changes.");
    return rates.reduce((value,r)=>change(value,r),positive(start,true));
  }
  function periods(raw){
    const n=Number(raw);
    if(!/^\d{1,2}$/.test(String(raw))||!Number.isSafeInteger(n)||n<0||n>40)throw new Error("Enter a whole number of periods from 0 to 40.");
    return n;
  }
  function series(principal,p,n,compound=true){
    n=periods(n);
    const initial=positive(principal,true), r=rate(p);
    if(compound)factor(p);
    else if(compare(sum(one,multiply(r,parse(n))),0)<0)throw new Error("This simple decrease would produce a negative amount.");
    const levels=[initial];
    const increment=multiply(initial,r);
    for(let i=0;i<n;i++)levels.push(compound?multiply(levels.at(-1),factor(p)):sum(levels.at(-1),increment));
    return levels;
  }
  function transaction(cost,sale,expenses=0){
    const cp=positive(cost),sp=positive(sale,true),extra=positive(expenses,true);
    const gross=difference(sp,cp),net=difference(gross,extra);
    return {gross,net,costRate:percentage(gross,cp),netMargin:compare(sp,0)>0?percentage(net,sp):null};
  }
  function money(value){
    const [n,d]=parse(value), negative=n<0n;
    const scaled=(negative?-n:n)*100n, cents=(scaled*2n+d)/(2n*d);
    return (negative?"−":"")+ (cents/100n)+"."+String(cents%100n).padStart(2,"0");
  }
  function answer(input,expected){
    const target=String(expected).trim();
    const submitted=String(input).trim().replace(/^₹\s*/,"");
    const percentTarget=target.endsWith("%");
    const hasPercent=submitted.endsWith("%");
    if(percentTarget){
      const exact=rate(target);
      if(hasPercent)return compare(rate(submitted),exact)===0;
      return compare(parse(submitted),multiply(exact,hundred))===0;
    }
    return compare(hasPercent?rate(submitted):parse(submitted),parse(target))===0;
  }
  function attacking(a,b){
    const x=Math.abs(a[0]-b[0]),y=Math.abs(a[1]-b[1]);
    return x*y===2 && x+y===3;
  }
  function knightPairs(cells){
    return cells.flatMap((a,i)=>cells.slice(i+1).filter(b=>attacking(a,b)).map(b=>[a,b]));
  }
  const api={parse,positive,sum,multiply,divide,negate,compare,show,decimal,rate,percentOf,percentage,difference,factor,change,reverse,changes,series,transaction,money,answer,knightPairs};
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.VyasaPercentage=api;
})(globalThis);
