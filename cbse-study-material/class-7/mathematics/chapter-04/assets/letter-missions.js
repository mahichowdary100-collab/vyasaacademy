(function(root){
  'use strict';
  const algebra=typeof module==='object'&&module.exports?require('./letter-algebra.js'):root.VyasaAlgebra;
  const worlds={
    factory:{title:'Algebra Factory Tycoon',scene:'shop',verb:'Run production',labels:['Factory Apprentice','Conveyor Engineer','Production Planner','Sorting Specialist','Assembly Line Designer','Factory Control Room','Production Error Detective','Industrial Empire'], topics:['rate','squares','fixed','like','expand','evaluate','repair','net']},
    city:{title:'Algebra City — The Master Architect',scene:'city',verb:'Approve construction',labels:['Design the First House','Garden Fencing','School Playground','Connected Housing','Pattern Street','Building Material Warehouse','Architectural Inspection','Build Vyasa City'],topics:['square','fence','evaluate','squares','cycle','rate','repair','net']},
    robot:{title:'Robot Engineering Laboratory',scene:'bot',verb:'Calibrate component',labels:['Robot Component Discovery','Parts Sorting','Assembly Expression','Component Substitution','Robot Upgrade','Power Module Challenge','Diagnostic Centre','Robot Championship'], topics:['coefficient','like','rate','evaluate','expand','brackets','repair','net']},
    escape:{title:'Algebra Escape Room',scene:'escape',verb:'Unlock panel',labels:['The Letter-Number Door','The Matchstick Temple','The Coefficient Vault','The Substitution Chamber','The Sorting Floor','The Simplification Door','The Equivalent Expression Portal','The Architecture Chamber','The Error Detective Room','The Grand Algebra Treasure'],topics:['fixed','triangles','coefficient','evaluate','like','brackets','expand','fence','repair','net']},
    galaxy:{title:'Algebra Galaxy',scene:'space',verb:'Calculate flight command',labels:['Space Academy','Cargo Management','Supply Distribution','Spacecraft Control Panel','Research Station Expansion','Lunar Construction','Mathematical Navigation','Restore the Research Station'],topics:['fixed','rate','net','evaluate','expand','squares','cycle','fence']},
    bot:{title:'Beat the Algebra Bot',scene:'bot',verb:'Submit to the arena',labels:['Expression Builder Blitz','Pattern Master','Coefficient Challenge','Substitution Duel','Like-Term Battle','Simplification Championship','Equivalent Expression Arena','Error Detective','Master Championship'],topics:['rate','triangles','coefficient','evaluate','like','brackets','expand','repair','net']}
  };
  const descriptions={
    factory:'Configure a line, solve its production model, and ship batches from the loading dock.',
    city:'Calculate layouts and allocate plots to build a city block by block.',
    robot:'Identify, calibrate, and fit modules into the correct robot sockets.',
    escape:'Trace clues and use algebra to open the chambers in sequence.',
    galaxy:'Plan cargo and construction, then dock at the specified station bay.',
    bot:'Compete against a clearly labelled local computer opponent, or practise at your own pace.'
  };
  const chance=seed=>((Math.imul(seed ^ (seed>>>16),2246822519)>>>0)%997)/997;

  function build(world,index,seed,difficulty=2){
    const definition=Object.hasOwn(worlds,world)?worlds[world]:null;
    if(!definition||!Number.isInteger(index)||index<0||index>=definition.labels.length) throw new RangeError('Choose a listed mission.');
    const topic=definition.topics[index];
    const a=2+Math.floor(chance(seed+11)*7)+difficulty;
    const b=1+Math.floor(chance(seed+41)*8), n=4+Math.floor(chance(seed+71)*8)+difficulty;
    const units={factory:['coil','bracket'],city:['floor panel','fence panel'],robot:['sensor','housing'],escape:['blue token','gold token'],galaxy:['oxygen pack','battery'],bot:['blue tile','gold tile']}[world];
    let prompt,model,hint;
    switch(topic){
      case 'rate':
        prompt='Group x uses '+a+' '+units[0]+' units each and group y uses '+b+' '+units[1]+' units each. Write the combined count.';
        model=a+'x+'+b+'y';hint='Multiply each number of groups by its per-group count, then add.';break;
      case 'fixed':
        prompt='Keep '+b+' '+units[0]+' units in reserve and allocate '+a+' more for every team x. Write the total.';
        model=a+'x+'+b;hint='Add the reserve once.';break;
      case 'coefficient':
        prompt='Read the signed coefficient of y in '+a+'x − '+b+'y + '+n+'.';
        model='-'+b;hint='Take the sign together with the number before y.';break;
      case 'squares':
      case 'triangles': {
        const sides=topic==='squares'?4:3;
        prompt='Build '+n+' connected '+topic+' in one row. Each joins the previous figure along one edge. How many rods are needed?';
        model=sides+'+'+(sides-1)+'('+n+'−1)';hint='The first figure uses '+sides+' rods; each further one adds '+(sides-1)+'.';break;
      }
      case 'cycle':
        prompt='Beacons repeat amber, blue, green. Which numbered position carries the '+n+'th blue beacon?';
        model='3×'+n+'−1';hint='Blue marks the second of every three positions.';break;
      case 'like':
        prompt='Sort the same letter factors and simplify '+a+'x + '+b+'y + '+n+'x.';
        model=a+'x+'+b+'y+'+n+'x';hint='The two x coefficients may be added. Keep y separate.';break;
      case 'expand':
      case 'repair':
        prompt=topic==='expand'?'Expand '+a+'(x + '+b+') for the order.':'A display shows '+a+'(x + '+b+') = '+a+'x + '+b+'. Enter the corrected expanded right side.';
        model=a+'(x+'+b+')';hint='Multiply each term inside the bracket.';break;
      case 'evaluate':
        prompt='The station uses '+a+'x + '+b+' units. How many units are needed when x = '+n+'?';
        model=a+'×'+n+'+'+b;hint='Substitute the given x, multiply, then add.';break;
      case 'brackets':
        prompt='Recover the usable stock by simplifying '+n+'x − ('+a+'x − '+b+').';
        model=n+'x−('+a+'x−'+b+')';hint='Both signs inside the subtracted bracket change.';break;
      case 'square':
        prompt='A plot is a square with each side x + '+b+' metres. Give the simplified perimeter.';
        model='4(x+'+b+')';hint='Multiply a side by four.';break;
      case 'fence':
        prompt='The rectangular plan has sides x and x + '+b+' metres. Give its simplified perimeter.';
        model='2x+2(x+'+b+')';hint='Use two of each side length.';break;
      case 'net':
        prompt='From an order of '+n+'x + '+a+'y, unload '+b+'x and refund one group y. Write what remains.';
        model=n+'x+'+a+'y−('+b+'x+y)';hint='Subtract each outgoing group. Collect x and y separately.';break;
      default: throw new RangeError('This mission is unavailable.');
    }
    const expected=algebra.simplify(model);
    const expanded=['expand','repair'].includes(topic);
    const route=1+Math.floor(chance(seed+97)*4);
    const target=1+Math.floor(chance(seed+131)*4);
    const parts=1+Math.floor(chance(seed+53)*3);
    return {topic,prompt,model,expected,expanded,route,target,parts,hint,reason:model+' simplifies to '+expected+'.'};
  }

  function validate(challenge,answer) {
    if(!algebra.equivalent(challenge.expected,answer))return false;
    if(!challenge.expanded)return true;
    function expanded(tree,isFactor=false){
      if(tree.type==='group')return isFactor ? false : expanded(tree.value);
      if(tree.type==='sign')return expanded(tree.value,isFactor);
      if(tree.type==='binary'){
        if(isFactor&&['+','-'].includes(tree.operator))return false;
        const factor=isFactor||tree.operator==='*';
        return expanded(tree.left,factor)&&expanded(tree.right,factor);
      }
      return true;
    }
    return expanded(algebra.parse(answer));
  }
  const model=Object.freeze({worlds,descriptions,build,validate,chance});
  if(typeof module==='object'&&module.exports)module.exports=model;
  else root.VyasaLetterMissions=model;
})(globalThis);
