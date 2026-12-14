const test=require('node:test');
const assert=require('node:assert/strict');
const game=require('./letter-missions.js');
test('51 independently addressable deterministic missions',()=>{
  assert.equal(Object.values(game.worlds).reduce((n,w)=>n+w.labels.length,0),51);
  for(const [world,w] of Object.entries(game.worlds)){
    for(let level=0;level<w.labels.length;level++){
      for(let seed=1;seed<=30;seed++){
        const m=game.build(world,level,seed,(seed-1)%5);
        assert.deepEqual(m,game.build(world,level,seed,(seed-1)%5));
        assert.equal(game.validate(m,m.expected),true);
        assert.equal(game.validate(m,m.expected+'+1'),false);
        assert.ok(m.route>=1&&m.route<=4&&m.target>=1&&m.target<=4&&m.parts>=1&&m.parts<=3);
        if(m.expanded) assert.equal(game.validate(m,m.model),false);
      }
    }
  }
});
test('equivalent submissions may use a different term order',()=>{
  let m=game.build('factory',0,91);
  assert.equal(game.validate(m,m.expected.split(' + ').reverse().join('+')),true);
  assert.throws(()=>game.build('factory',8,1),RangeError);
});
