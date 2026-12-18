(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(require("../ground-math.js"));
  else root.VyasaCommonGround = factory(root.CommonGroundMath);
})(globalThis, basics => {
  "use strict";

  const MAX = 1000000000n;
  function positive(raw, limit=MAX) {
    if (typeof raw === "number" && !Number.isSafeInteger(raw)) throw new RangeError("Use an exact whole number.");
    const text=String(raw).trim();
    if (!/^[0-9]{1,40}$/.test(text)) throw new RangeError("Enter a positive whole number.");
    const value=BigInt(text);
    if (value<1n || value>limit) throw new RangeError("Use a value from 1 to "+limit+".");
    return value;
  }
  function inputs(values) {
    if (!Array.isArray(values) || !values.length || values.length>6) throw new RangeError("Use one to six positive integers.");
    return values.map(value=>positive(value));
  }
  function gcd(a,b){while(b!==0n){[a,b]=[b,a%b];}return a;}
  function hcf(values){return inputs(values).reduce(gcd);}
  function lcm(values){return inputs(values).reduce((a,b)=>a/gcd(a,b)*b);}
  function primeFactors(value){return basics.primeFactors(Number(positive(value))).map(BigInt);}
  function factors(value){return basics.factors(Number(positive(value))).map(BigInt);}
  function isPrime(value){return primeFactors(value).length===1;}
  function format(values){return basics.format(values.map(Number));}
  function compare(raw){
    const values=inputs(raw);
    return basics.exponents(values.map(Number));
  }
  function factorTree(value, first) {
    const n=positive(value);
    if(first===undefined){
      const [p]=primeFactors(n);
      return p===undefined || p===n ? {value:n} : {value:n,left:{value:p},right:factorTree(n/p)};
    }
    const d=positive(first);
    if (d===1n || d>=n || n%d!==0n) throw new RangeError("Choose a proper factor strictly between 1 and the current number.");
    return {value:n,left:factorTree(d),right:factorTree(n/d)};
  }
  function division(value) {
    const original=positive(value);
    let rest=original;
    return primeFactors(original).map(divisor=>{
      const before=rest;rest/=divisor;return {divisor,before,after:rest};
    });
  }
  function ladder(raw, mode) {
    if (!["hcf","lcm"].includes(mode)) throw new Error("Choose the HCF or LCM ladder.");
    const values=inputs(raw);
    const primes=compare(values).map(row=>BigInt(row.prime));
    let rest=values;
    const steps=[];
    for(const p of primes) {
      const rule=mode==="hcf" ? a=>a.every(v=>v%p===0n) : a=>a.some(v=>v%p===0n);
      while (rule(rest)) {
        const next=rest.map(v=>v%p===0n ? v/p : v);
        steps.push({divisor:p,before:rest,after:next});
        rest=next;
      }
    }
    return {steps,rest,product:steps.reduce((v,row)=>v*row.divisor,1n)};
  }
  function allocate(raw,size) {
    const amounts=inputs(raw),unit=positive(size);
    const remainder=amounts.map(n=>n%unit);
    const counts=amounts.map(n=>n/unit);
    return {unit,counts,remainder,exact:remainder.every(r=>r===0n)};
  }
  function missing(other,g,l){
    const a=positive(other),h=positive(g),m=positive(l),product=h*m;
    if(product%a!==0n)return null;
    const b=product/a;
    if(b<1n||b>MAX)return null;
    return hcf([a,b])===h&&lcm([a,b])===m ? b : null;
  }
  function pairs(g,l){
    const h=positive(g),m=positive(l);
    if(m%h!==0n)return [];
    const ratio=m/h;
    return factors(ratio).filter(d=>d*d<=ratio&&gcd(d,ratio/d)===1n).map(d=>[d*h,ratio/d*h]);
  }
  function jumps(size,targets){
    const span=positive(size),values=inputs(targets);
    return {size:span,counts:values.map(n=>n/span),reachable:values.map(n=>n%span===0n)};
  }
  function construction(primeCounts){
    if(!Array.isArray(primeCounts)||primeCounts.length>15)throw new RangeError("Use at most 15 prime entries.");
    return primeCounts.reduce((product,row)=>{
      const p=positive(row.prime);
      if(!isPrime(p)||!Number.isSafeInteger(row.power)||row.power<0||row.power>30)throw new RangeError("Choose a prime and 0–30 copies.");
      return product*p**BigInt(row.power);
    },1n);
  }
  function meeting(periods, origin=0n) {
    const offset=origin===0||origin===0n||origin==="0" ? 0n : positive(origin);
    return {interval:lcm(periods),next:offset+lcm(periods)};
  }
  return {positive,factors,primeFactors,isPrime,format,hcf,lcm,compare,factorTree,division,ladder,allocate,missing,pairs,jumps,construction,meeting};
});
