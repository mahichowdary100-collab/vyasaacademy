(function (root) {
  "use strict";
  const N=typeof module==="object"&&module.exports?require("./number-reasoning.js"):root.VyasaNumberPlay;
  const worlds={
    kingdom:{title:"Magic Square Kingdom",scene:"escape",action:"Place tiles",stations:["Temple","Gate","Palace","Mirror gallery"],
      levels:["The Number Temple","The Row Guardian","The Column Guardian","The Diagonal Gate","The Magic Square Palace","The Centre of Power","The Mirror Kingdom","The Generalisation Chamber","The Chautīsā Temple","Restore the Kingdom"],
      kinds:["magic","grid","grid","magic","magic","magic","magic","magic","heritage","magic"]},
    factory:{title:"Parity Factory Tycoon",scene:"shop",action:"Dispatch batch",stations:["Intake","Pairing floor","Assembly","Shipping"],
      levels:["Factory Apprentice","Pairing Department","Addition Assembly Line","Subtraction Department","Multiplication Warehouse","Consecutive Number Production","Parity Control Room","Impossible Order Detector","Automated Factory Expansion","Industrial Parity Empire"],
      kinds:["pairs","pairs","add","subtract","multiply","consecutive","add","impossibleGrid","pairs","grid"]},
    detective:{title:"Cryptarithm Detective — The Hidden Code",scene:"escape",action:"Unlock archive",stations:["Clue desk","Carry room","Archive","Vault"],
      levels:["Detective Training","The Missing Digit","The Repeated Letter Mystery","The Carry Investigation","The Leading Zero Trap","The Secret Vault","The False Clue","Multiple Suspects","The Impossible Code","The Grand Mathematical Mystery"],
      kinds:["code","code","code","code","code","code","impossibleCode","code","impossibleCode","code"]},
    nature:{title:"Fibonacci World — The Rhythm of Nature",scene:"city",action:"Record station",stations:["Seed garden","Poetry hall","Petal study","Rhythm stage"],
      levels:["Sequence Garden","The Growing Path","Flower Research Expedition","The Poetry Hall","Rhythm Composer","The Recurrence Bridge","The Parity Forest","Nature Detective","Musical Mathematics Festival","Restore Fibonacci World"],
      kinds:["sequence","sequence","sequence","rhythm","rhythm","sequence","sequenceParity","sequence","rhythm","sequence"]},
    escape:{title:"Number Grid Escape — The Lost Dimension",scene:"space",action:"Open gate",stations:["Floor tiles","Bridge","Portal","Exit"],
      levels:["The Arrangement Gate","The Hidden Order","The Pairing Floor","The Parity Bridge","The Row Sum Chamber","The Column Sum Chamber","The Impossible Grid","The Magic Portal","The Sequence Corridor","Escape the Lost Dimension"],
      kinds:["height","height","pairs","parityGrid","grid","grid","impossibleGrid","magic","sequence","code"]},
    bot:{title:"Beat the Number Bot — World Championship",scene:"bot",action:"Register attempt",stations:["Warm-up","Grid arena","Rhythm ring","Final"],
      levels:["Height Arrangement Duel","Parity Blitz","Pairing Championship","Grid Sum Arena","Magic Square Championship","Virahāṅka Sequence Battle","Rhythm Composer Duel","Cryptarithm Challenge","Mathematical Detective","Grand Number Championship"],
      kinds:["height","add","pairs","grid","magic","sequence","rhythm","code","impossibleCode","heritage"]}
  };
  const random=seed=>((Math.imul(seed^(seed>>>16),2246822527)>>>0)%997)/997;
  function shuffle(values,seed) {
    const output=values.slice();
    for(let i=output.length-1;i>0;i--){
      const j=Math.floor(random(seed+i*97)*(i+1));
      [output[i],output[j]]=[output[j],output[i]];
    }
    return output;
  }
  function puzzle(id,level,seed,difficulty=2){
    const w=Object.hasOwn(worlds,id)?worlds[id]:null;
    if(!w||!Number.isInteger(level)||level<0||level>=w.levels.length)throw new RangeError("Choose an available mission.");
    let kind=w.kinds[level];
    const first=Math.floor(random(seed+601)*4),second=Math.floor(random(seed+947)*4);
    const settings={kind,first,second};
    const small=3+Math.floor(random(seed+79)*6);
    const variant=Math.floor(random(seed+57)*8);
    if(["magic","grid","heritage"].includes(kind)){
      let values;
      if(kind==="heritage"){
        const original=[[7,12,1,14],[2,13,8,11],[16,3,10,5],[9,6,15,4]];
        values=original.map(row=>row.map(x=>x+level%3));
      }else if(kind==="grid"){
        const digits=shuffle([1,2,3,4,5,6,7,8,9],seed+31);
        values=[digits.slice(0,3),digits.slice(3,6),digits.slice(6)];
      }else values=N.magicSquare(1+Math.floor(level/3),level>6?2:1,variant).map(row=>row.map(Number));
      const model=N.gridSums(values);
      const indexes=shuffle(values.flat().map((_,i)=>i),seed+167).slice(0,3+Math.min(3,difficulty));
      const tiles=indexes.map(i=>values.flat()[i]);
      const masked=values.flat().map((value,i)=>indexes.includes(i)?null:value);
      return {...settings,prompt:"Restore the marked cells so the grid matches every target.",
        reasoning:kind==="grid"?"Treat each row and column as a sum constraint. Every tile is used once.":"The row, column and diagonal sums all agree.",
        values,masked,tiles:shuffle(tiles,seed+419),rows:model.rows.map(String),columns:model.columns.map(String),diagonals:kind==="grid"?[]:model.diagonals.map(String)};
    }
    if(kind==="height"){
      const ranks=shuffle([1,2,3,4,5,6,7].slice(0,4+Math.min(difficulty,3)),seed+199);
      return {...settings,prompt:"Place the height ranks in order to match the taller-before clues.",
        reasoning:"A rank counts only earlier ranks taller than it. Working backwards makes the next choice unique.",
        ranks,tiles:shuffle(ranks,seed+11),clues:N.tallerBefore(ranks)};
    }
    if(kind==="rhythm"){
      const beats=small+Math.min(3,difficulty);
      return {...settings,beats,prompt:"Build an ordered rhythm spanning "+beats+" beats with short and long parts.",reasoning:"Short notes last one beat and long notes last two. Your durations must total "+beats+"."};
    }
    if(["sequence","sequenceParity"].includes(kind)){
      const index=small+Math.min(3,difficulty);
      const preceding=[Number(N.rhythms(index-2)),Number(N.rhythms(index-1))],next=Number(N.rhythms(index));
      return {...settings,preceding,next,prompt:"Extend the sequence after "+preceding.join(", ")+".",
        reasoning:"The next term is "+preceding[0]+" + "+preceding[1]+" = "+next+" and it is "+N.parity(next)+".",
        tiles:shuffle([next,next+1,next-1,next+preceding[0]],seed+242)};
    }
    if(kind==="code"){
      const collection=["UT+TA=TAT","T+T+T=UT","K2+K2=HMM","YY+Z=ZOO","B5+3D=ED5","KP+KP=PRR","C1+C=1FF","A+B=CD"];
      const equation=collection[(seed+level+collection.length)%collection.length];
      const model=N.solve(equation,{limit:2,maxNodes:100000});
      if(!model.solutions.length)throw new Error("The code has no verified assignment.");
      return {...settings,equation,letters:N.parsePuzzle(equation).symbols,mapping:model.solutions[0],
        prompt:"Enter one valid digit assignment for "+equation.replaceAll("+"," + ").replace("="," = ")+".",
        reasoning:"Keep the same letter’s digit in every column, give different letters different digits, and carry from right to left."};
    }
    if(kind==="impossibleCode"||kind==="impossibleGrid"){
      const correct=kind==="impossibleCode"?"Leading zero would be required":"The row total exceeds 24";
      return {...settings,correct,tiles:[correct,"The order can always be fixed by rotation","The first symbol can always be zero"],
        prompt:kind==="impossibleCode"?"Test A + A = AA. Choose why no standard assignment can work.":"A grid must use 1–9 once, but the first row is required to total "+(25+small)+". Choose the conflict.",
        reasoning:kind==="impossibleCode"?"2A = 11A forces A = 0. The resulting two-digit number would start with zero.":"With distinct digits 1–9, the greatest row sum is 9 + 8 + 7 = 24."};
    }
    if(kind==="parityGrid"){
      const values=[[1,0,0],[1,0,1]];
      return {...settings,values,prompt:"Place exactly three odd tiles so the row parities are odd, even and the column parities are even, even, odd.",
        reasoning:"Count odd entries in each row and column. The odd counts set the line parities."};
    }
    const b=2+Math.floor(random(seed+43)*4);
    let result=small, expression=String(small);
    if(kind==="add"){result=small+b;expression=small+" + "+b;}
    if(kind==="subtract"){const removal=Math.min(small,b);result=small-removal;expression=small+" − "+removal;}
    if(kind==="multiply"){result=small*b;expression=small+" × "+b;}
    if(kind==="consecutive"){result=small+(small+1);expression=small+" + "+(small+1);}
    return {...settings,result,prompt:"Process the batch "+expression+". Form complete pairs and choose whether one unit remains.",
      reasoning:expression+" gives "+result+" units, or "+Math.floor(result/2)+" pairs and "+result%2+" leftover."};
  }

  function accepted(model,response) {
    const kind=model.kind;
    if(["magic","grid","heritage"].includes(kind)){
      if(!Array.isArray(response)||response.length!==model.masked.length||response.some((v,i)=>!Number.isSafeInteger(v)||(model.masked[i]!==null&&model.masked[i]!==v)))return false;
      if(response.slice().sort((a,b)=>a-b).join()!==model.values.flat().sort((a,b)=>a-b).join())return false;
      const size=model.values.length;
      const totals=N.gridSums(Array.from({length:size},(_,i)=>response.slice(i*size,(i+1)*size)));
      return totals.rows.map(String).join()===model.rows.join()&&totals.columns.map(String).join()===model.columns.join()&&(!model.diagonals.length||totals.diagonals.map(String).join()===model.diagonals.join());
    }
    if(kind==="height")return Array.isArray(response)&&response.length===model.ranks.length&&response.slice().sort().join()===model.ranks.slice().sort().join()&&N.tallerBefore(response).join()===model.clues.join();
    if(kind==="rhythm")return Array.isArray(response)&&response.every(n=>n===1||n===2)&&response.reduce((a,b)=>a+b,0)===model.beats;
    if(kind==="code")return N.checkMapping(model.equation,response);
    if(kind==="sequence"||kind==="sequenceParity")return response.next===model.next&&(kind!=="sequenceParity"||response.parity===N.parity(model.next));
    if(kind==="impossibleGrid"||kind==="impossibleCode")return response===model.correct;
    if(kind==="parityGrid"){
      if(!Array.isArray(response)||response.length!==6||response.some(n=>n!==0&&n!==1)||response.reduce((a,b)=>a+b,0)!==3)return false;
      const r=N.gridSums([response.slice(0,3),response.slice(3)]);
      return r.rows.map(N.parity).join()==="odd,even"&&r.columns.map(N.parity).join()==="even,even,odd";
    }
    return response.pairs===Math.floor(model.result/2)&&response.leftover===model.result%2;
  }

  const api={worlds,puzzle,accepted,random};
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.VyasaNumberMissions=api;
})(globalThis);
