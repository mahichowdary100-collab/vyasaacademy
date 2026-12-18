(function(root,factory){
  "use strict";
  if(typeof module==="object"&&module.exports)module.exports=factory(require("../dots-math.js"));
  else root.VyasaConnect=factory(root.DotsMath);
})(globalThis,M=>{
  "use strict";
  function parse(raw){
    const tokens=String(raw).trim().split(/[\s,;]+/).filter(Boolean);
    if(tokens.length>60)throw new RangeError("Use up to 60 observations.");
    const values=tokens.filter(t=>!["—","-","NA","n/a","?"].includes(t)).map(M.read);
    return {values,missing:tokens.length-values.length};
  }
  function gcd(a,b){while(b!==0n)[a,b]=[b,a%b];return a<0n?-a:a;}
  function fraction(a,b){
    let n=BigInt(a),d=BigInt(b);
    if(d===0n)throw new RangeError("The denominator must be nonzero.");
    if(d<0n){n=-n;d=-d;}
    const divisor=gcd(n,d);
    return {n:n/divisor,d:d/divisor};
  }
  function fractionText(value){
    const {n,d}=value;
    if(d===1n)return String(n);
    let p=1n,places=0;
    while(p%d!==0n&&places<6){p*=10n;places++;}
    if(p%d!==0n)return n+"/"+d;
    const text=((n<0n?-n:n)*p/d).toString().padStart(places+1,"0");
    return (n<0n?"−":"")+text.slice(0,-places)+"."+text.slice(-places);
  }
  function statistics(values){
    const s=M.summary(values);
    if(!s)throw new RangeError("Enter at least one observed value.");
    const sumMiddle=s.pair.reduce((a,b)=>a+b,0);
    return {...s,meanExact:fraction(s.total,M.unit*s.count),medianExact:fraction(sumMiddle,M.unit*s.pair.length)};
  }
  function error(a,b){
    if(!a.length||a.length!==b.length)throw new RangeError("Enter equal numbers of estimates and measurements.");
    return statistics(a.map((v,i)=>Math.abs(v-b[i])));
  }
  function checkedCode(code,guess){
    if(!/^\d{3}$/.test(code)||!/^\d{3}$/.test(guess))throw new RangeError("Use three digits.");
    let exact=0;
    const first=new Map(),second=new Map();
    for(let i=0;i<3;i++){
      if(code[i]===guess[i]){exact++;continue;}
      first.set(code[i],(first.get(code[i])||0)+1);second.set(guess[i],(second.get(guess[i])||0)+1);
    }
    return {exact,misplaced:[...first].reduce((n,[d,count])=>n+Math.min(count,second.get(d)||0),0)};
  }
  return {...M,parseObserved:parse,statistics,error,fraction,fractionText,checkedCode};
});
