const test = require('node:test');
const assert = require('node:assert/strict');
const {parse,format,equivalent,evaluate,grid,optimalCoinTargets}=require('./algebra-engine');

test('nested distributivity preserves all cross products and signs',()=>{
  assert.ok(equivalent('-(3x-2)(2x+5)','-6x²-11x+10'));
  assert.ok(equivalent('(a-b)(a³+a²b+ab²+b³)','a^4-b^4'));
  assert.ok(equivalent('(a+b)^3','a³+3a²b+3ab²+b³'));
});
test('fractions and decimals remain exact',()=>{
  assert.ok(equivalent('3a/2(a-b+1/5)','3/2a²-1.5ab+0.3a'));
  assert.equal(format(parse('1/3+1/6')),'1/2');
  assert.equal(equivalent('0.333333','1/3'),false);
});
test('power precedence handles unary signs',()=>{
  assert.equal(format(parse('-x²')),'−x^2');
  assert.ok(equivalent('(-x)²','x*x'));
  assert.equal(equivalent('x+x','x^2'),false);
});
test('signed grid yields exact cells and one collected result',()=>{
  assert.deepEqual(grid('2x+3','x-5'),{rows:['2x','3'],columns:['x','−5'],cells:[['2x^2','−10x'],['3x','−15']],result:'2x^2 − 7x − 15'});
});
test('parser rejects unsupported divisions and invalid syntax',()=>{
  for(const x of ['3/(x+1)','1/0','x^12','2**3','x+)','alert(1)!']) assert.throws(()=>parse(x));
});
test('minimal coin moves match the NCERT examples and larger triangles',()=>{
  assert.deepEqual(Array.from({length:9},(_,i)=>optimalCoinTargets(i+2).minimum),[1,2,3,5,7,9,12,15,18]);
});

test('exact substitution includes negative, zero and rational values',()=>{
  assert.equal(evaluate('(a-2b)(a+2b)',{a:'1/2',b:'-1/3'}),'−7/36');
  assert.equal(evaluate('xy+x-y',{x:0,y:'-2'}),'2');
  assert.throws(()=>evaluate('xyz',{x:1,y:2}));
  assert.throws(()=>evaluate('x',{x:'y+1'}));
});
test('zero terms and two unlike variables cancel only with matching signatures',()=>{
  assert.equal(format(parse('0x²+2ab-2ba+a²b-ab²')),'a^2b − ab^2');
  assert.equal(equivalent('(a+b)^2','a²+b²'),false);
});
test('grid products agree with independent arithmetic for signed parameters',()=>{
  for(let a=-4;a<=4;a++) for(let b=-4;b<=4;b++){
    const expr='('+a+'x+3)(x+('+b+'))';
    for(const x of [-2,0,5]) assert.equal(Number(evaluate(expr,{x}).replace('−','-')),(a*x+3)*(x+b) || 0);
  }
});
