((root, factory) => {
  const math=factory();
  if(typeof module==="object" && module.exports) module.exports=math;
  else root.VyasaPowerMath=math;
})(globalThis, () => {
  "use strict";
  function gcd(a,b) {
    a=a<0n?-a:a; b=b<0n?-b:b;
    while(b) [a,b]=[b,a%b];
    return a;
  }
  function fraction(n,d=1n) {
    if(!d) throw new RangeError("The denominator cannot be zero.");
    if(d<0n) return fraction(-n,-d);
    const factor=gcd(n,d);
    return {n:n/factor,d:d/factor};
  }
  function decimal(input) {
    const text=String(input).replace(/−/g,"-").trim();
    if(text.length>240) throw new RangeError("Use at most 240 characters.");
    const match=/^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:\s*(?:[eE]|[×x]\s*10\s*\^)\s*([+-]?\d+))?$/.exec(text);
    if(!match) throw new RangeError("Enter a decimal or a number such as 4.5e7.");
    const part=match[3]??match[4]??"";
    const shift=Number(match[5]??0)-part.length;
    if(Math.abs(shift)>400) throw new RangeError("The decimal shift must be between −400 and 400.");
    return {sign:match[1]==="-"?-1:1,digits:((match[2]??"")+part).replace(/^0+/,"")||"0",shift};
  }
  function decimalText({sign,digits,shift}) {
    if(digits==="0")return "0";
    const point=digits.length+shift;
    const body=point<=0?"0."+"0".repeat(-point)+digits:
      point>=digits.length?digits+"0".repeat(point-digits.length):
      digits.slice(0,point)+"."+digits.slice(point);
    return (sign<0?"-":"")+(body.includes(".")?body.replace(/0+$/,"").replace(/\.$/,""):body);
  }
  function scientific(input) {
    const {sign,digits,shift}=decimal(input);
    if(digits==="0")return {ordinary:"0",coefficient:"0",exponent:null};
    const mantissa=digits.slice(1).replace(/0+$/,"");
    return {ordinary:decimalText({sign,digits,shift}),coefficient:(sign<0?"-":"")+digits[0]+(mantissa?"."+mantissa:""),
      exponent:digits.length-1+shift};
  }
  function compareDecimal(a,b) {
    const p=decimal(a),q=decimal(b), shift=Math.min(p.shift,q.shift);
    const x=BigInt(p.sign)*BigInt(p.digits)*10n**BigInt(p.shift-shift);
    const y=BigInt(q.sign)*BigInt(q.digits)*10n**BigInt(q.shift-shift);
    return x===y?0:x>y?1:-1;
  }
  function rational(input) {
    const text=String(input).replace(/−/g,"-").trim();
    if(/^[+-]?\d{1,80}\s*\/\s*[+-]?\d{1,80}$/.test(text)) {
      const [n,d]=text.split("/").map(BigInt);
      return fraction(n,d);
    }
    const {sign,digits,shift}=decimal(text);
    if(Math.abs(shift)>60||digits.length>80) throw new RangeError("Use a smaller base.");
    return fraction(BigInt(sign)*BigInt(digits)*10n**BigInt(Math.max(0,shift)),10n**BigInt(Math.max(0,-shift)));
  }
  function power(base,exponent) {
    if(!Number.isInteger(exponent)||Math.abs(exponent)>100) throw new RangeError("Use an integer exponent from −100 to 100.");
    if(!base.n && exponent<=0) throw new RangeError("Zero to a nonpositive power is undefined here.");
    const e=BigInt(Math.abs(exponent));
    return exponent<0?fraction(base.d**e,base.n**e):fraction(base.n**e,base.d**e);
  }
  function multiply(a,b){return fraction(a.n*b.n,a.d*b.d);}
  function divide(a,b){return fraction(a.n*b.d,a.d*b.n);}
  function show(a){return a.d===1n?String(a.n):a.n+"/"+a.d;}
  function approximation(a) {
    const n=a.n,sign=n<0n?"−":"",abs=n<0n?-n:n;
    const whole=abs/a.d,rem=abs%a.d;
    if(!rem)return sign+whole;
    const decimals=String((rem*10n**12n)/a.d).padStart(12,"0").replace(/0+$/,"");
    return sign+whole+(decimals?"."+decimals:"")+" (truncated to at most 12 places)";
  }
  function folding(mm,folds) {
    if(!Number.isInteger(folds)||folds<0||folds>50) throw new RangeError("Choose 0 to 50 folds.");
    const thickness=rational(mm);
    if(thickness.n<=0n || thickness.n>thickness.d*100n) throw new RangeError("Choose an initial thickness above 0 and at most 100 mm.");
    const layers=2n**BigInt(folds);
    return {layers,mm:multiply(thickness,fraction(layers))};
  }
  function combinations(choices,slots,repeat) {
    if(!Number.isInteger(choices)||choices<1||choices>50||!Number.isInteger(slots)||slots<1||slots>20) throw new RangeError("Use 1–50 choices and 1–20 slots.");
    if(repeat)return BigInt(choices)**BigInt(slots);
    if(slots>choices)return 0n;
    return Array.from({length:slots},(_,i)=>BigInt(choices-i)).reduce((a,b)=>a*b,1n);
  }
  function growth(start,increment,factor,steps) {
    if(![start,increment,factor].every(Number.isFinite)||start<0||increment<0||factor<=0||factor>10||!Number.isInteger(steps)||steps<0||steps>50) throw new RangeError("Use nonnegative starts and steps, a factor from above zero to 10, and at most 50 stages.");
    return Array.from({length:steps+1},(_,n)=>({n,linear:start+increment*n,exponential:start*factor**n}));
  }
  function expression(value) {
    const text=String(value).replace(/−/g,"-").replace(/×/g,"*").replace(/÷/g,"/").trim();
    if(!text||text.length>140)throw new RangeError("Use an expression of 1 to 140 characters.");
    const tokenPattern=/\s*(?:(\d+(?:\.\d*)?|\.\d+)([eE][+-]?\d+)?|([()+\-*/^]))/y;
    const tokens=[];
    let point=0,index=0;
    while(point<text.length) {
      tokenPattern.lastIndex=point;
      const token=tokenPattern.exec(text);
      if(!token)throw new RangeError("Use numbers, parentheses and the arithmetic operators +, −, ×, ÷ and ^.");
      tokens.push(token[3]??token[1]+(token[2]??""));
      point=tokenPattern.lastIndex;
    }
    function bounded(result) {
      if(result.n.toString().length>2400||result.d.toString().length>2400)throw new RangeError("The result is too large. Try a smaller power.");
      return result;
    }
    function literal() {
      const next=tokens[index++];
      if(next==="("){
        const grouped=sum();
        if(tokens[index++]!==")")throw new RangeError("Close each opening parenthesis.");
        return grouped;
      }
      if(!next||!/^(?:\d|\.\d)/.test(next))throw new RangeError("A number is missing.");
      return rational(next);
    }
    function raised() {
      const base=literal();
      if(tokens[index]!=="^")return base;
      index++;
      const e=unary();
      if(e.d!==1n||e.n< -100n||e.n>100n)throw new RangeError("Use an integer exponent from −100 to 100.");
      if(Math.abs(Number(e.n))*Math.max(base.n.toString().length,base.d.toString().length)>5000)throw new RangeError("The result is too large.");
      return bounded(power(base,Number(e.n)));
    }
    function unary() {
      const operator=tokens[index];
      if(operator!=="+"&&operator!=="-")return raised();
      index++;
      const result=unary();
      return operator==="-"?fraction(-result.n,result.d):result;
    }
    function term() {
      let result=unary();
      while(tokens[index]==="*"||tokens[index]==="/"){
        const operator=tokens[index++], next=unary();
        result=bounded(operator==="*"?multiply(result,next):divide(result,next));
      }
      return result;
    }
    function sum() {
      let result=term();
      while(tokens[index]==="+"||tokens[index]==="-"){
        const operator=tokens[index++],next=term();
        result=bounded(fraction(result.n*next.d+(operator==="+"?1n:-1n)*next.n*result.d,result.d*next.d));
      }
      return result;
    }
    const result=sum();
    if(index!==tokens.length)throw new RangeError("Check the placement of operators and parentheses.");
    return result;
  }
  return {fraction,rational,power,multiply,divide,show,approximation,scientific,compareDecimal,folding,combinations,growth,expression};
});
