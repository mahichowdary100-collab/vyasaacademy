(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports=factory(require("./integers-engine.js"));
  else root.VyasaIntegerMissions=factory(root.VyasaIntegers);
})(globalThis, M => {
  "use strict";
  const worlds={
    race:{title:"Integer Grand Prix",description:"Drive a mountain circuit using signed commands and choose the correct checkpoint lanes.",unit:"track units",
      names:["Starting Grid","Forward and Reverse","Mountain Elevation Race","Score Recovery","Multiplication Turbo","Sign Control Circuit","Division Pit Stop","Distributive Shortcut","Expression Highway","Grand Integer Championship"],
      kinds:["move","move","repeat","reverse","repeat","sign","split","expand","build","relay"]},
    shop:{title:"Integer Tycoon: Business Empire",description:"Run a virtual store with a signed ledger, refund reversals and inventory decisions.",unit:"rupees",
      names:["Open Your First Store","Daily Transactions","Profit and Loss","Refund Management","Multiple Store Operations","Debt Recovery","Business Division","Efficient Accounting","Business Expression Challenge","Build a Business Empire"],
      kinds:["ledger","ledger","balance","reverse","repeat","balance","split","expand","build","relay"]},
    ocean:{title:"Ocean Explorer: Deep Sea Integer Adventure",description:"Pilot a research submarine to depth checkpoints, then return with your observations.",unit:"m",
      names:["Sea Level Academy","First Dive","Return to the Surface","Underwater Navigation","Constant Descent","Research Station Rescue","Division Navigation","Ocean Temperature Survey","Deep Sea Expression Puzzle","The Ultimate Ocean Expedition"],
      kinds:["move","move","reverse","relay","repeat","move","split","balance","build","relay"]},
    space:{title:"Integer Galaxy: Space Commander",description:"Queue signed thrusters, dock at stations and power a row-and-column reactor.",unit:"axis units",
      names:["Space Navigation Academy","Planetary Movement","Reverse Thruster Challenge","Space Station Supply Run","Repeated Flight Commands","Negative Factor Portal","Division Docking","Magic Grid Energy Reactor","Navigation Expression Machine","Master of the Integer Galaxy"],
      kinds:["move","move","reverse","ledger","repeat","sign","split","grid","build","relay"]},
    zero:{title:"The Lost Kingdom of Zero",description:"Restore fictional stone mechanisms by balancing tokens and opening mathematically locked chambers.",unit:"units",
      names:["The Gate of Zero","The Number Line Bridge","The Chamber of Opposites","The Subtraction Trap","The Multiplication Forge","The Hall of Negative Factors","The Division Vault","The Magic Grid Temple","The Distributive Mechanism","Restore the Kingdom of Zero"],
      kinds:["tokens","move","balance","tokens","repeat","sign","split","grid","expand","relay"]},
    bot:{title:"Beat the Integer Bot: World Championship",description:"Compete on the same board against a local computer opponent or take turns on one device.",unit:"points",
      names:["Number Line Duel","Zero Pair Championship","Addition Arena","Subtraction Battle","Multiplication Championship","Sign Prediction Showdown","Division Challenge","Magic Grid Tournament","Expression Master","Grand Integer Championship"],
      kinds:["move","tokens","ledger","reverse","repeat","sign","split","grid","build","relay"]}
  };
  function mission(world,index,seed=0) {
    const definition=worlds[world];
    const kind=definition.kinds[index],shift=1+Math.abs(seed)%7;
    const a=3+index%4+shift,b=2+index%5+shift,c=2+(index+shift)%4,d=3+shift;
    const context={race:"Gate",shop:"Ledger",ocean:"Station",space:"Dock",zero:"Chamber",bot:"Platform"}[world];
    const spec={kind,title:definition.names[index],name:context,start:0};
    const f=M.signed, left=world==="ocean"?-a*3:world==="shop"?a*2:-a;
    if(kind==="move"||kind==="relay"){
      const start=index===0?0:world==="ocean"?-a*4:left;
      const sequence=kind==="relay"?[b,-c,d]:[world==="ocean"?-b:b];
      return {...spec,start,targets:sequence.map((_,i)=>Number(M.journey(start,sequence.slice(0,i+1)).position)),
        hints:sequence.map(x=>"Change the position by "+f(x)+"."), task:"Navigate to the highlighted checkpoints in order. Every applied command moves the model."};
    }
    if(kind==="ledger"){
      return {...spec,start:left,deltas:[a,-b,d,-c],target:left+a-c,
        task:"Post exactly two line items that reach the target closing balance. An expense or refund is recorded as a debit."};
    }
    if(kind==="reverse"){
      return {...spec,start:left+b-c,deltas:[b,-c],target:left+b,
        task:"The original signed changes "+f(b)+" and "+f(-c)+" have already been posted. Undo "+f(-c)+" with its additive inverse."};
    }
    if(kind==="balance"){
      return {...spec,start:left,deltas:[b,-a,c,-d],target:left-a+c,
        task:"Apply two permitted changes to match the target. Watch the running signed total during the experiment."};
    }
    if(kind==="tokens"){
      return {...spec,positive:a,negative:b,target:index===0?0:a-b+c,
        task:"Adjust the positive and negative trays to the target total. A zero pair changes the counts without changing the total."};
    }
    if(kind==="repeat"){
      return {...spec,start:left,unitChange:-d,count:c,target:left-d*c,
        task:"Apply the fixed signed movement the required number of times as a single command. The model moves by count × change."};
    }
    if(kind==="sign"){
      const factors=[-a,b,index%2===0?-d:d];
      const sign=Math.sign(Number(M.product(factors)));
      return {...spec,factors,target:sign,task:"Choose the "+context.toLowerCase()+" whose sign matches the complete product."};
    }
    if(kind==="split"){
      return {...spec,start:left,total:-b*c,groups:c,target:-b,
        task:"Program equal signed changes for all steps so their sum matches the required shift."};
    }
    if(kind==="grid"){
      const rows=[2,-c,a],cols=[1,-2,b];
      return {...spec,rows,cols,target:Number(M.product([...rows,...cols])),
        task:"Power the reactor by selecting one integer in each row and column. Locked rows and columns cannot be reused."};
    }
    if(kind==="expand"){
      return {...spec,common:-c,b,d,target:-c*(b+d),
        task:"Build the distributed form by sending the common signed factor through both gates."};
    }
    return {...spec,numbers:[a,b,-c],target:a+b*c,
      task:"Use all three cards exactly once and each operator once. The resulting expression is the command."};
  }
  return { worlds, mission };
});
