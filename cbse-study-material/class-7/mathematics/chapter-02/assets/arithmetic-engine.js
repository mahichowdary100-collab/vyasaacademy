(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.VyasaArithmetic=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const abs=x=>x<0n?-x:x;
function gcd(a,b){a=abs(a);b=abs(b);while(b){const r=a%b;a=b;b=r;}return a||1n;}
function rational(n,d=1n){if(d===0n)throw new Error('Division by zero is undefined.');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);n/=g;d/=g;if(abs(n).toString().length>180||d.toString().length>180)throw new Error('Result is too large.');return {n,d};}
function format(v){return v.d===1n?v.n.toString():v.n.toString()+'/'+v.d.toString();}
function apply(op,a,b){if(op==='+')return rational(a.n*b.d+b.n*a.d,a.d*b.d);if(op==='-')return rational(a.n*b.d-b.n*a.d,a.d*b.d);if(op==='*')return rational(a.n*b.n,a.d*b.d);if(op==='/')return rational(a.n*b.d,a.d*b.n);throw new Error('Unsupported operation.');}
function lex(input){const s=String(input).replace(/×/g,'*').replace(/÷/g,'/').replace(/[−–]/g,'-');if(s.length>220)throw new Error('Use at most 220 characters.');const tokens=[];let i=0;while(i<s.length){const ch=s[i];if(/\s/.test(ch)){i++;continue;}if(/\d/.test(ch)){const start=i;while(i<s.length&&/\d/.test(s[i]))i++;const raw=s.slice(start,i);if(raw.length>40)throw new Error('Use at most 40 digits per number.');tokens.push(raw);}else if('+-*/()[]{}'.includes(ch)){tokens.push(ch);i++;}else throw new Error('Unsupported symbol: '+ch);}if(tokens.length>120)throw new Error('Too many tokens.');return tokens;}
const closes={'(':')','[':']','{':'}'};let seq=0;
function parse(input){const t=lex(input);let i=0,depth=0;seq=0;
 function node(kind,parts){return {id:++seq,kind,...parts};}
 function primary(){if(++depth>30)throw new Error('Too many nested groups or signs.');let v=t[i++],out;if(v==='+'||v==='-'){out=node('unary',{op:v,child:primary()});}else if(Object.hasOwn(closes,v)){out=sum();if(t[i++]!==closes[v])throw new Error('Mismatched or unclosed brackets.');}else if(v!==undefined&&/^\d+$/.test(v)){out=node('number',{value:rational(BigInt(v))});}else throw new Error('Expected a number or bracket.');depth--;return out;}
 function product(){let lhs=primary();while(t[i]==='*'||t[i]==='/'){const op=t[i++];lhs=node('binary',{op,left:lhs,right:primary()});}return lhs;}
 function sum(){let lhs=product();while(t[i]==='+'||t[i]==='-'){const op=t[i++];lhs=node('binary',{op,left:lhs,right:product()});}return lhs;}
 if(!t.length)throw new Error('Enter an expression.');const result=sum();if(i!==t.length)throw new Error('Unexpected token: '+t[i]+'. Use an explicit operation between groups.');return result;}
function evaluateNode(n){if(n.kind==='number')return n.value;if(n.kind==='unary'){const v=evaluateNode(n.child);return n.op==='-'?rational(-v.n,v.d):v;}return apply(n.op,evaluateNode(n.left),evaluateNode(n.right));}
function display(n){if(n.kind==='number'){const x=format(n.value);return n.value.d!==1n||n.value.n<0n?'('+x+')':x;}if(n.kind==='unary')return n.op+display(n.child);return '('+display(n.left)+' '+({'*':'×','/':'÷','-':'−','+':'+'}[n.op])+' '+display(n.right)+')';}
function eligible(n){if(n.kind==='number')return [];if(n.kind==='unary')return n.child.kind==='number'?[n]:eligible(n.child);if(n.left.kind==='number'&&n.right.kind==='number')return [n];return [...eligible(n.left),...eligible(n.right)];}
function replace(n,id){if(n.id===id)return {id:n.id,kind:'number',value:evaluateNode(n)};if(n.kind==='unary')return {...n,child:replace(n.child,id)};if(n.kind==='binary')return {...n,left:replace(n.left,id),right:replace(n.right,id)};return n;}
function step(ast,id){const chosen=eligible(ast).find(n=>n.id===id);if(!chosen)throw new Error('Select an operation whose operands have already been evaluated.');const value=evaluateNode(chosen),tree=replace(ast,id);return {tree,operation:display(chosen),value:format(value),expression:display(tree)};}
function evaluate(input){return evaluateNode(parse(input));}
function trace(input){let tree=parse(input),steps=[];while(tree.kind!=='number'){const next=step(tree,eligible(tree)[0].id);steps.push({operation:next.operation,value:next.value,expression:next.expression});tree=next.tree;}return {value:format(tree.value),steps};}
function equivalent(a,b){const x=evaluate(a),y=evaluate(b);return x.n===y.n&&x.d===y.d;}
function missingOperators(a,b,c,target){const out=[];for(const op of ['+','-','*','/']){try{const e=a+op+b+'+'+c;if(equivalent(e,String(target)))out.push(op);}catch{}}return out;}
function bracketOptions(a,b,c,target){return [a+'+'+b+'*'+c,'('+a+'+'+b+')*'+c,a+'+('+b+'*'+c+')'].filter(x=>equivalent(x,String(target)));}
return {rational,format,apply,lex,parse,evaluate,evaluateNode,display,eligible,step,trace,equivalent,missingOperators,bracketOptions};
});
