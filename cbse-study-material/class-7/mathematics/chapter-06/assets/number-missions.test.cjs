const test=require("node:test");
const assert=require("node:assert/strict");
const N=require("./number-reasoning.js");
const G=require("./number-missions.js");
test("all 60 missions yield solvable deterministic challenges",()=>{
  let count=0;
  for(const [id,world] of Object.entries(G.worlds))world.levels.forEach((_,i)=>{
    count++;
    for(let seed=0;seed<30;seed++){
      const d=seed%5,m=G.puzzle(id,i,seed,d);
      assert.deepEqual(m,G.puzzle(id,i,seed,d));
      const expected=m.kind==="parityGrid"?m.values.flat():m.values?m.values.flat():m.ranks??(m.beats?Array(m.beats).fill(1):m.mapping??(m.next?{next:m.next,parity:N.parity(m.next)}:m.correct??{pairs:Math.floor(m.result/2),leftover:m.result%2}));
      assert.equal(G.accepted(m,expected),true,id+" "+i);
      if(Array.isArray(expected))assert.ok(!G.accepted(m,[]));
      assert.ok(m.first>=0&&m.first<4&&m.second>=0&&m.second<4);
    }
  });
  assert.equal(count,60);
});
