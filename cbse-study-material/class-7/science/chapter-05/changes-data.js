(function(root,make){
  const lesson=make();
  if(typeof module==="object"&&module.exports)module.exports=lesson;
  else root.ChangesLessons=lesson;
})(globalThis,function(){
  const categories=["Physical change","Chemical change","Both kinds of change"];
  const scenarios=[
    ["Folding paper",0,"Shape changes. The material remains paper.","paper"],
    ["Tearing paper",0,"The paper remains paper even though the sheet cannot readily be restored.","paper"],
    ["Melting ice",0,"Solid water becomes liquid water.","ice"],
    ["Drying wet cloth",0,"Water evaporates while the fabric remains the same.","water"],
    ["Making curd",1,"Bacteria form lactic acid and the milk changes composition and texture.","food"],
    ["Rusting iron",1,"Iron forms new iron compounds in moist, oxygenated conditions.","rust"],
    ["Vinegar with baking soda",1,"The reaction produces carbon dioxide and other products.","gas"],
    ["Burning a candle",2,"Wax melts and vapourises. Wax vapour also reacts with oxygen.","candle"],
    ["Soil formation from rocks",2,"Physical breakage and chemical weathering can both contribute.","earth"],
    ["Breaking rock into fragments",0,"The rock pieces change size without requiring a new material.","earth"]
  ];
  const phases=[
    ["Melting","Solid → liquid","Heat transfers to the ice. Its particles can move past one another.","solid","liquid"],
    ["Freezing","Liquid → solid","Cooling allows particles to settle into a solid structure.","liquid","solid"],
    ["Evaporation","Liquid → gas","Some particles leave the liquid at its surface.","liquid","gas"],
    ["Condensation","Gas → liquid","As the gas cools, water can collect as liquid droplets.","gas","liquid"],
    ["Boiling","Liquid → gas","Vapour bubbles form within the liquid when it boils.","liquid","gas"]
  ];
  const reversible=[
    ["Water melting","Freeze the resulting water","Ice can return. This is a reversible physical change.",true,"ice"],
    ["Rolling a mat","Unroll the mat","The material can usually return to its starting shape.",true,"paper"],
    ["Tearing paper","Try to restore the whole sheet","The pieces remain paper. Ordinary handling cannot restore the original sheet.",false,"paper"],
    ["Cooking batter","Try to recover the original batter","Cooling the cooked food does not restore the starting batter.",false,"food"],
    ["Rusting iron","Try to restore original iron by rinsing","Rinsing cannot undo the process that formed the iron compounds.",false,"rust"]
  ];
  const gas=[
    ["Vinegar + baking soda","Fizzing. Limewater becomes milky.","Carbon dioxide formed. Calcium carbonate causes the cloudy appearance.",true],
    ["Lemon juice + baking soda","Fizzing. Limewater becomes milky.","The acid reacts with hydrogen carbonate. The gas is carbon dioxide.",true],
    ["Vinegar + common salt","No characteristic fizz. Limewater stays clear.","In this comparison there is no carbon dioxide-producing acid–hydrogen carbonate reaction.",false],
    ["Lemon juice + vinegar","No characteristic fizz. Limewater stays clear.","Mixing two acidic liquids does not give the same gas-producing reaction.",false],
    ["Baking soda + water","No characteristic fizz. Limewater stays clear.","Dissolving baking soda in plain water is the comparison.",false]
  ];
  const evidence=[
    ["Air introduced into tap water","Bubbles, water stays clear","Air was introduced. The bubbles alone do not show that a gas was made.",false],
    ["Carbon dioxide in limewater","Cloudiness and white solid","Calcium carbonate is a new product and supplies evidence of a chemical change.",true],
    ["Boiling water","Bubbles of water vapour","The water changes state. Bubbles alone are insufficient evidence of a new substance.",false],
    ["A moist iron nail","Brown deposit","The rust includes newly formed iron compounds.",true],
    ["Mixing two food dyes","Different-looking colour","An appearance change alone does not identify a newly formed substance.",false]
  ];
  const conditions=[
    ["Dry air","Little available moisture",0],
    ["Water with little oxygen","Fresh air excluded in this model",0],
    ["Water and air","Moisture and oxygen available",1]
  ];
  const kitchen=[
    ["Chopping vegetables",0,"The pieces become smaller; the cutting step preserves substance identity.","food"],
    ["Curd forming",1,"Bacterial activity forms lactic acid and alters milk proteins.","food"],
    ["Cooking batter",1,"Heat changes food composition and structure. Other physical steps may occur too.","food"],
    ["Drying a wet plate",0,"Water evaporates and remains water.","water"],
    ["Fermentation for bread",1,"Yeast metabolism can produce carbon dioxide, contributing to rising dough.","gas"]
  ];
  const world=[
    ["Weathering","Rock changes in place.","Roots can widen cracks physically. Minerals can also change chemically."],
    ["Erosion","Water, wind or gravity transports material.","Sediment moves away from the place where fragments formed."],
    ["Deposition","Transported material settles.","It can occur when water slows and can no longer carry the same grains."],
    ["Ripening","Chemical and biological changes can affect colour, sweetness and texture.","Ripening is commonly desirable when food is ready to eat."],
    ["Composting","Organisms break down organic matter.","Controlled decomposition can be useful. Spoiling stored food is another context."],
    ["Human-induced changes","Some changes are deliberate. Their effects depend on context.","Cooking is useful; emissions from fuel burning can be unwanted."]
  ];
  const quiz={
    detective:["Physical or Chemical Change Detective","compare",scenarios.map(([name,answer,because])=>[name+". How should you classify the overall change?",categories,answer,because])],
    desirable:["Desirable or Undesirable Change Challenge","food",[
      ["Fruit ripens just before eating. How is the change usually viewed here?",["Useful","Unwanted","No effect possible"],0,"Ripening is often desirable for fruit intended to be eaten soon."],
      ["A gate rusts and weakens. How is the change viewed?",["Useful","Unwanted","Physics cannot describe it"],1,"Rusting damages ordinary iron or steel in this context."],
      ["How would you classify decomposition in compost and in stored food?",["Always useful","Always unwanted","It depends on the context"],2,"Decomposition can be useful in compost and unwanted during storage."]]],
    mistake:["Find the Scientific Mistake","compare",[
      ["Which rule is wrong?",["Every irreversible change is chemical","Ice remains water when it melts","A new product supports a chemical change"],0,"Tearing paper is a physical change that is not easily reversed."],
      ["Which claim needs correction?",["Carbon dioxide can cloud limewater","Every bubble proves a chemical change","Freezing wax is physical"],1,"The vapour bubbles of boiling water are a physical effect."]]],
    knowledge:["Quick Knowledge Check","states",[
      ["Which phase change forms liquid water from vapour?",["Combustion","Condensation","Rusting"],1,"Condensation converts a gas to liquid."],
      ["Which result gives evidence of a new substance?",["An identified calcium carbonate solid","A folded sheet of paper","Some water freezes"],0,"Calcium carbonate is a new product in the limewater reaction."]]],
    escape:["Science Transformation Escape Room","mind",[
      ["The Frozen Chamber · Identify melting ice.",["Physical change","Chemical change","Both"],0,"The material remains water."],
      ["The Physical Transformation Workshop · How can you bring back ice?",["Freeze the water","Warm the water","Mix in fuel"],0,"Freezing reverses melting."],
      ["The Chemical Reaction Laboratory · Identify the gas from vinegar and baking soda.",["Oxygen","Carbon dioxide","Water vapour only"],1,"Carbon dioxide makes limewater cloudy in this test."],
      ["The Candle Mystery Chamber · Find the chemical step.",["Wax solidifies","Wax melts","Wax vapour burns"],2,"Combustion creates new products."],
      ["The Rust and Crystal Laboratory · Choose the required conditions for ordinary rust.",["Fuel and flame","Water and oxygen","Dry air only"],1,"Water and oxygen are necessary for ordinary rusting."],
      ["The Transformation Vault · Name the natural transport process.",["An isolated crack","Condensation","Erosion"],2,"Erosion moves particles by agents such as water or wind."]]],
    bot:["Beat the Science Bot","physical",[
      ["Foundation · What makes new substances?",["A chemical change","Every change in shape","Every change of state"],0,"A chemical reaction forms products."],
      ["Application · What controls the limewater comparison?",["Select a brighter background","Compare tap water with the same gas","Only add more bubbles"],1,"The matched comparison shows that bubbling alone does not cause cloudiness."],
      ["Challenge · Why can sediment formation involve both kinds of change?",["Every grain melts","Chemistry never occurs in a rock","Rocks can break and some minerals can also react"],2,"Physical and chemical weathering can act together."]]]
  };
  return {categories,scenarios,phases,reversible,gas,evidence,conditions,kitchen,world,quiz};
});
