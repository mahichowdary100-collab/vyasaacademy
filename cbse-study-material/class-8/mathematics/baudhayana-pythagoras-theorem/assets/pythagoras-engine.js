(function (root, create) {
  "use strict";
  const api = create();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.VyasaPythagoras = api; root.VyasaAlgebra = {equivalent: api.equivalent}; }
})(globalThis, () => {
  "use strict";
  const gcd = (a,b) => { while (b) [a,b] = [b,a%b]; return a < 0n ? -a : a; };
  function rational(n,d=1n) {
    if (!d) throw new RangeError("A denominator cannot be zero.");
    const g = gcd(n,d) * (d<0n ? -1n : 1n);
    return [n/g,d/g];
  }
  function number(text) {
    if (/^[+-]?\d+(\/[+-]?\d+)?$/.test(text)) {
      const [n,d="1"] = text.split("/");
      return rational(BigInt(n), BigInt(d));
    }
    if (!/^[+-]?(?:\d+\.\d+|\.\d+)$/.test(text)) throw new TypeError("Enter a number or a square root.");
    const [whole, fraction] = text.split(".");
    return rational(BigInt(whole + fraction), 10n ** BigInt(fraction.length));
  }
  const mul = ([a,b],[c,d]) => rational(a*c,b*d);
  function norm(text) {
    const input = String(text).trim().toLowerCase().replaceAll("−","-").replace(/\s/g,"").replaceAll("×","*");
    if (!input || input.length>70) throw new TypeError("Enter a shorter exact value.");
    const match=/^([+-]?(?:\d+(?:\.\d+)?(?:\/\d+)?)?)\*?(?:sqrt\((\d+(?:\/\d+|\.\d+)?)\)|√\(?(\d+(?:\.\d+)?)\)?)(?:\/(\d+))?$/.exec(input);
    if (!match) {
      const value=number(input);
      return {sign:Math.sign(Number(value[0])),square:mul(value,value)};
    }
    const [,co,sqrt,root,div="1"]=match;
    const coefficient=mul(number(co===""||co==="+"?"1":co==="-"?"-1":co), rational(1n,BigInt(div)));
    const radicand=number(sqrt??root);
    if (radicand[0]<0n) throw new RangeError("Enter a non-negative radicand.");
    return {sign:radicand[0]===0n?0:Math.sign(Number(coefficient[0])),square:mul(mul(coefficient,coefficient),radicand)};
  }
  function equivalent(a,b) {
    const x=norm(a),y=norm(b);
    return x.sign===y.sign && x.square[0]===y.square[0] && x.square[1]===y.square[1];
  }
  function addSquares(a,b,subtract=false) {
    const A=number(String(a)), B=number(String(b));
    if (A[0]<=0n || B[0]<=0n) throw new RangeError("Use positive lengths.");
    const [p,q]=mul(A,A),[r,s]=mul(B,B);
    const sum=rational(p*s+(subtract?-1n:1n)*r*q,q*s);
    if (sum[0]<=0n) throw new RangeError("The hypotenuse must be longer than the known leg.");
    return sum;
  }
  function radical([p,q]) {
    const max=100000000n;
    if (p*q>max) return q===1n ? "√"+p : "sqrt("+p+"/"+q+")";
    const d=p*q;
    let k=BigInt(Math.floor(Math.sqrt(Number(d))));
    while (d%(k*k)!==0n) k--;
    const [a,b]=rational(k,q);
    const r=d/(k*k);
    return (r===1n?String(a):(a===1n?"":a)+"√"+r)+(b===1n?"":"/"+b);
  }
  function triple(values) {
    if (values.length!==3||values.some(n=>!/^\d{1,7}$/.test(String(n))||BigInt(n)<=0n)) throw new RangeError("Enter three positive integers of up to seven digits.");
    const n=values.map(BigInt).sort((a,b)=>a<b?-1:a>b?1:0);
    const [a,b,c]=n, squares=n.map(x=>x*x);
    const g=gcd(gcd(a,b),c);
    return {n,g,squares,valid:squares[0]+squares[1]===squares[2],reduced:n.map(x=>x/g)};
  }
  function odd(n) {
    if (!/^\d{1,5}$/.test(String(n)) || BigInt(n)<3n || BigInt(n)%2n===0n) throw new RangeError("Choose an odd integer from 3 to 99,999.");
    n=BigInt(n);
    return [n,(n*n-1n)/2n,(n*n+1n)/2n];
  }
  function exactDepth(h,s) {
    const [p,q]=addSquares(s,h,true), [a,b]=number(String(h));
    return rational(p*b,q*2n*a);
  }
  function dissection(a,b,progress=0) {
    if (!(a>0&&b>=a&&progress>=0&&progress<=1)) throw new RangeError("Use 0 < a ≤ b and progress between 0 and 1.");
    const move=(piece,x,y)=>piece.map(([u,v])=>[u+x*progress,v+y*progress]);
    return [
      [[0,a],[a,a],[a,b],[a+b,b],[b,0]],
      move([[0,a],[0,0],[b,0]],a,b),
      move([[b,0],[a+b,0],[a+b,b]],-b,a)
    ];
  }
  const polygonArea=points=>Math.abs(points.reduce((s,[x,y],i)=>{const [u,v]=points[(i+1)%points.length];return s+x*v-y*u;},0))/2;
  function externalSquare(a,b) {
    const x=b[1]-a[1], y=a[0]-b[0];
    return [a,b,[b[0]+x,b[1]+y],[a[0]+x,a[1]+y]];
  }
  return {number,equivalent,addSquares,radical,triple,odd,exactDepth,dissection,polygonArea,externalSquare};
});
