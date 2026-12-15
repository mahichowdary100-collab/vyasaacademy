const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('./parallel-missions.js');
test('53 distinct playable missions and deterministic solvable challenges',()=>{
  assert.equal(Object.values(M.worlds).reduce((n,w)=>n+w.mission.length,0),53);
  for(const [id,world] of Object.entries(M.worlds)){
    world.mission.forEach((_,level)=>{
      for(let seed=0;seed<30;seed++){
        const puzzle=M.challenge(id,level,seed,seed%5);
        assert.deepEqual(puzzle,M.challenge(id,level,seed,seed%5));
        assert.ok(M.accept(puzzle,puzzle.answer));
        assert.ok(!M.accept(puzzle,(puzzle.answer+1)%360));
        assert.ok(!M.accept(puzzle,-1));
        assert.ok(puzzle.first>=0&&puzzle.first<4&&puzzle.second>=0&&puzzle.second<4);
        const equivalent=M.accept(puzzle,(puzzle.answer+180)%360);
        assert.equal(equivalent,['parallel','repair','perpendicular'].includes(puzzle.type));
      }
    });
  }
});
