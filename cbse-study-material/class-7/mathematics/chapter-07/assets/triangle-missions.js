(function (root) {
  'use strict';
  const G = root.VyasaTriangleGeometry || (typeof require==='function' && require('./triangle-engine.js'));
  const worlds = {
    bridge: {
      title:'Triangle Bridge Builder', action:'Inspect truss', success:'Truss installed', material:'steel',
      intro:'Select rods, adjust the span, and build a bridge one structural bay at a time.',
      names:['Apprentice Engineer','Rod Selection Challenge','The Impossible Bridge','Three-Side Construction','Mountain Crossing','Precision Angle Challenge','Bridge Height Investigation','Framework Classification','Material Planning','Master Bridge Engineer'],
      modes:['equilateral','sss','inequality','sss','bridge','sas','altitude','classification','missing','bridge']
    },
    architect: {
      title:'Geometry Architect Tycoon', action:'Approve blueprint', success:'Blueprint approved', material:'glass',
      intro:'Set out a roof or pavilion plan and place each approved structure on the city grid.',
      names:['The First Roof','Equilateral Pavilion','Modern Glass Building','Right-Triangle Tower','Roof Angle Designer','Building Height Challenge','The Impossible Blueprint','Architectural Classification','City Expansion Project','Grand Geometry Architect'],
      modes:['sss','equilateral','asa','altitude','sas','altitude','asa-invalid','classification','missing','bridge']
    },
    escape: {
      title:'Triangle Escape — The Lost Temple', action:'Test gate mechanism', success:'Gate unlocked', material:'stone',
      intro:'Solve one physical geometry lock at a time to open the temple’s route.',
      names:['The Three-Line Gate','The Equilateral Key','The Intersecting Circles','The Three-Rod Door','The Impossible Passage','The Angle Portal','The Missing Side Mystery','The Perpendicular Chamber','The Triangle Classification Vault','Escape the Lost Temple'],
      modes:['lines','equilateral','circles','sss','inequality','asa','missing','altitude','classification','sas']
    },
    survey: {
      title:'Mountain Surveyor Expedition', action:'Record survey point', success:'Station recorded', material:'wood',
      intro:'Mark a baseline, locate targets by intersecting measurements, and complete a mountain survey.',
      names:['Surveyor Training Camp','Establish the Baseline','Locate the Third Point','Triangular Survey Plot','The Unreachable Point','River Valley Mapping','Perpendicular Distance Challenge','Mountain Observation Station','Survey Error Investigation','Grand Mountain Expedition'],
      modes:['tools','sss','sas','asa','inequality','circles','altitude','asa','asa-invalid','bridge']
    },
    engineering: {
      title:'Geometry Engineering Simulator', action:'Run quality check', success:'Measurement certified', material:'steel',
      intro:'Calibrate your instruments, build parts, and run geometric quality checks.',
      names:['Instrument Technician','Equilateral Construction Machine','Circle Intersection Processor','Three-Side Manufacturing','Feasibility Testing Chamber','Angle Calibration Station','Precision Perpendicular Machine','Altitude Engineering Station','Geometry Quality Control','Master Geometry Research Scientist'],
      modes:['tools','equilateral','circles','sss','inequality','sas','altitude','altitude','classification','asa']
    },
    bot: {
      title:'Beat the Triangle Bot — World Championship', action:'Submit construction', success:'Construction verified', material:'neon',
      intro:'Build a geometry solution against a local bot, against a second player or in solo practice.',
      names:['Equilateral Sprint','Compass Calibration','The Circle Race','The Three-Rod Duel','Feasibility Trial','Included Angle Cup','Baseline Angles Cup','Altitude Challenge','Classification Round','Triangle Championship'],
      modes:['equilateral','tools','circles','sss','inequality','sas','asa','altitude','classification','bridge']
    }
  };
  function challenge(world,index,seed=0) {
    const info=worlds[world];
    if(!info || index<0 || index>=info.modes.length)return null;
    const raw=info.modes[index];
    const shift=(index+seed)%4;
    const base=6+shift, side=5+shift, other=7+shift;
    const various=Object.keys(worlds).indexOf(world)%3;
    let mode=raw, target, prompt, hint, evaluate, choice;
    function exact(keys=['a','b','c']){
      return (s,m)=>!!m && keys.every(k=>Math.abs(s[k]-target[k])<1e-8);
    }
    if(raw==='equilateral'||raw==='sss'||raw==='bridge'){
      target={a:base,b:raw==='equilateral'?base:side,c:raw==='equilateral'?base:raw==='bridge'?side:other};
      prompt='Set AB to '+target.a+', AC to '+target.b+' and BC to '+target.c+' units, then verify that the frame closes.';
      hint='Measure from each baseline endpoint. The compass opening at A is AC and the opening at B is BC.';
      evaluate=(s,m)=>exact()(s,m)&&G.validate(m,{lengths:[target.a,target.c,target.b]});
    }else if(raw==='sas' || raw==='asa'){
      target=raw==='sas'?{a:base,b:side,c:35+10*shift}:{a:base,b:36+2*shift,c:62+4*shift};
      prompt=raw==='sas'?'Build AB = '+target.a+' and AC = '+target.b+' units with '+target.c+'° at A.':'Set a '+target.a+'-unit baseline with angle '+target.b+'° at A and '+target.c+'° at B.';
      hint=raw==='sas'?'The given angle is at the meeting point of AB and AC.':'At B, measure from the ray BA towards the apex.';
      evaluate=(s,m)=>exact()(s,m)&&G.validate(m,raw==='sas'?{lengths:[target.a,null,target.b],angles:[target.c,null,null]}:{lengths:[target.a,null,null],angles:[target.b,target.c,null]});
    }else if(raw==='asa-invalid'){
      mode='asa';target={a:base,b:40+5*shift,c:140-5*shift};
      prompt='Use AB = '+base+' and A = '+target.b+'°. Adjust B until the two rays are parallel.';
      hint='A pair of parallel rays makes same-side interior angles summing to 180°.';
      evaluate=s=>s.a===target.a&&s.b===target.b&&s.b+s.c===180;
    }else if(raw==='circles'){
      const radius=4+shift;
      target={a:2*radius,b:radius,c:radius};
      prompt='Set both compass radii to '+radius+' units. Move the centres until the circles touch externally exactly once.';
      hint='The two radii meet end to end when the distance between centres equals their sum.';
      evaluate=s=>s.b===radius&&s.c===radius&&G.circles({x:0,y:0},s.b,{x:s.a,y:0},s.c).kind==='external tangent';
    }else if(raw==='inequality'){
      target={a:base+3,b:base-2,c:5};
      prompt='Set brace lengths to '+target.b+' and '+target.c+' units. Test the flat limit: select the span where the rods just touch along the baseline.';
      hint='Join both braces end to end along a straight line.';
      evaluate=s=>s.b===target.b&&s.c===target.c&&G.feasibility(s.a,s.b,s.c)==='degenerate';
    }else if(raw==='missing'){
      target={a:base,b:base,c:other};
      prompt='Fix the two known lengths at '+base+' and '+other+' units. Install any whole-unit third rod that can close the triangle.';
      hint='The new rod is strictly between the difference and sum of the two known lengths.';
      evaluate=s=>s.b===base&&s.c===other&&Number.isInteger(s.a)&&G.feasibility(s.a,s.b,s.c)==='valid';
    }else if(raw==='altitude'){
      const offset=[base/2,0,-2][(index+various)%3];
      target={a:base,b:offset,c:3+shift};
      prompt='Set AB to '+base+' units and C to height '+target.c+' units. Move C to the '+(offset===0?'endpoint A':offset<0?'extension beyond A':'middle of AB')+' vertically; select C as your altitude source.';
      hint='Keep the altitude perpendicular to AB. Check where H lands.';
      evaluate=(s,m)=>exact()(s,m)&&s.base===2&&G.validate(m,{altitudeKind:offset===0?'endpoint':offset<0?'extension':'inside'});
    }else if(raw==='classification'){
      const scale=1+(shift%2);
      const triples=[[4,4,4],[5,4,4],[5,3,4]];
      const group=(index+various+shift)%3;
      target=Object.fromEntries(triples[group].map((v,i)=>['abc'[i],v*scale]));
      const m=G.measure(G.sss(target.a,target.b,target.c));
      choice=[m.sides,m.anglesType].join(' ');
      prompt='Set AB, AC and BC to '+[target.a,target.b,target.c].join(', ')+' units. Set the two classification seals to the verified result.';
      hint='Count sides that agree, then compare the largest angle with 90°.';
      evaluate=(s,m,guess)=>exact()(s,m)&&guess===choice&&G.validate(m,{sides:choice.split(' ')[0],anglesType:choice.split(' ')[1]});
    }else if(raw==='tools'){
      target={a:2+shift,b:3,c:90,radius:2+shift};
      prompt='Set the compass centre to ('+target.a+', '+target.b+') and its opening to '+target.radius+' units. Add a compass mark.';
      hint='The compass point belongs at the centre. The opening is the radius.';
      evaluate=s=>s.marks.some(mark=>mark.instrument==='Compass'&&['a','b','radius'].every(key=>Math.abs(mark[key]-target[key])<1e-8));
    }else{
      target={a:8,b:110,c:3+shift/2};
      prompt='Set the baseline crossing at 8, rotate the blue line to 110°, and shift the third line to '+target.c+'. Close the gate’s three-line outline.';
      hint='The three crossings must be distinct. If both sloped lines hit the same spot, there is no enclosed area.';
      evaluate=(s,m)=>exact()(s,m)&&!!G.measure(m);
    }
    return { mode,target,prompt,hint,evaluate,choice,title:info.names[index],initial:raw==='tools'?{instrument:'Compass'}:
      {...Object.fromEntries(Object.entries(target).map(([k,value])=>[k,k==='c'&&['sas','asa','asa-invalid'].includes(raw)?value-7:value+1])),step:3} };
  }
  const api={worlds,challenge};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.VyasaTriangleMissions=api;
})(globalThis);
