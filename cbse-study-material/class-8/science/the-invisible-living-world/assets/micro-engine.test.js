const assert=require("node:assert/strict");
const {test}=require("node:test");
const E=require("./micro-engine");
test("total magnification is the product of the supported lens powers",()=>{
  assert.equal(E.optics(10,4).magnification,40);
  assert.equal(E.optics(10,40).magnification,400);
  assert.equal(E.optics(15,40).magnification,600);
  assert.throws(()=>E.optics(20,4),/supported/);
});
test("high objective narrows the relative field",()=>{
  assert.equal(E.optics(10,4).fieldFraction,1);
  assert.equal(E.optics(10,40).fieldFraction,.1);
});
test("optical state bounds and neutral settings",()=>{
  const neutral=E.opticalView(10,4,50,100,0,0);
  assert.equal(neutral.blur,0);
  assert.equal(neutral.brightness,1);
  assert.equal(neutral.scale,1);
  assert.equal(E.opticalView(15,40,0,140,-100,100).x,-1);
  assert.throws(()=>E.opticalView(10,4,-1,100,0,0),/range/);
  assert.throws(()=>E.opticalView(10,4,50,NaN,0,0),/range/);
});
test("correct order and invalid variants",()=>{
  assert.equal(E.checkOrder(["Cell","Tissue","Organ","Organ system","Organism"]),true);
  assert.equal(E.checkOrder(["Tissue","Cell","Organ","Organ system","Organism"]),false);
  assert.equal(E.checkOrder(["Cell","Tissue"]),false);
});
test("bacterial model uses a nucleoid without a membrane-bound nucleus",()=>{
  const model=E.structures.bacterial.map(x=>x[0]);
  assert.ok(model.includes("Nucleoid"));
  assert.ok(!model.includes("Nucleus"));
  assert.ok(!model.includes("Chloroplasts"));
});
test("the represented green plant and animal cells distinguish shared and unique structures",()=>{
  const plant=E.structures.plant.map(x=>x[0]), animal=E.structures.animal.map(x=>x[0]);
  assert.ok(plant.includes("Chloroplasts")&&plant.includes("Cell wall"));
  assert.ok(animal.every(s=>plant.includes(s)));
  assert.ok(!animal.includes("Cell wall"));
});
test("the shared inquiry engine checks recorded contrasts",()=>{
  globalThis.VyasaInquiry=require("../../exploring-the-investigative-world-of-science/assets/inquiry-engine");
  delete require.cache[require.resolve("./micro-engine")];
  const linked=require("./micro-engine");
  assert.equal(linked.compare([0,0],[1,0]).fair,true);
  assert.equal(linked.compare([0,0],[1,1]).fair,false);
  delete globalThis.VyasaInquiry;
});
