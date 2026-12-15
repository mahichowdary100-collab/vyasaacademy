const test=require('node:test');
const assert=require('node:assert/strict');
const G=require('./parallel-geometry.js');
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-6,actual+' ≠ '+expected);

test('linear and vertical pairs are exact',()=>{
  for(const [given,other] of [[35,145],[47,133],[90,90],[76,104],[115,65]]){
    assert.equal(G.linearPair(given),other);
    const cross=G.anglesAt(G.oriented([0,0],0),G.oriented([0,0],given));
    [given,other,given,other].forEach((v,i)=>near(cross[i],v));
    near(cross.reduce((a,b)=>a+b),360);
  }
});
test('classify lines and distinguish infinite lines from segments',()=>{
  const a=G.line([0,0],[1,0]);
  assert.equal(G.relationship(a,G.line([2,0],[3,0])),'coincident');
  assert.equal(G.relationship(a,G.line([0,1],[1,1])),'parallel');
  assert.equal(G.relationship(a,G.line([2,1],[2,2])),'perpendicular');
  assert.deepEqual(G.intersection(a,G.line([2,1],[2,2])),[2,0]);
  assert.equal(G.intersection(a,G.line([2,1],[2,2]),true),null);
  assert.equal(G.relationship(a,G.oriented([0,1],.00001)),'intersecting');
  assert.throws(()=>G.line([1,1],[1,1]),RangeError);
});
test('transversal classifications are invariant under rotation, reflection and reordering',()=>{
  for(const angle of [35,68,82,90,115,127]){
    for(const rotation of [0,20,90,175,300]){
      for(const reflected of [false,true]){
        const t=G.oriented([0,0],rotation);
        const p=G.direction(rotation).map(x=>x*7);
        const turn=rotation+(reflected?-angle:angle);
        const a=G.oriented([0,0],turn), b=G.oriented(p,turn);
        for(const [first,second] of [[a,b],[b,a]]){
          const configuration=G.transversal(first,second,t);
          assert.equal(configuration.parallel,true);
          const counts={};
          configuration.sectors.forEach((left,i)=>{
            configuration.sectors.slice(i+1).forEach(right=>{
              const type=G.classify(left,right);
              counts[type]=(counts[type]??0)+1;
              const expected=G.inferredAngle(type,left.measure,true);
              if(expected!==null)near(right.measure,expected);
            });
          });
          assert.deepEqual(counts,{'linear pair':8,'vertically opposite':4,'corresponding':4,'alternate interior':2,'alternate exterior':2,'same-side interior':2,'other':6});
        }
      }
    }
  }
});
test('refuse parallel-only deductions and degenerate transversals',()=>{
  const a=G.oriented([0,0],65),b=G.oriented([5,0],75),t=G.oriented([0,0],0);
  const configuration=G.transversal(a,b,t);
  assert.equal(configuration.parallel,false);
  assert.equal(G.classify(configuration.sectors[0],configuration.sectors[4]),'corresponding');
  near(configuration.sectors[0].measure,65);
  near(configuration.sectors[4].measure,75);
  assert.equal(G.inferredAngle('corresponding',65,false),null);
  assert.throws(()=>G.transversal(a,G.oriented([0,0],75),t),RangeError);
});
test('reflect through a crease and construct a perpendicular bisector',()=>{
  const one=[2,7],other=[6,3];
  const crease=G.bisectFold(one,other);
  G.reflect(one,crease).forEach((v,i)=>near(v,other[i]));
  assert.equal(G.relationship(crease,G.line(one,other)),'perpendicular');
  assert.equal(G.relationship(G.oriented([0,0],25),G.oriented([0,4],25)),'parallel');
});
