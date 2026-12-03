const test=require('node:test');
const assert=require('node:assert/strict');
const n=require('./number-engine');
const board=require('./navakankari');

test('division algorithm handles negative and large integers',()=>{
  for(const a of [-13n,-1n,0n,1n,13n,123456789012345678901234567890n]){
    for(const b of [1n,3n,7n,11n,99n]){
      const r=n.divide(a,b);
      assert.equal(r.quotient*b+r.remainder,a);
      assert.ok(r.remainder>=0n&&r.remainder<b);
    }
  }
  assert.throws(()=>n.mod(5,0),RangeError);
  assert.throws(()=>n.integer('5.5'),RangeError);
  assert.throws(()=>n.integer(Number.MAX_SAFE_INTEGER+1),RangeError);
});

test('shortcut residues match exact remainders for positive and negative inputs',()=>{
  for(let x=-997;x<=997;x+=3){
    for(const row of n.divisibility(x)){
      assert.equal(row.remainder,n.mod(x,row.divisor),x+' / '+row.divisor);
    }
  }
  assert.equal(n.mod(128,4),0n);
  assert.equal(n.alternatingSum(328105),-3);
});

test('least common multiple combines two divisibility tests',()=>{
  assert.equal(n.gcd(24,6),6n);
  assert.equal(n.lcm(4,6),12n);
  assert.equal(n.lcm(3,8),24n);
  assert.equal(n.lcm(0,8),0n);
  for(const a of [4,6,8,9,11])for(const b of [3,6,8,10,11]){
    for(let x=0;x<200;x++){
      assert.equal(x%a===0&&x%b===0,n.mod(x,n.lcm(a,b))===0n);
    }
  }
});

test('digital roots preserve mod-nine residues, including zero',()=>{
  assert.deepEqual(n.digitChain(489710),[489710n,29n,11n,2n]);
  assert.equal(n.digitalRoot(0),0);
  assert.equal(n.digitalRoot(9),9);
  assert.equal(n.digitalRoot(3+9),n.digitalRoot(3));
  assert.throws(()=>n.digitalRoot(-1),RangeError);
  for(let x=0;x<1000;x++)assert.equal(n.mod(n.digitalRoot(x),9),n.mod(x,9));
});

test('all eight four-term sign patterns preserve even parity',()=>{
  for(let x=-12;x<15;x++){
    const rows=n.signPatterns(x);
    assert.equal(rows.length,8);
    assert.ok(rows.every(row=>row.result%2n===0n));
    assert.equal(rows[3].result,-4n);
  }
});

test('all fifteen prescribed cryptarithms return their complete valid sets',()=>{
  const cases={
    'A1+1B=B0':['71+19=90'],'AB+37=6A':['25+37=62'],
    'ON+ON+ON=PO':['17+17+17=51','24+24+24=72','31+31+31=93'],
    'QR+QR+QR=PRR':['85+85+85=255'],'PQ*8=RS':['12*8=96'],'GH*H=9K':['24*4=96'],
    'BYE*6=RAY':['105*6=630'],'UT*3=PUT':['50*3=150'],'AB*5=BC':['19*5=95'],
    'L2N*2=2NP':['124*2=248','125*2=250'],'XY*4=ZX':['23*4=92'],
    'PP*QQ=PRP':['22*11=242','33*11=363','44*11=484'],'JK*6=KKK':['74*6=444'],
    'EF*E=GGG':['37*3=111'],'WOW*5=MEOW':['575*5=2875']
  };
  for(const [puzzle,expected] of Object.entries(cases)){
    const result=n.solve(puzzle).map(r=>r.left.join(r.operation)+'='+r.right);
    assert.deepEqual(result.sort(),expected.sort(),puzzle);
  }
});

test('cryptarithm validation rejects unsupported or ambiguous input forms',()=>{
  assert.deepEqual(n.solve('AB*2=BA'),[]);
  assert.deepEqual(n.solve('AB+BA=CD'),[]);
  assert.equal(n.solve('AA*B=CC').length,4);
  for(const parse of ['AB-1=CD','AB+1=00','x+y=z=w','ABCDEFGH+1=XYZ','a.b+1=AB']){
    assert.throws(()=>n.solve(parse),RangeError);
  }
});

test('Navakankari placement protects turn order and allows a legal capture',()=>{
  let s=board.start();
  assert.equal(board.lines.length,16);
  s=board.move(s,0);
  assert.equal(s.turn,2);
  assert.equal(board.move(s,0),null);
  for(const p of [8,1,9,2])s=board.move(s,p);
  assert.equal(s.capture,true);
  assert.equal(s.turn,1);
  s=board.move(s,8);
  assert.equal(s.board[8],0);
  assert.equal(s.turn,2);
});

test('Navakankari movement follows only connected board points',()=>{
  const s=board.start();
  s.remaining=[0,0,0];
  [0,2,4].forEach(p=>{s.board[p]=1;});
  [8,10,12].forEach(p=>{s.board[p]=2;});
  assert.equal(board.move(s,6,0),null);
  assert.equal(board.move(s,1,0).board[1],1);
  const capture={...s,capture:true,board:[...s.board]};
  capture.board[9]=2;
  assert.equal(board.move(capture,8),null);
});



test('missing-digit tests distinguish multiple valid answers from a leading zero',()=>{
  assert.deepEqual(n.missingDigits('31X5',9).filter(x=>x.first===0n).map(x=>x.digit),[0,9]);
  assert.equal(n.missingDigits('X2',3)[0].valid,false);
  assert.deepEqual(n.missingDigits('64X',2,9).filter(x=>x.first===0n&&x.second===0n).map(x=>x.digit),[8]);
});

test('a digit-sum match can miss a numerical error and 4 and 6 do not imply 24',()=>{
  assert.equal(n.digitalRoot(17*23),n.digitalRoot(400));
  assert.notEqual(17*23,400);
  assert.equal(n.mod(12,4),0n);
  assert.equal(n.mod(12,6),0n);
  assert.equal(n.mod(12,24),12n);
});

test('a multi-column eight-letter puzzle is constrained without exhaustive raw permutations',()=>{
  const solutions=n.solve('SEND+MORE=MONEY');
  assert.deepEqual(solutions.map(x=>x.left.join('+')+'='+x.right),['9567+1085=10652']);
});
