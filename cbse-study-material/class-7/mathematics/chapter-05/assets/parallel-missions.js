(function(root){
  'use strict';
  const G=typeof module==='object'&&module.exports?require('./parallel-geometry.js'):root.VyasaGeometry;
  const worlds={
    rail:{title:'Railway Empire — Parallel Track Engineer',scene:'race',action:'Set switch',targets:['Station','Goods yard','Signal box','Depot'],
      mission:['Railway Apprentice','Parallel Track Construction','Junction Engineer','Perpendicular Crossing','Transversal Track','Angle Inspection','Network Repair','Railway Empire'],
      type:['parallel','parallel','vertical','perpendicular','corresponding','linear','repair','interior']},
    city:{title:'Metro City — Road Network Architect',scene:'city',action:'Place road',targets:['Central district','Market district','Park district','School district'],
      mission:['First City Street','Downtown Grid','Diagonal Avenue','Intersection Inspector','Corresponding Angle District','Alternate Angle Avenue','Interior Angle Challenge','Build Vyasa Metro City'],
      type:['parallel','perpendicular','linear','vertical','corresponding','alternate','interior','repair']},
    laser:{title:'Laser Geometry — Secret Laboratory',scene:'space',action:'Direct beam',targets:['Mirror 1','Mirror 2','Mirror 3','Reactor'],
      mission:['Beam Alignment','Right-Angle Reactor','Intersection Chamber','Linear Pair Reactor','Transversal Grid','Corresponding Angle Lock','Alternate Angle Portal','Interior Angle Chamber','Geometry Error Detector','Activate the Research Centre'],
      type:['precision','perpendicular','vertical','linear','parallel','corresponding','alternate','interior','repair','precision']},
    tower:{title:'Sky Tower — Geometry Construction Tycoon',scene:'city',action:'Install structure',targets:['North bay','East bay','South bay','West bay'],
      mission:['Foundation Grid','Parallel Columns','Horizontal Beam Installation','Window Frame Engineer','Diagonal Support Investigation','Angle Inspection','Construction Error Detective','Sky Tower Masterpiece'],
      type:['perpendicular','parallel','corresponding','perpendicular','alternate','vertical','repair','interior']},
    island:{title:'Illusion Island — The Geometry Mystery',scene:'escape',action:'Register trail marker',targets:['Cliff trail','Forest trail','Stone gate','Harbour'],
      mission:['The Parallel Path','The Hidden Intersection','The Right-Angle Temple','The Linear Pair Bridge','The Opposite Angle Vault','The Corresponding Angle Gallery','The Alternate Angle Passage','The Supplementary Chamber','The Optical Illusion Museum','The Grand Geometry Treasure'],
      type:['parallel','precision','perpendicular','linear','vertical','corresponding','alternate','interior','repair','interior']},
    bot:{title:'Beat the Geometry Bot',scene:'bot',action:'Register result',targets:['Arena station 1','Arena station 2','Arena station 3','Arena station 4'],
      mission:['Angle Blitz','Precision Protractor','Parallel Construction Duel','Perpendicular Challenge','Transversal Battle','Missing Angle Championship','Geometry Proof Arena','Optical Illusion Detective','Master Championship'],
      type:['vertical','precision','parallel','perpendicular','corresponding','linear','alternate','repair','interior']}
  };
  const descriptions={
    rail:'Align tracks and set two switches in sequence to send a train to the right yard.',
    city:'Build perpendicular crossings and allocate road pieces to named city districts.',
    laser:'Rotate an emitter to the required angle, then steer through the mirror sequence.',
    tower:'Align supports and install the approved beam in its construction bay.',
    island:'Remove distractions, compare the trails and follow a two-marker route.',
    bot:'Construct angles against a computer opponent or practise at your own pace.'
  };
  const random=seed=>((Math.imul(seed^(seed>>>16),2246822507)>>>0)%991)/991;
  const mod=(n,b)=>((n%b)+b)%b;
  function challenge(world,index,seed,difficulty=2){
    const game=Object.hasOwn(worlds,world)?worlds[world]:null;
    if(!game||!Number.isInteger(index)||index<0||index>=game.mission.length)throw new RangeError('Choose a listed mission.');
    const type=game.type[index];
    const base=Math.round(random(seed+17)*70)-35;
    let givens=25+Math.floor(random(seed+71)*105)+Math.min(difficulty,4);
    if(givens===90)givens=91;
    let opening=givens, ask='', reason='';
    if(['parallel','repair'].includes(type)){
      opening=0;
      ask=type==='repair'?'Repair the skewed line so that it becomes parallel to the fixed line.':'Construct a distinct line parallel to the fixed guide.';
      reason='Distinct lines running in the same direction in one plane are parallel.';
    }else if(type==='perpendicular'){
      opening=90;ask='Rotate the candidate line until it crosses the guide at a right angle.';reason='Perpendicular lines form an opening of 90°.';
    }else if(type==='precision'){
      ask='Rotate the ray until the indicated opening is '+givens+'°.';reason='Read the protractor from its zero on the fixed baseline.';
    }else if(type==='linear'){
      opening=G.linearPair(givens);ask='The neighbour measures '+givens+'°. Build its linear-pair partner.';reason='A linear pair totals 180°, so 180° − '+givens+'° = '+opening+'°.';
    }else if(type==='interior'){
      opening=G.inferredAngle('same-side interior',givens,true);ask='A same-side interior angle at the marked parallel guides is '+givens+'°. Construct the partner opening.';
      reason='At parallel lines a same-side interior pair totals 180°. The partner is '+opening+'°.';
    }else {
      const kind={vertical:'vertically opposite',alternate:'alternate interior',corresponding:'corresponding'}[type];
      opening=G.inferredAngle(kind,givens,true);
      ask='The given opening is '+givens+'°. Construct an opening with the same measure as its '+kind+' partner'+(type==='vertical'?'.':' at the parallel guides.');
      reason='The '+kind+' pair has equal measures, so construct '+opening+'°.';
    }
    const relative=type==='perpendicular'?90:opening;
    return {type,base,opening:relative,answer:mod(base+relative,360),given:givens,ask,reason,
      first:Math.floor(random(seed+155)*4),second:Math.floor(random(seed+291)*4)};
  }
  function accept(model,bearing){
    if(!Number.isInteger(bearing)||bearing<0||bearing>359)return false;
    if(['parallel','repair'].includes(model.type))return mod(bearing-model.base,180)===0;
    if(model.type==='perpendicular')return mod(bearing-model.base,180)===90;
    return bearing===model.answer;
  }
  const api={worlds,descriptions,challenge,accept,random};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.VyasaParallelMissions=api;
})(globalThis);
