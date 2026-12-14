(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.VyasaDecimal=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';const pow=n=>10n**BigInt(n),abs=n=>n<0n?-n:n;
function decimal(c,s=0){if(!Number.isInteger(s)||s<0||s>36||abs(c).toString().length>100)throw Error('Decimal exceeds the supported precision.');return {c,s};}
function parse(x){if(x&&typeof x==='object'&&typeof x.c==='bigint')return decimal(x.c,x.s);const t=String(x).trim().replace(/[−–]/g,'-');if(t.length>90||!/^[-+]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(t))throw Error('Enter a valid decimal, with at most one decimal point.');const sign=t[0]==='-'?-1n:1n;const z=t.replace(/^[-+]/,'').split('.'),scale=(z[1]||'').length;if(scale>18)throw Error('Use at most 18 fractional digits.');return decimal(sign*BigInt((z[0]||'0')+(z[1]||'')),scale);}
function align(a,b){a=parse(a);b=parse(b);const s=Math.max(a.s,b.s);return {a:a.c*pow(s-a.s),b:b.c*pow(s-b.s),s};}
function add(a,b){const q=align(a,b);return decimal(q.a+q.b,q.s);}
function sub(a,b){const q=align(a,b);return decimal(q.a-q.b,q.s);}
function cmp(a,b){const q=align(a,b);return q.a<q.b?-1:q.a>q.b?1:0;}
function format(v,trim=true){v=parse(v);let {c,s}=v;if(trim)while(s&&c%10n===0n){c/=10n;s--;}let z=abs(c).toString().padStart(s+1,'0');if(s)z=z.slice(0,-s)+'.'+z.slice(-s);return (c<0n?'-':'')+z;}
function atScale(v,s){v=parse(v);if(s<v.s){const f=pow(v.s-s);if(v.c%f)throw Error('Requested scale would lose precision.');return decimal(v.c/f,s);}return decimal(v.c*pow(s-v.s),s);}
function gcd(a,b){a=abs(a);b=abs(b);while(b){const t=a%b;a=b;b=t;}return a||1n;}
function fraction(v){v=parse(v);const d=pow(v.s),g=gcd(v.c,d);return {n:v.c/g,d:d/g};}
function fromRatio(n,d){if(!d)throw Error('Division by zero.');if(d<0n){d=-d;n=-n;}const g=gcd(n,d);n/=g;d/=g;let s=0;while(d!==1n&&s<36){if(d%2n!==0n&&d%5n!==0n)throw Error('The conversion does not have a finite decimal representation.');if(d%10n===0n)d/=10n;else if(d%2n===0n){d/=2n;n*=5n;}else{d/=5n;n*=2n;}s++;}if(d!==1n)throw Error('Result exceeds supported decimal precision.');return decimal(n,s);}
const units={mm:['length',1n],cm:['length',10n],m:['length',1000n],km:['length',1000000n],mg:['mass',1n],g:['mass',1000n],kg:['mass',1000000n],paise:['money',1n],rupee:['money',100n],seconds:['time',1n],minutes:['time',60n],hours:['time',3600n],inches:['customary length',1n],feet:['customary length',12n]};
function convert(x,from,to){if(!Object.hasOwn(units,from)||!Object.hasOwn(units,to))throw Error('Select a supported unit.');if(units[from][0]!==units[to][0])throw Error('These units measure different quantities.');const v=parse(x),r=fromRatio(v.c*units[from][1],pow(v.s)*units[to][1]);if(to==='paise'&&r.s&&r.c%pow(r.s)!==0n)throw Error('Fractional paise are not supported.');return r;}
function paise(v){const r=convert(v,'rupee','paise');return atScale(r,0).c;}
function money(p){return format(decimal(BigInt(p),2),false);}
function expanded(v){v=parse(v);const z=abs(v.c).toString().padStart(v.s+1,'0'),parts=[];for(let i=0;i<z.length;i++){const d=BigInt(z[i]),place=z.length-i-1-v.s;if(d)parts.push({digit:Number(d),power:place,value:format(place>=0?decimal(d*pow(place)):decimal(d,-place))});}return {negative:v.c<0n,parts};}
function numberName(value){
 const str=format(parse(value),false),ones=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
 const digitWords=s=>[...s].map(x=>ones[Number(x)]).join(' ');
 function words(n){if(n<20n)return ones[Number(n)];if(n<100n)return tens[Number(n/10n)]+(n%10n?' '+ones[Number(n%10n)]:'');for(const [unit,label] of [[100000000000n,'kharab'],[1000000000n,'arab'],[10000000n,'crore'],[100000n,'lakh'],[1000n,'thousand'],[100n,'hundred']])if(n>=unit)return words(n/unit)+' '+label+(n%unit?' '+words(n%unit):'');}
 const [w,f]=str.replace('-','').split('.');
 return (str.startsWith('-')?'minus ':'')+(w.length>15?digitWords(w):words(BigInt(w)))+(f?' point '+digitWords(f):'');
}
function trace(a,b,op){const q=align(a,b),lhs=decimal(q.a,q.s),rhs=decimal(q.b,q.s),result=op==='+'?add(lhs,rhs):op==='-'?sub(lhs,rhs):(()=>{throw Error('Use + or −.');})();let steps=[{text:'Align decimal places: '+format(lhs,false)+' '+op+' '+format(rhs,false)}],columns=[];
 if(q.a>=0n&&q.b>=0n&&(op==='+'||q.a>=q.b)){const x=q.a.toString(),y=q.b.toString(),len=Math.max(x.length,y.length,q.s+1),aa=x.padStart(len,'0'),bb=y.padStart(len,'0');let carry=0;for(let i=len-1;i>=0;i--){let u=Number(aa[i]),v=Number(bb[i]),incoming=carry,raw=op==='+'?u+v+carry:u-v-carry;carry=op==='+'?Math.floor(raw/10):raw<0?1:0;const digit=(raw+10)%10;columns.push({place:len-1-i-q.s,a:u,b:v,incoming,digit,outgoing:carry});steps.push({text:'Place 10^'+(len-1-i-q.s)+': '+u+' '+op+' '+v+(incoming?' '+op+' '+incoming:'')+' = '+raw+'; write '+digit+(carry?(op==='+'?', carry 1':', borrow 1'):'')+'.'});}if(op==='+'&&carry)steps.push({text:'Write the remaining carry in the next place.'});}
 else steps.push({text:'Use signed aligned coefficients: '+q.a+' '+op+' '+q.b+'.'});
 steps.push({text:'Exact aligned result: '+format(result,false)+'; equivalent simplified form '+format(result)+'.'});return {lhs:format(lhs,false),rhs:format(rhs,false),result:format(result,false),canonical:format(result),scale:q.s,columns,steps};}
function snap(x,start,increment){const q=align(sub(x,start),increment);if(q.b<=0n)throw Error('Step must be positive.');const sign=q.a<0n?-1n:1n;const magnitude=abs(q.a),k=(magnitude*2n+q.b)/(q.b*2n);const v=parse(increment);return add(start,decimal(sign*k*v.c,v.s));}
function closest(target,candidates){if(!candidates.length)throw Error('Provide at least one value.');let distance=null,out=[];for(const c of candidates){const d=sub(c,target),v=decimal(abs(d.c),d.s);const compare=distance===null?-1:cmp(v,distance);if(compare<0){distance=v;out=[c];}else if(compare===0)out.push(c);}return out;}
return {parse,decimal,pow,align,add,sub,cmp,format,atScale,fraction,fromRatio,convert,paise,money,expanded,numberName,trace,snap,closest,units};
});
