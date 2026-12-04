const assert=require("node:assert/strict");
const {test}=require("node:test");
const E=require("./dots-engine");
test("means handle fractional sharing and transformations",()=>{
  assert.equal(E.mean([2,2,4,7]),3.75);
  assert.equal(E.mean([2,2,4,7].map(x=>3-2*x)),3-2*3.75);
  assert.throws(()=>E.mean([]));
});
test("medians sort numbers, preserve input and use middle ranks",()=>{
  const data=[20,2,13,4];
  assert.equal(E.median(data),8.5);
  assert.deepEqual(data,[20,2,13,4]);
  assert.equal(E.median([5,12,3,4,4]),4);
});
test("appending the current mean keeps it unchanged",()=>{
  const data=[2,4,7,11];
  assert.equal(E.mean([...data,6]),E.mean(data));
  assert.equal(E.mean([...data,11]),7);
});
test("frequency weights and cumulative ranks agree with expanded data",()=>{
  const expanded=[1,1,3,3,3,3,3,6,6,6];
  const x=E.frequency([[6,3],[1,2],[3,5],[7,0]]);
  assert.equal(x.count,10);
  assert.equal(x.mean,E.mean(expanded));
  assert.equal(x.median,E.median(expanded));
  assert.equal(E.frequency([[4,2],[10,2]]).median,7);
  for(const f of [-1,1.5,NaN])assert.throws(()=>E.frequency([[2,f]]));
  assert.throws(()=>E.frequency([[2,0]]));
});
test("inputs reject invalid readings and durations handle midnight correctly",()=>{
  assert.deepEqual(E.parseList("3, -2.75 4"),[3,-2.75,4]);
  assert.throws(()=>E.parseList("NaN"));
  assert.throws(()=>E.parseList("99999999999999"));
  assert.equal(E.duration("06:35","18:10"),695);
  assert.equal(E.duration("23:45","00:20",true),35);
  assert.throws(()=>E.duration("23:45","00:20",false));
  assert.throws(()=>E.clock("25:10"));
});
test("sheet functions respect ranges, ignore blanks and include numeric zero",()=>{
  const matrix=[["4","=SUM(A1:A4)"],["0","=AVERAGE(A1:A4)"],["","=MEDIAN(A1:A4)"],["8","=COUNT(A1:A4)"]];
  const x=E.spreadsheet(matrix);
  assert.equal(x.get("B1"),12);
  assert.equal(x.get("B2"),4);
  assert.equal(x.get("B3"),4);
  assert.equal(x.get("B4"),3);
});
test("sheet arithmetic applies precedence and reads rectangular ranges",()=>{
  const x=E.spreadsheet([["2","3","=SUM(A1:B2)-2*(A1+B1)"],["4","5","=MIN(A1:B2)+MAX(A1:B2)"]]);
  assert.equal(x.get("C1"),4);
  assert.equal(x.get("C2"),7);
  const next=E.spreadsheet([["10","3","=A1+B1"]]);
  assert.equal(next.get("C1"),13);
});
test("sheet rejects cycles, invalid references, executable tokens, and division by zero",()=>{
  const sheet=E.spreadsheet([["=B1","=A1","=B9","=5/0","=NOPE(1)","=1+alert('x')"]]);
  assert.throws(()=>sheet.get("A1"),/Circular/);
  assert.throws(()=>sheet.get("C1"),/REF/);
  assert.throws(()=>sheet.get("D1"),/DIV\/0/);
  assert.throws(()=>sheet.get("E1"),/Unknown function/);
  assert.throws(()=>sheet.get("F1"),/Unknown formula token/);
});
test("quoted CSV round trips and exported formula-like text is protected",()=>{
  const parsed=E.parseCsv('"April, first","5"\r\n"Lines\ninside","a""b"');
  assert.deepEqual(parsed,[["April, first","5"],["Lines\ninside",'a"b']]);
  assert.equal(E.csvCell("=SUM(A1:A2)",{imported:true}),"'=SUM(A1:A2)");
  assert.equal(E.csvCell("-4",{imported:true}),"-4");
  assert.throws(()=>E.parseCsv('"not closed'));
});
test("Hex recognizes six-neighbour chains and preserves opposing paths",()=>{
  const board=new Uint8Array(9);
  [1,3,6].forEach(i=>board[i]=1);
  assert.deepEqual(E.winningPath(board,3,1),[1,3,6]);
  assert.deepEqual(E.winningPath(board,3,2),[]);
  [0,4,8].forEach(i=>board[i]=2);
  assert.deepEqual(E.winningPath(board,3,2),[]);
  const other=new Uint8Array(25);
  [10,11,12,13,14].forEach(i=>other[i]=2);
  assert.deepEqual(E.winningPath(other,5,2),[10,11,12,13,14]);
});
