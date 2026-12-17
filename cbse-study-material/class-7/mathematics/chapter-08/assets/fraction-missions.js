(function(root) {
  'use strict';
  const node=typeof module==='object'&&module.exports;
  const Q=node?require('./fraction-engine.js'):root.VyasaFractionChapter;
  const {F,format,add,sub,mul,div,compare,inventory,packages,one,zero}=Q;
  const worlds={
    pizza:{
      name:'Fraction Pizza Empire',intro:'Assemble exact ingredient portions, serve orders and pack the kitchen stock.',unit:'kg',label:'Dough',
      action:'Serve order',done:'Order served',names:['Pizza Apprentice','Customer Orders','Ingredient Manager','Recipe Multiplier','The Half-Size Menu','Pizza Party','Packaging Challenge','Inventory Crisis','Restaurant Expansion','Grand Pizza Empire'],
      tasks:['portion','share','remain','recipe','portion','whole','pack','remain','area','recipe']},
    island:{
      name:'Fraction Island — Survival Adventure',intro:'Fill expedition supplies, divide rations, and use the remaining stock to build your camp.',unit:'L',label:'Water',
      action:'Supply expedition',done:'Camp supplies ready',names:['Island Arrival','Water Distribution','Forest Expedition','Shelter Construction','Raft Builder','Hidden Supply Cave','The Resource Shortage','Island Crossing','Expedition Headquarters','Escape Fraction Island'],
      tasks:['portion','share','remain','area','recipe','whole','remain','pack','share','whole']},
    market:{
      name:'Fraction Supermarket Tycoon',intro:'Meet exact stock orders on the counter and package without overfilling.',unit:'kg',label:'Stock',
      action:'Dispatch stock',done:'Stock dispatched',names:['Shop Assistant','Fruit Market','Rice Packaging Station','Milk Distribution','Customer Order Challenge','Warehouse Manager','Remaining Stock Investigation','Supplier Challenge','Supermarket Expansion','Grand Supermarket Tycoon'],
      tasks:['portion','recipe','pack','share','portion','whole','remain','whole','area','pack']},
    factory:{
      name:'Fraction Factory Simulator',intro:'Measure raw materials, prepare production runs and verify each batch.',unit:'kg',label:'Material',
      action:'Run batch',done:'Batch verified',names:['Factory Apprentice','Cutting Machine','Production Multiplier','Mixing Station','Area Manufacturing','Simplification Processor','Packaging Division','Machine Calibration','Quality Control','Master Factory Engineer'],
      tasks:['share','portion','recipe','remain','area','match','pack','whole','remain','recipe']},
    treasure:{
      name:'Brahmagupta’s Lost Treasure',intro:'Build matching portions and scale old problems to unlock the next chamber.',unit:'coin units',label:'Tokens',
      action:'Test chamber lock',done:'Chamber unlocked',names:['The Fraction Gate','The Merchant’s Challenge','Brahmagupta’s Multiplication Chamber','The Area Puzzle','The Simplification Vault','The Reciprocal Key','The Division Portal','The Dramma Donation Mystery','The Fractional Relationships Chamber','The Lost Mathematical Treasure'],
      tasks:['match','share','recipe','area','match','reciprocal','pack','coin','remain','whole']},
    bot:{
      name:'Beat the Fraction Bot — World Championship',intro:'Build exact quantities in solo practice, timed bot duels, or a local two-player match.',unit:'units',label:'Blocks',
      action:'Verify build',done:'Build verified',names:['Fraction Sprint','Equivalence Trial','Product Cup','Division Cup','Order Comparison','Reciprocal Relay','Inventory Challenge','Fractional Relationships','Unit-Square Finals','World Championship'],
      tasks:['portion','match','recipe','share','compare','reciprocal','pack','remain','area','whole']}
  };
  const bonus={
    match:['Fraction Match Arena','match','bot'],
    tower:['Fraction Tower Builder','area','factory'],
    railway:['Fraction Railway','portion','island'],
    water:['Fraction Waterworks','share','island'],
    farm:['Fraction Farm Manager','remain','market'],
    grid:['Fraction Treasure Grid','coin','treasure']
  };
  function challenge(world,index,seed=0,sideGame='') {
    const meta=worlds[world];
    if(!meta||!Number.isInteger(index)||index<0||index>=10)return null;
    const mode=sideGame?bonus[sideGame]?.[1]:meta.tasks[index];
    if(!mode)return null;
    const v=((index+seed)%4+4)%4, unit=mode==='area'?'m²':mode==='coin'?'coin units':meta.unit;
    let target, stock, pieces, prompt, hint, recipients=1, requestedPieces=null, dispatch=null;
    if(mode==='portion'||mode==='remain'){
      const top=2+v, bottom=top+3, total=F(BigInt(bottom)), share=F(BigInt(top),BigInt(bottom));
      target=mode==='portion'?mul(total,share):mul(total,sub(one,share));
      stock=total;
      prompt='Start with '+format(total)+' '+unit+'. '+(mode==='portion'?'Load '+format(share)+' of the stock into the dispatch tray.':'After using '+format(share)+' of the stock, load the amount that should remain into the tray.');
      hint=mode==='portion'?'Divide into '+bottom+' parts and take '+top+'.':'Calculate the complement of '+format(share)+' before scaling the stock.';
    }else if(mode==='share'){
      const count=2+v;
      stock=F(BigInt(count*3),4n);
      target=div(stock,F(BigInt(count)));
      recipients=count;
      prompt='Divide '+format(stock)+' '+unit+' among '+count+' equal recipients. Build one share and the station will repeat it for each recipient.';
      hint='Multiply the total by the reciprocal of the recipient count.';
    }else if(mode==='recipe'){
      const serving=F(BigInt(2+v),4n), batches=F(BigInt(3+v),2n);
      target=mul(serving,batches);stock=add(target,F(2n));
      prompt='The base recipe takes '+format(serving)+' '+unit+'. Load enough for '+format(batches)+' batches.';
      hint='Multiply the ingredient per batch by the new batch count.';
    }else if(mode==='whole'){
      const total=F(BigInt(4+v),2n), ratio=F(2n,3n), share=mul(total,ratio);
      target=total;stock=add(total,F(2n));
      prompt='The team measured '+format(share)+' '+unit+' for two thirds of the batch. Rebuild the amount for one complete batch.';
      hint='Divide the known part by 2/3 to recover the whole.';
    }else if(mode==='pack'){
      const size=F(BigInt(v+2),4n), amount=add(mul(size,F(BigInt(v+2))),F(1n,8n));
      const model=packages(amount,size);
      stock=amount;target=mul(F(model.complete),size);
      requestedPieces=Number(model.complete);pieces=[size,F(1n,8n),add(size,F(1n,8n))];
      prompt='Pack '+format(amount)+' '+unit+' in trays of '+format(size)+' '+unit+' each. Fill as many complete trays as possible and leave the remainder in stock.';
      hint='Count only full trays. The remainder is smaller than one complete tray.';
    }else if(mode==='area'){
      const length=F(BigInt(2+v),4n), width=F(BigInt(v%2+2),3n);
      target=mul(length,width);stock=add(target,F(1n,2n));
      prompt='Build a rectangle '+format(length)+' m wide by '+format(width)+' m long. Load its area in square metre tiles.';
      hint='Area is the product of the two lengths. Use square units.';
    }else if(mode==='match'){
      const d=3+v,n=d-1;
      target=F(BigInt(n),BigInt(d));stock=one;pieces=[F(1n,BigInt(d*2)),F(1n,BigInt(d*3)),F(1n,BigInt(d*6))];
      prompt='A seal shows '+(2*n)+'/'+(2*d)+'. Recreate its value from smaller pieces in the tray.';
      hint='Equivalent fractions keep the same proportion even when the number of parts changes.';
    }else if(mode==='reciprocal'){
      const a=F(BigInt(2+v),BigInt(3+v));
      target=div(one,a);stock=add(target,one);
      prompt='Load the number which gives one when multiplied by '+format(a)+'.';
      hint='Swap numerator and denominator of the nonzero number.';
    }else if(mode==='coin'){
      const shells=4+2*v, ratio=F(1n,BigInt(shells*2));
      target=mul(F(3n),ratio);stock=one;
      prompt='A small coin is worth '+shells+' shells, and two small coins make one large coin. Build the fraction of a large coin represented by three shells.';
      hint='One large coin is worth '+(shells*2)+' shells. Build three individual shares of that whole.';
    }else{
      const a=F(BigInt(v+2),4n), b=F(3n,4n);
      const first=mul(a,b), second=div(a,b);
      target=compare(first,second)>0?first:second;stock=add(target,one);
      prompt='Build whichever is larger: '+format(a)+' × 3/4 or '+format(a)+' ÷ 3/4.';
      hint='The starting amount is positive. A factor of 3/4 shrinks it; dividing by 3/4 makes it larger.';
    }
    if(!pieces)pieces=[F(1n,target.d),F(1n,2n*target.d),F(2n,target.d)].filter((x,i,a)=>a.findIndex(y=>compare(x,y)===0)===i);
    dispatch=mul(target,F(BigInt(recipients)));
    return {world,mode,title:sideGame?bonus[sideGame][0]:meta.names[index],prompt,hint,target,stock,unit,pieces,recipients,requestedPieces,dispatch};
  }
  const total=(spec,chosen)=>chosen.reduce((sum,i)=>add(sum,spec.pieces[i]),zero);
  function choose(spec,chosen,index){
    if(!Number.isInteger(index)||!spec.pieces[index]||chosen.length>=96)return null;
    const trial=[...chosen,index], use=mul(total(spec,trial),F(BigInt(spec.recipients)));
    try{inventory(spec.stock,use);return trial;}catch(_){return null;}
  }
  function completed(spec,chosen){
    if(compare(total(spec,chosen),spec.target)!==0)return false;
    return spec.requestedPieces===null ||
      (chosen.length===spec.requestedPieces && chosen.every(i=>i===0));
  }
  const api={worlds,bonus,challenge,total,choose,completed};
  if(node)module.exports=api;else root.VyasaFractionMissions=api;
})(globalThis);
