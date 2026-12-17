(function (root) {
  'use strict';
  const inNode = typeof module === 'object' && module.exports;
  const A = inNode ? require('../../chapter-02/assets/arithmetic-engine.js') : root.VyasaArithmetic;
  const { rational: F, format, apply } = A;
  const one = F(1n);
  const zero = F(0n);
  const vulgar = {
    '¼':'1/4','½':'1/2','¾':'3/4','⅐':'1/7','⅑':'1/9','⅒':'1/10','⅓':'1/3','⅔':'2/3',
    '⅕':'1/5','⅖':'2/5','⅗':'3/5','⅘':'4/5','⅙':'1/6','⅚':'5/6','⅛':'1/8','⅜':'3/8','⅝':'5/8','⅞':'7/8'
  };
  function parseInput(raw, options = {}) {
    if (typeof raw !== 'string' || raw.length > 100) throw new Error('Enter a fraction or mixed number of at most 100 characters.');
    const text = raw.trim().replace(/[−–]/g,'-').replace(/[⁄∕]/g,'/')
      .replace(/([¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/g, (_, glyph) => ' ' + vulgar[glyph]).trim().replace(/^([+-])\s+/, '$1');
    let match = /^([+-]?)(\d{1,40})\s+(\d{1,40})\s*\/\s*(\d{1,40})$/.exec(text);
    if (match) {
      const [, sign, whole, top, bottom] = match;
      const n = BigInt(top), d = BigInt(bottom);
      if (d === 0n || n >= d) throw new Error('A mixed number needs a proper fractional part with a positive denominator.');
      return { value:F((sign==='-'?-1n:1n) * (BigInt(whole)*d+n),d), reduced:F(n,d).d===d, mixed:true };
    }
    match = /^([+-]?\d{1,40})\s*\/\s*([+-]?\d{1,40})$/.exec(text);
    if (match) {
      const n=BigInt(match[1]), d=BigInt(match[2]), value=F(n,d);
      return { value, reduced:d>0n && value.d===d, mixed:false };
    }
    if (/^[+-]?\d{1,40}$/.test(text)) return { value:F(BigInt(text)), reduced:true, mixed:false };
    match = /^([+-]?)(\d{0,40})\.(\d{1,40})$/.exec(text);
    if (match && options.decimal) {
      return { value:F((match[1]==='-'?-1n:1n)*BigInt((match[2]||'0')+match[3]),10n**BigInt(match[3].length)), reduced:false,mixed:false };
    }
    throw new Error('Use a whole number, a/b or a mixed number such as 2 1/3.');
  }
  const parse = (input, options) => parseInput(input,options).value;
  const add=(a,b)=>apply('+',a,b), sub=(a,b)=>apply('-',a,b);
  const mul=(a,b)=>apply('*',a,b), div=(a,b)=>apply('/',a,b);
  const reciprocal=x=>F(x.d,x.n);
  function compare(a,b) {
    const delta=a.n*b.d-b.n*a.d;
    return delta===0n?0:delta>0n?1:-1;
  }
  function mixed(x) {
    const absolute=x.n<0n?-x.n:x.n, whole=absolute/x.d, rest=absolute%x.d;
    if(!whole || !rest)return format(x);
    return (x.n<0n?'-':'')+whole+' '+rest+'/'+x.d;
  }
  function equal(answer, expected, opts={}) {
    try {
      const item=parseInput(String(answer),opts);
      const goal=typeof expected==='string'?parse(expected,{decimal:true}):expected;
      return compare(item.value,goal)===0 && (!opts.simplest || item.reduced) && (!opts.mixed || item.mixed);
    } catch(_) { return false; }
  }
  const units = {
    kg:['mass',1000n],g:['mass',1n],L:['volume',1000n],mL:['volume',1n],
    m:['length',100n],cm:['length',1n],'m²':['area',10000n],'cm²':['area',1n],
    h:['time',60n],min:['time',1n],rupees:['money',1n],packets:['count',1n],items:['count',1n]
  };
  function convert(value, from, to) {
    if(!Object.hasOwn(units,from)||!Object.hasOwn(units,to)||units[from][0]!==units[to][0])throw new Error('Use compatible units.');
    return mul(value,F(units[from][1],units[to][1]));
  }
  function inventory(total, use) {
    if(compare(total,zero)<0 || compare(use,zero)<0)throw new Error('Stock and quantities used must be non-negative.');
    const left=sub(total,use);
    if(compare(left,zero)<0)throw new Error('There is not enough stock.');
    return left;
  }
  function packages(total,size) {
    if(compare(total,zero)<0 || compare(size,zero)<=0)throw new Error('Use non-negative stock and a positive packet size.');
    const quotient=div(total,size), complete=quotient.n/quotient.d;
    return { quotient, complete, remainder:inventory(total,mul(F(complete),size)) };
  }
  function overlap(a,b) {
    if([a,b].some(x=>compare(x,zero)<0||compare(x,one)>0))throw new Error('The unit-square overlap uses fractions between 0 and 1.');
    return { columns:a.d,rows:b.d,selected:a.n*b.n,product:mul(a,b) };
  }
  function explain(a,b,op) {
    if(op==='multiply')return format(a)+' × '+format(b)+' = ('+a.n+' × '+b.n+') / ('+a.d+' × '+b.d+') = '+format(mul(a,b))+'.';
    if(op==='divide'){
      const flipped=reciprocal(b);
      return format(a)+' ÷ '+format(b)+' = '+format(a)+' × '+format(flipped)+' = '+format(div(a,b))+'.';
    }
    return format(a)+' and '+format(b)+(compare(a,b)===0?' are equivalent.':compare(a,b)<0?' are in ascending order.':' are in descending order.');
  }
  const api = {F,format,parse,parseInput,zero,one,add,sub,mul,div,reciprocal,compare,mixed,equal,convert,inventory,packages,overlap,explain};
  if(inNode)module.exports=api;
  else {
    root.VyasaFractionChapter=api;
    root.VyasaAlgebra=Object.freeze({equivalent:(answer,expected)=>equal(answer,expected,{decimal:true})});
  }
})(globalThis);
