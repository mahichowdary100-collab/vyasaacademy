const test=require('node:test');const assert=require('node:assert/strict');const E=require('./arithmetic-engine.js');
const expected=[['8 + 4 × 3','20'],['(8 + 4) × 3','36'],['48 ÷ 6 × 2','16'],['48 ÷ (6 × 2)','4'],['20 − 8 + 3','15'],['20 − (8 + 3)','9'],['18+6×4−8÷2','38'],['10−(−3+2)','11'],['−7+10−11','-8'],['(2+3)*4','20'],['1/3+1/6','1/2'],['1000000000000000000000*3','3000000000000000000000'],['{2+[3*4]}','14'],['0-(-8)','8'],['8/(-4)','-2'],['2--3','5'],['0/4','0']];
for(const [expr,result] of expected)test(expr,()=>assert.equal(E.format(E.evaluate(expr)),result));
for(const expr of ['5/0','3/(2-2)','2(3+4)','5+','[2+3)','(1+2','3.5+1','alert(1)','2**3','1,000','1 2',''])test('reject '+expr,()=>assert.throws(()=>E.evaluate(expr)));
test('independent product and quotient can be solved in either order',()=>{const tree=E.parse('18+6*4-8/2');const ready=E.eligible(tree);assert.equal(ready.length,2);for(const n of ready){const s=E.step(tree,n.id);assert.equal(E.format(E.evaluateNode(s.tree)),'38');}});
test('trace preserves exact value',()=>{const t=E.trace('8/(3+1)+1/3');assert.equal(t.value,'7/3');for(const step of t.steps)assert.equal(E.format(E.evaluate(step.expression)),'7/3');});
test('exact equivalence',()=>{assert.equal(E.equivalent('2/3+1/3','1'),true);assert.equal(E.equivalent('8+4*3','(8+4)*3'),false);});
test('puzzle enumeration',()=>{assert.deepEqual(E.missingOperators(8,4,3,35),['*']);assert.deepEqual(E.bracketOptions(8,4,3,20),['8+4*3','8+(4*3)']);});

test('brief additional mandatory values',()=>{
const items=[['36−4×(8−3)','16'],['6×(10+4)','84'],['25×(50−2)','1200'],['3×45+2×30−20','175'],['100−(20+5)','75'],['5×0+7','7'],['0÷5','0'],['9007199254740993+1','9007199254740994'],['7−(−3)','10'],['−(5+2)','-7'],['3×(−4)','-12'],['1÷3+2÷3','1']];for(const [e,v] of items)assert.equal(E.format(E.evaluate(e)),v,e);});
test('bounded input length and depth',()=>{assert.throws(()=>E.parse('1+'.repeat(160)+'1'));assert.throws(()=>E.parse('('.repeat(31)+'1'+')'.repeat(31)));assert.throws(()=>E.parse('9'.repeat(41)));});
