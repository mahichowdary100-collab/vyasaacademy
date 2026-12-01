(function(root,make){
  const data=make();
  if(typeof module==="object"&&module.exports)module.exports=data;
  else root.HeatLessons=data;
})(globalThis,function(){
  const materials=[
    ["Copper",1.0,"Fast transfer along the model strip."],["Aluminium",.81,"The model strip warms relatively quickly."],
    ["Iron",.53,"The strip conducts, although more slowly than the copper example."],
    ["Wood",.15,"Wood slows heat transfer in this comparison."],
    ["Heat-resistant plastic",.09,"The handle material is a poor thermal conductor in this model."]
  ];
  const coast=[
    ["Day · sea breeze","Sea to land","Land warms faster. Warm air rises over land. Near the surface cooler air moves from sea to land.",true],
    ["Night · land breeze","Land to sea","Land cools faster. Warmer air can rise over water. Near the surface cooler air moves from land to sea.",false]
  ];
  const water=[
    ["Evaporation","Solar energy transfers to surface water. Some liquid enters the air as vapour."],
    ["Transpiration","Plants release water vapour, mainly through leaf openings."],
    ["Condensation","As moist air cools, some water vapour forms cloud droplets."],
    ["Precipitation","Water returns from clouds as rain, snow or hail."],
    ["Runoff and collection","Gravity moves water over land to streams, lakes and oceans."],
    ["Infiltration and recharge","Some water enters pores and can replenish groundwater."]
  ];
  const soils=[["Gravel",.83,"Wide connected spaces allow faster flow in the matched model."],["Sand",.52,"Water passes through sand at an intermediate rate."],["Clay",.17,"Smaller connected passages restrict flow in the matched model."]];
  const scenes={
    lab:["Virtual Heat Transfer and Nature Laboratory","modes","Choose a scenario and predict its main mechanism.",[
      ["Metal spoon at the warm end","Conduction","Thermal energy moves along the material without the whole spoon moving.","rod"],
      ["Warm water rising in a vessel","Convection","The moving liquid carries thermal energy.","water"],
      ["The Sun warming Earth","Radiation","Waves carry energy through space.","solar"]]],
    thermal:["Thermal Camera Explorer","rod","False colours visualise the selected scenario. Actual thermal cameras measure infrared radiation.",[
      ["Spoon near a warm pot","Warmer near the pot","The colours are a model of a temperature pattern, with no calibrated readings.","rod"],
      ["Air near a warm vent","Warmer rising plume","A real instrument responds to infrared radiation and surface properties. This is a classroom schematic.","air"],
      ["Sunlit roof and shade","Sun-exposed surface warmer in this example","Shade can reduce incoming solar energy. Conditions affect the actual temperatures.","roof"]]],
    liquid:["Convection in Water Simulator","waterflow","Compare heating positions in a virtual vessel.",[
      ["Heated from below","Circulation develops","Warm water rises and cooler water returns. A tracer can reveal the path.","water"],
      ["Heated at the top","Bulk circulation is weaker","Warm, less dense water is already above cooler, denser water. Conduction can still occur.","top"],
      ["No heating","No buoyant circulation is driven here","Without a temperature difference the model shows no heating-driven current.","still"]]],
    air:["Convection in Air Simulator","airflow","Compare model airflow next to a warmer source.",[
      ["Local heating","Warm air rises","Near the warm source air becomes less dense. Cooler air moves in to replace it.","air"],
      ["Equal-temperature air","No heating-driven plume","A temperature contrast is needed for the buoyant flow shown in the model.","still"]]],
    solar:["Virtual Solar Radiation Laboratory","solar","Compare energy routes through space and matter.",[
      ["Empty space","Radiation reaches Earth","Radiant energy can cross the vacuum. Conduction and convection need matter.","solar"],
      ["Cloudy comparison","Less direct sunlight at the surface in this example","Clouds reflect, absorb and redirect some radiation. The atmosphere also exchanges infrared radiation.","cloud"]]],
    winter:["Virtual Winter Clothing Laboratory","insulation","Compare insulation without suggesting body-temperature or clothing guarantees.",[
      ["Single thin layer","Less trapped still air","A thin layer can reduce heat loss, but material matters.","layer"],
      ["Loose layers","More still air in this model","Trapped air and limited motion can reduce heat transfer.","layers"],
      ["Compressed layers","Reduced air gap","Squeezing layers together can reduce the amount of trapped air.","compressed"]]],
    kitchen:["Virtual Kitchen Heat Transfer Explorer","kitchen","Compare transfer pathways around a cooking pan.",[
      ["Through the pan body","Conduction","Energy spreads from the warmer base into cooler metal and other touching surfaces.","rod"],
      ["Inside the liquid","Convection","Warm water may rise while cooler water moves into its place.","water"],
      ["Away from the hot pan","Radiation","Warm surfaces emit infrared radiation. Convection in nearby air can also carry energy.","solar"]]],
    flask:["Thermos Flask Explorer","flask","Reveal a different pathway for each flask feature.",[
      ["Vacuum gap","Less conduction and convection through the gap","Removing most gas reduces two material-dependent pathways.","gap"],
      ["Reflective wall","Less radiant exchange","Reflective surfaces can reduce radiation exchange across the gap.","reflect"],
      ["Insulated lid","Less exchange through the opening","A suitable closed lid reduces heat exchange. A flask still exchanges heat slowly.","lid"]]],
    weather:["Natural Weather Explorer","sea","Read idealised examples of local air and water movement.",[
      ["Day at the coast","Sea breeze in the model","Warmer land can support sea-to-land surface flow.","day"],
      ["Night at the coast","Land breeze in the model","Cooler land can support land-to-sea surface flow.","night"],
      ["Cloud development","Moist air cools","Water vapour can condense when air cools sufficiently. This is not a forecast.","cloud"],
      ["After rainfall","Runoff or infiltration","Water can take several paths depending on surface conditions.","ground"]]]
  };
  const quiz={
    conductors:["Conductors and Insulators Challenge","insulation",[
      ["Choose a suitable conducting pan body.",["Copper","Dry wood","Air pocket"],0,"Copper conducts heat relatively readily."],
      ["Why can dry wood be used in a suitable handle?",["It produces heat","It slows conduction toward the hand","It makes water freeze"],1,"Wood generally conducts heat more slowly than metal."]]],
    detective:["Heat Transfer Detective","modes",[
      ["A hot spoon warms along its length. Which transfer route best describes it?",["Convection","Radiation alone","Conduction"],2,"No bulk motion of the spoon is required."],
      ["Which process carries energy when warm water rises?",["Convection","Groundwater","Radiation through a vacuum"],0,"Moving liquid carries heat."],
      ["How does solar energy cross empty space?",["Condensation","Radiation","Conduction in metal"],1,"Radiation needs no material medium."]]],
    escape:["Heat Transfer Adventure Escape Room","mind",[
      ["The Frozen Chamber · What drives net heat transfer?",["A temperature difference","An equal temperature","A colour difference alone"],0,"Energy transfers spontaneously from warmer to cooler regions."],
      ["The Conduction Workshop · Which wax drops first?",["Always the farthest","Nearest the heat","All necessarily together"],1,"The position nearest the source warms first in the model."],
      ["The Convection Laboratory · What rises in the model?",["Cooler, denser fluid","The solid stand","Warmer, less dense fluid"],2,"The warmer fluid can rise under these conditions."],
      ["The Coastal Wind Station · Which is the daytime surface direction?",["Sea to land","Land to sea","Only upward"],0,"The surface flow comes from sea in the sea-breeze model."],
      ["The Solar Radiation Observatory · What travels through empty space?",["A circulating air column","Electromagnetic waves","A metal strip"],1,"Radiation crosses a vacuum."],
      ["The Nature Energy Vault · Where can groundwater be stored?",["Only in clouds","Only as solid ice","In connected pores and fractures"],2,"An aquifer can store and transmit groundwater."]]],
    bot:["Beat the Heat Bot","modes",[
      ["Foundation · Which quantity explains net heat flow?",["Temperature difference","Name of a material alone","Room shape alone"],0,"A temperature difference drives net transfer."],
      ["Application · Which brick feature can slow conduction?",["Moving water in a crack","Trapped still air","A short metal bridge"],1,"Still air is a poor conductor."],
      ["Challenge · Why can a real breeze differ from the model?",["Heat never transfers outdoors","All coasts are at the same temperature","Background winds and weather can alter the flow"],2,"The model assumes simple local conditions."]]],
    mistake:["Find the Scientific Mistake","waterflow",[
      ["Which explanation is mistaken?",["Convection can move heat in water","A vacuum carries energy by air convection","Thermal insulation can slow transfer"],1,"A vacuum contains too little matter for the air circulation shown here."],
      ["Which water claim is mistaken?",["Groundwater can fill pores","Infiltration describes entry to the ground","Every aquifer is an open lake"],2,"Groundwater commonly occupies connected pores and fractures."]]],
    knowledge:["Quick Knowledge Check","cycle",[
      ["What does a sea breeze name?",["The surface wind comes from sea","Rain falls into the sea","A wave reflects sunlight"],0,"The name specifies the origin of the near-surface wind."],
      ["What can replenish groundwater?",["Only surface runoff","Infiltration followed by recharge","Thermal radiation alone"],1,"Some infiltrating water reaches groundwater." ]]]
  };
  function warmth(material,position,step,setting){
    const speed=materials[material][1],distance=Math.max(1,position*2.2);
    return Math.min(1,step/10*setting*speed/distance);
  }
  function landWater(step,heating){
    const t=Math.max(0,Math.min(1,step/10));
    return heating?[.72*t,.44*t]:[.72*(1-.87*t),.44*(1-.44*t)];
  }
  function seep(material,step,paving){
    return Math.max(0,Math.min(1,step/10*soils[material][1]*(paving?.19:1)));
  }
  return {materials,coast,water,soils,scenes,quiz,warmth,landWater,seep};
});
