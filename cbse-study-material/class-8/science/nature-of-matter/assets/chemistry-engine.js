(function (root) {
  "use strict";
  const entries = `H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminium,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,K Potassium,Ca Calcium,Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton,Rb Rubidium,Sr Strontium,Y Yttrium,Zr Zirconium,Nb Niobium,Mo Molybdenum,Tc Technetium,Ru Ruthenium,Rh Rhodium,Pd Palladium,Ag Silver,Cd Cadmium,In Indium,Sn Tin,Sb Antimony,Te Tellurium,I Iodine,Xe Xenon,Cs Caesium,Ba Barium,La Lanthanum,Ce Cerium,Pr Praseodymium,Nd Neodymium,Pm Promethium,Sm Samarium,Eu Europium,Gd Gadolinium,Tb Terbium,Dy Dysprosium,Ho Holmium,Er Erbium,Tm Thulium,Yb Ytterbium,Lu Lutetium,Hf Hafnium,Ta Tantalum,W Tungsten,Re Rhenium,Os Osmium,Ir Iridium,Pt Platinum,Au Gold,Hg Mercury,Tl Thallium,Pb Lead,Bi Bismuth,Po Polonium,At Astatine,Rn Radon,Fr Francium,Ra Radium,Ac Actinium,Th Thorium,Pa Protactinium,U Uranium,Np Neptunium,Pu Plutonium,Am Americium,Cm Curium,Bk Berkelium,Cf Californium,Es Einsteinium,Fm Fermium,Md Mendelevium,No Nobelium,Lr Lawrencium,Rf Rutherfordium,Db Dubnium,Sg Seaborgium,Bh Bohrium,Hs Hassium,Mt Meitnerium,Ds Darmstadtium,Rg Roentgenium,Cn Copernicium,Nh Nihonium,Fl Flerovium,Mc Moscovium,Lv Livermorium,Ts Tennessine,Og Oganesson`.split(",");
  const periods = [[1,18],[1,2,13,14,15,16,17,18],[1,2,13,14,15,16,17,18],[],[],[],[]];
  const gases = new Set("H He N O F Ne Cl Ar Kr Xe Rn".split(" "));
  const nonmetals = new Set("H He C N O F Ne P S Cl Ar Se Br Kr I Xe Rn".split(" "));
  const metalloids = new Set("B Si Ge As Sb Te".split(" "));
  const uncertain = new Set("Po At Ts Og".split(" "));
  const weights = {H:1.008,C:12.011,N:14.007,O:15.999,Na:22.990,Mg:24.305,Al:26.982,Si:28.085,S:32.06,Cl:35.45,K:39.098,Ca:40.078,Fe:55.845,Cu:63.546,Zn:65.38,Ag:107.87,Au:196.97};
  const uses = {Fe:"Source material for iron and steel structures",Cu:"Electrical wiring",Al:"Foils and light alloys",C:"Graphite in pencils",S:"Elemental solid used in some industrial processes",O:"Medical oxygen and industrial processes",N:"Inert atmospheres in food packaging",Si:"Semiconductor devices",Au:"Jewellery and electrical contacts",Ag:"Electrical contacts and jewellery"};
  const bounds = [2,10,18,36,54,86,118];
  const elements = entries.map((value, i) => {
    const [symbol,name] = value.split(" ");
    const number = i+1;
    const row = bounds.findIndex(end => end>=number);
    const offset = number-(bounds[row-1]||0);
    const detached = (row>=5 && offset>=3 && offset<=17);
    const column = periods[row][offset-1] || (row>=5 && offset>17 ? offset-14 : offset);
    const family = metalloids.has(symbol) ? "Metalloid" : nonmetals.has(symbol) ? "Non-metal" : uncertain.has(symbol) || number>=104 ? "See IUPAC reference" : "Metal";
    const state = number>=100 || ["At","Fr"].includes(symbol) ? "Bulk state not shown" : gases.has(symbol) ? "Gas" : ["Br","Hg"].includes(symbol) ? "Liquid" : "Solid";
    return {number,symbol,name,row:detached?row+3:row+1,column:detached?offset:column,family,state,weight:weights[symbol]??null,use:uses[symbol]??null};
  });
  const bySymbol = new Map(elements.map(e=>[e.symbol,e]));
  function parseFormula(input, advanced=false) {
    if(typeof input!=="string" || input.length>80 || !input.trim()) throw new Error("Enter a chemical formula of up to 80 characters.");
    const text=input.trim().replace(/[₀₁₂₃₄₅₆₇₈₉]/g, x=>"₀₁₂₃₄₅₆₇₈₉".indexOf(x));
    let pos=0;
    function number() {
      const digits=text.slice(pos).match(/^\d+/)?.[0];
      if(!digits) return 1;
      pos+=digits.length;
      if(digits.startsWith("0") || Number(digits)>999) throw new Error("Use integers between 1 and 999.");
      return Number(digits);
    }
    function group(depth) {
      const result={};
      while(pos<text.length && text[pos]!==")") {
        let item;
        if(text[pos]==="(") {
          if(!advanced || depth>=6) throw new Error("Enable enrichment for up to six nested groups.");
          pos++;
          item=group(depth+1);
          if(text[pos++]!==")") throw new Error("Close every parenthesis.");
        } else {
          const symbol=text.slice(pos).match(/^[A-Z][a-z]?/)?.[0];
          if(!bySymbol.has(symbol)) throw new Error("Check the element symbol and its capitalisation.");
          pos+=symbol.length;
          item={[symbol]:1};
        }
        const scale=number();
        for(const [symbol,count] of Object.entries(item)) {
          result[symbol]=(result[symbol]||0)+count*scale;
          if(result[symbol]>1000000) throw new Error("The atom count is too large.");
        }
      }
      if(!Object.keys(result).length) throw new Error("A group must contain at least one element.");
      return result;
    }
    const coefficient=number(), atoms=group(0);
    if(pos!==text.length) throw new Error("Check for unmatched parentheses.");
    const totalByElement=Object.fromEntries(Object.entries(atoms).map(([key,value])=>[key,value*coefficient]));
    const total=Object.values(totalByElement).reduce((a,b)=>a+b,0);
    if(total>1000000) throw new Error("The atom count is too large.");
    return {coefficient,atoms,totalByElement,total};
  }
  const bonded = (name,formula,symbols,points,bonds,shape) => ({name,formula,symbols,points,bonds,shape});
  const pair=(name,symbol,order)=>bonded(name,symbol+"₂",[symbol,symbol],[[-.9,0,0],[.9,0,0]],[[0,1,order]],"Diatomic");
  const molecules = [
    pair("Hydrogen","H",1),pair("Oxygen","O",2),pair("Nitrogen","N",3),
    bonded("Water","H₂O",["O","H","H"],[[0,0,0],[-.95,-.73,0],[.95,-.73,0]],[[0,1,1],[0,2,1]],"Bent, about 104.5°"),
    bonded("Carbon dioxide","CO₂",["C","O","O"],[[0,0,0],[-1.45,0,0],[1.45,0,0]],[[0,1,2],[0,2,2]],"Linear, 180°"),
    bonded("Methane","CH₄",["C","H","H","H","H"],[[0,0,0],[.75,.75,.75],[-.75,-.75,.75],[-.75,.75,-.75],[.75,-.75,-.75]],[[0,1,1],[0,2,1],[0,3,1],[0,4,1]],"Tetrahedral, about 109.5°"),
    bonded("Ammonia","NH₃",["N","H","H","H"],[[0,0,0],[1,-.45,0],[-.5,-.45,.866],[-.5,-.45,-.866]],[[0,1,1],[0,2,1],[0,3,1]],"Trigonal pyramidal, about 107°")
  ];
  function bondOrder(bonds,a,b) {
    return bonds.find(([i,j])=>(i===a&&j===b)||(i===b&&j===a))?.[2]||0;
  }
  function identify(symbols,bonds) {
    if(!symbols.length || symbols.length>8 || symbols.some(s=>!bySymbol.has(s))) return null;
    const keys=bonds.map(([a,b])=>[Math.min(a,b),Math.max(a,b)].join("-"));
    if(new Set(keys).size!==keys.length || bonds.some(([a,b,n])=>![a,b].every(i=>Number.isInteger(i)&&i>=0&&i<symbols.length)||a===b||![1,2,3].includes(n))) return null;
    return molecules.find(model=>{
      if(model.symbols.length!==symbols.length || model.bonds.length!==bonds.length) return false;
      function match(mapping) {
        const i=mapping.length;
        if(i===symbols.length) return true;
        return model.symbols.some((s,j)=> s===symbols[i]&&!mapping.includes(j)&&mapping.every((k,l)=>bondOrder(bonds,l,i)===bondOrder(model.bonds,k,j))&&match([...mapping,j]));
      }
      return match([]);
    })||null;
  }
  const samples = {
    oxygen:{label:"Oxygen",components:[["O₂",["O"],24]],distribution:"Uniform"},
    water:{label:"Pure water",components:[["H₂O",["H","O"],24]],distribution:"Uniform"},
    air:{label:"Clean air",components:[["N₂",["N"],19],["O₂",["O"],5]],distribution:"Uniform"},
    solution:{label:"Sugar solution",components:[["H₂O",["H","O"],17],["Sucrose",["C","H","O"],7]],distribution:"Uniform"},
    iron:{label:"Iron and sulfur",components:[["Fe",["Fe"],12],["S",["S"],12]],distribution:"Non-uniform"},
    oil:{label:"Oil and water",components:[["Oil blend",["C","H","O"],10],["H₂O",["H","O"],14]],distribution:"Non-uniform"}
  };
  function classify(sample) {
    return sample.components.length>1 ? sample.distribution+" mixture" : sample.components[0][1].length===1?"Pure element":"Pure compound";
  }
  function combine(iron,sulfur) {
    if(![iron,sulfur].every(n=>Number.isSafeInteger(n)&&n>=0)) throw new Error("Use non-negative integer counters.");
    const units=Math.min(iron,sulfur);
    return {units,iron:iron-units,sulfur:sulfur-units};
  }
  const mixtures = {
    recycling:{label:"Recycling blend",components:[["Iron",18,["magnet"]],["Aluminium",14,[]],["Plastic",16,[]]]},
    gravel:{label:"Gravel and sand",components:[["Gravel",18,["sieve","handpick"]],["Sand",14,[]]]},
    muddy:{label:"Sand and water",components:[["Sand",12,["filter","settle"]],["Water",30,["decant"]]]},
    brine:{label:"Salt water",components:[["Salt",8,[]],["Water",36,["evaporate","distil"]]]},
    oil:{label:"Oil and water",components:[["Oil",14,["funnel"]],["Water",24,[]]]},
    ink:{label:"Model ink",components:[["Mobile dye",5,["chromatography"]],["Less mobile dye",4,[]],["Carrier",15,[]]]},
    multis:{label:"Iron, sand, salt and water",components:[["Iron",8,["magnet"]],["Sand",12,["filter","settle"]],["Salt",6,[]],["Water",22,["evaporate","distil","decant"]]]}
  };
  const methods={magnet:"Magnetic separation",sieve:"Sieving",handpick:"Handpicking",filter:"Filtration",settle:"Sedimentation",decant:"Decantation",evaporate:"Evaporation",distil:"Distillation",funnel:"Separating funnel",chromatography:"Chromatography"};
  function separationStep(state,method) {
    if(!(method in methods)) throw new Error("Choose a known separation method.");
    const transfers=state.components.map(([name,amount,ways])=>{
      if(!ways.includes(method)) return [name,amount,ways,false];
      if(method==="decant"&&!state.settled) return [name,amount,ways,false];
      if(method==="decant"&&state.components.some(([label])=>label==="Salt")) return [name,amount,ways,false];
      return [name,amount,ways,true];
    });
    if(method==="settle") return {...state,settled:transfers.some(x=>x[3])||state.settled,step:"Settling moves particles to the bottom. All material remains in the vessel."};
    const moved=transfers.filter(x=>x[3]);
    const recovered={...state.recovered}, escaped={...state.escaped};
    for(const [name,amount] of moved) {
      const target=method==="evaporate"?escaped:recovered;
      target[name]=(target[name]||0)+amount;
    }
    return {components:transfers.filter(x=>!x[3]).map(x=>x.slice(0,3)),recovered,escaped,settled:state.settled,
      step:moved.length?methods[method]+" transferred "+moved.map(x=>x[0]).join(", ")+".":"No component was transferred at this stage."};
  }
  const api={elements,bySymbol,parseFormula,molecules,identify,samples,classify,combine,mixtures,methods,separationStep};
  if(typeof module==="object"&&module.exports) module.exports=api;
  else root.VyasaChemistry=api;
})(typeof globalThis==="object"?globalThis:this);
