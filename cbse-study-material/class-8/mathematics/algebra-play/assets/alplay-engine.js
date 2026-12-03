(function(root,make){
  if(typeof module==="object"&&module.exports)module.exports=make(require("../../proportional-reasoning-1/assets/proportion-engine.js"));
  else root.VyasaAlgebraPlay=make(root.VyasaProportion);
})(globalThis,P=>{
  "use strict";
  const N=P.parse,add=P.sum,mul=P.multiply,div=P.divide,sub=(a,b)=>add(a,P.negate(b));
  function steps(text){
    const tokens=String(text).split(",").map(t=>t.trim().toLowerCase());
    if(tokens.length<1||tokens.length>12)throw new Error("Enter up to 12 comma-separated operations.");
    return tokens.map(token=>{
      const m=/^([+*/-])\s*(x|[+-]?\d+(?:\.\d+|\/[+-]?\d+)?)$/.exec(token);
      if(!m||m[2]==="x"&&!["-","+"].includes(m[1]))throw new Error("Use steps such as *3, +15, /3, -x.");
      const op=m[1],value=m[2]==="x"?"x":N(m[2]);
      if(op==="/"&&!value[0])throw new Error("Division by zero is undefined.");
      return {op,value,token};
    });
  }
  function affine(text){
    let a=N(1),b=N(0);
    return steps(text).map(({op,value,token})=>{
      if(value==="x")a=add(a,N(op==="+"?1:-1));
      else if(op==="+")b=add(b,value);
      else if(op==="-")b=sub(b,value);
      else if(op==="*"){a=mul(a,value);b=mul(b,value);}
      else{a=div(a,value);b=div(b,value);}
      return {a,b,token};
    });
  }
  function inverse(output,a,b){
    if(!a[0])throw new Error("A constant result cannot recover the starting value.");
    return div(sub(output,b),a);
  }
  function pyramid(base){
    if(base.length<1||base.length>40)throw new Error("Choose a bottom row of 1 to 40 values.");
    const rows=[base.slice()];
    while(rows.at(-1).length>1){
      const row=rows.at(-1);rows.push(row.slice(0,-1).map((x,i)=>add(x,row[i+1])));
    }
    return rows;
  }
  function weights(n){
    if(!Number.isInteger(n)||n<1||n>40)throw new Error("Choose 1 to 40 rows.");
    const row=[1n];
    for(let i=1;i<n;i++)row.push(row[i-1]*BigInt(n-i)/BigInt(i));
    return row;
  }
  function missing(base,top){
    const i=base.indexOf(null);
    if(i<0||base.lastIndexOf(null)!==i)throw new Error("Put exactly one ? in the bottom row.");
    const row=weights(base.length);
    const known=base.reduce((s,n,j)=>n===null?s:add(s,mul(n,N(row[j]))),N(0));
    return {i,answer:div(sub(top,known),N(row[i])),known,weight:row[i]};
  }
  function fib(n){
    if(!Number.isInteger(n)||n<1||n>100)throw new Error("Choose a term index from 1 to 100.");
    let a=1n,b=2n;
    for(let i=1;i<n;i++)[a,b]=[b,a+b];
    return a;
  }
  function digits(input,n=3){
    const value=String(input).replace(/[ ,:]/g,"");
    if(!new RegExp("^\\d{"+n+"}$").test(value))throw new Error("Enter exactly "+n+" digits.");
    return [...value].map(Number);
  }
  function products(d){
    const records=new Map();
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      if(i===j||d[i]===0)continue;
      const k=3-i-j,factor=10*d[i]+d[j],times=d[k],key=factor+"×"+times;
      records.set(key,{factor,times,product:factor*times,key});
    }
    if(!records.size)throw new Error("At least one digit must be nonzero to form a two-digit number.");
    return [...records.values()].sort((a,b)=>b.product-a.product||a.factor-b.factor||a.times-b.times);
  }
  function calendarBlock({start,rows,cols,stride=7,weekday=0,days=31,isCalendar=true}){
    if(![start,rows,cols,stride,weekday,days].every(Number.isInteger)||start<1||rows<1||cols<1||rows>6||cols>stride)throw new Error("Check the start, width and height of the grid.");
    const offsets=Array.from({length:rows},(_,i)=>Array.from({length:cols},(_,j)=>i*stride+j));
    if(isCalendar&&((start+weekday-1)%stride+cols>stride||start+offsets.at(-1).at(-1)>days))throw new Error("The block crosses the end of a week or month.");
    const base=offsets.flat().reduce((s,n)=>s+n,0),count=rows*cols;
    return {grid:offsets.map(row=>row.map(x=>x+start)),base,count,total:count*start+base};
  }
  function decodeDate(total,leap) {
    if(!Number.isSafeInteger(total))throw new Error("Enter a whole-number output.");
    const code=total-165,month=Math.floor(code/100),day=code%100;
    if(month<1||month>12||day<1||day>[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][month-1])throw new Error("The result does not encode a valid date for the selected year type.");
    return {code,month,day};
  }
  function shapeGrid(a,b,c,d,s,t){
    const determinant=sub(mul(a,d),mul(b,c));
    if(!determinant[0])throw new Error("These clues do not determine one unique pair.");
    return {x:div(sub(mul(d,s),mul(b,t)),determinant),y:div(sub(mul(a,t),mul(c,s)),determinant)};
  }
  function rounds(initial,fee,count){
    if(initial<0n||fee<0n||!Number.isInteger(count)||count<1||count>20)throw new Error("Use nonnegative coins and 1 to 20 rounds.");
    const balances=[initial];
    for(let i=0;i<count;i++){
      const next=2n*balances.at(-1)-fee;
      if(next<0n)throw new Error("The balance cannot cover the fee in round "+(i+1)+".");
      balances.push(next);
    }
    return balances;
  }
  return {P,affine,inverse,pyramid,weights,missing,fib,digits,products,calendarBlock,decodeDate,shapeGrid,rounds};
});
