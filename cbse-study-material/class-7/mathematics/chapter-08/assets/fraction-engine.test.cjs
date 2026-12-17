'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const Q=require('./fraction-engine.js');
const M=require('./fraction-missions.js');
const f=x=>Q.parse(x);
const string=x=>Q.format(x);

test('exact products, fully reduced forms and large operands',()=>{
  for(const [a,b,wanted] of [['5','2/3','10/3'],['2/5','3','6/5'],['2/3','4/5','8/15'],
    ['12/7','5/24','5/14'],['14/15','25/42','5/9'],['3 3/4','9 3/5','36'],['0','-7/10','0']]){
    assert.equal(string(Q.mul(f(a),f(b))),wanted);
  }
  const number='90071992547409931234567890123';
  assert.equal(string(Q.mul(f(number+'/3'),f('3'))),number);
  assert.ok(Q.compare(f('90071992547409931234567890123/90071992547409931234567890124'),f('1'))<0);
});

test('division, reciprocal and zero rules',()=>{
  for(const [a,b,wanted] of [['3','2/3','9/2'],['1/5','1/2','2/5'],['2/3','3/5','10/9'],
    ['3 2/3','1 3/8','8/3'],['1/6','11/12','2/11'],['8/2','4/15','15'],['0','7/11','0']]){
    const quotient=Q.div(f(a),f(b));
    assert.equal(string(quotient),wanted);
    assert.equal(Q.compare(Q.mul(quotient,f(b)),f(a)),0);
  }
  assert.equal(string(Q.reciprocal(f('2 1/3'))),'3/7');
  assert.throws(()=>Q.reciprocal(f('0')),/zero/i);
  assert.throws(()=>Q.div(f('1/7'),f('0')),/zero/i);
  assert.throws(()=>Q.div(f('0'),f('0')),/zero/i);
});

test('fraction, decimal and mixed-number validation distinguishes mathematical value from formatting',()=>{
  for(const input of ['1/2','5/10','2/4','½','0.5','.50',' 0.500 ']){
    assert.equal(Q.equal(input,'1/2',{decimal:true}),true,input);
  }
  assert.equal(Q.equal('2/4','1/2',{simplest:true}),false);
  assert.equal(Q.equal('0.5','1/2'),false);
  assert.equal(Q.equal('1 2/4','3/2',{mixed:true,simplest:true}),false);
  assert.equal(Q.equal('1½','3/2',{mixed:true,simplest:true}),true);
  assert.equal(string(f('−2 3/5')),'-13/5');
  assert.equal(Q.mixed(f('-27/8')),'-3 3/8');
  assert.equal(string(f('1/-2')),'-1/2');
  for(const invalid of ['', '2 5/4','1/0','2 1/0','1 /','1/2/3','5 + 1','1e5','9'.repeat(120)]){
    assert.equal(Q.equal(invalid,'1/2',{decimal:true}),false,invalid);
  }
});

test('visual grid, exact units and whole-package inventory',()=>{
  assert.deepEqual(Q.overlap(f('3/4'),f('2/5')),{columns:4n,rows:5n,selected:6n,product:f('3/10')});
  assert.throws(()=>Q.overlap(f('8/7'),f('1/2')));
  assert.equal(string(Q.convert(f('1/3'),'kg','g')),'1000/3');
  assert.equal(string(Q.convert(f('2 1/2'),'h','min')),'150');
  assert.equal(string(Q.convert(f('3/4'),'m²','cm²')),'7500');
  assert.throws(()=>Q.convert(f('1'),'m','m²'));
  const result=Q.packages(f('7/2'),f('3/4'));
  assert.equal(result.complete,4n);
  assert.equal(string(result.remainder),'1/2');
  assert.equal(string(result.quotient),'14/3');
  assert.throws(()=>Q.inventory(f('2'),f('5/2')),/enough stock/);
  assert.throws(()=>Q.inventory(f('2'),f('-1')),/non-negative/);
  assert.equal(string(Q.inventory(f('5/2'),f('1 1/4'))),'5/4');
});

test('PDF answer checks for fractional shares and branch conservation',()=>{
  const land=f('5/6'), shares=[Q.mul(land,f('1/2')),Q.mul(land,f('1/3')),Q.mul(land,f('1/6'))];
  assert.deepEqual(shares.map(string),['5/12','5/18','5/36']);
  assert.equal(Q.compare(shares.reduce(Q.add,Q.zero),land),0);
  const sugar=Q.add(f('1/16'),f('1/32'));
  assert.equal(string(sugar),'3/32');
  assert.equal(string(Q.sub(Q.one,sugar)),'29/32');
  const donation=['1/2','2/3','3/4','1/5','1/16','1/4'].map(f).reduce(Q.mul,Q.one);
  assert.equal(string(donation),'1/1280');
  assert.equal(string(Q.mul(donation,f('1280'))),'1');
});

function solve(spec){
  const count=spec.requestedPieces??Number(Q.div(spec.target,spec.pieces[0]).n);
  let chosen=[];
  for(let i=0;i<count;i++){chosen=M.choose(spec,chosen,0);assert.ok(chosen,'available stock');}
  assert.equal(M.completed(spec,chosen),true,spec.title);
  assert.ok(Q.compare(spec.dispatch,spec.stock)<=0);
  assert.equal(M.completed(spec,[]),false);
}
test('all 60 game missions and six bonus modes are solvable with real stock transactions',()=>{
  for(const id of Object.keys(M.worlds)){
    for(let i=0;i<10;i++)for(let seed=0;seed<4;seed++)solve(M.challenge(id,i,seed));
  }
  for(const [id,settings] of Object.entries(M.bonus))solve(M.challenge(settings[2],0,0,id));
  const packing=M.challenge('market',2,1);
  assert.equal(M.completed(packing,[0,0,0,0,0,0,0,0]),false);
  assert.equal(M.choose(packing,[],999),null);
});
