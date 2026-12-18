(function(root){
  'use strict';
  const node=typeof module==='object'&&module.exports;
  const G=node?require('./twins-engine.js'):root.VyasaTwins;
  const worlds={
    mirror:{title:'Geometric Twins — Mirror World',action:'Match the portal',success:'Portal aligned',scene:'bot',
      intro:'Turn and fit the geometry keys to open an optical passage.',
      names:['The Twin Gate','Rotation Chamber','Reflection Portal','The False Twin','Vertex Connection','Triangle Keys','The Included Angle','The Ambiguous Chamber','The Right Triangle Portal','Escape Mirror World'],
      modes:['overlay','overlay','mirror','aaa','correspond','sss','sas','ssa','rhs','proof']},
    bridge:{title:'Bridge Builder — Geometry Engineer',action:'Inspect component',success:'Bridge component installed',scene:'bridge',
      intro:'Reproduce matched components and check the evidence for every truss.',
      names:['Engineering Apprentice','Triangle Frame Workshop','Angle Joint Assembly','Precision Support Design','Remote Measurement Challenge','Right-Angled Support Frames','Defective Component Investigation','Symmetrical Bridge Design','Modular Bridge Expansion','Grand Bridge Engineering Project'],
      modes:['overlay','sss','sas','asa','aas','rhs','ssa','iso','sss','proof']},
    city:{title:'Geometry City — Master Architect',action:'Approve construction',success:'Design approved',scene:'architect',
      intro:'Lay out city structures from plans, matched frames and repeated roof modules.',
      names:['Architectural Apprentice','Tile Designer','Roof Frame Construction','Geometric Garden','Architectural Blueprint','Remote Building Measurements','Staircase and Ramp Geometry','Symmetrical Monument','Equilateral Plaza','Master Geometry City'],
      modes:['overlay','mirror','sss','sas','asa','aas','rhs','iso','equilateral','proof']},
    factory:{title:'Robo Factory — Twin Assembly',action:'Run quality control',success:'Part certified',scene:'engineering',
      intro:'Align and manufacture robot components with precise controls.',
      names:['Factory Apprentice','Shape Alignment','Three-Side Manufacturing','Precision Joint Manufacturing','Angle-Based Production','Remote Specification Challenge','Right Triangle Components','Defective Blueprint Detection','Robot Symmetry Assembly','Master Robot Engineer'],
      modes:['overlay','mirror','sss','sas','asa','aas','rhs','ssa','iso','proof']},
    temple:{title:'The Lost Temple of Congruence',action:'Test the chamber',success:'Chamber unlocked',scene:'escape',
      intro:'Open stone locks by constructing shapes and assembling valid geometric evidence.',
      names:['The Geometric Twin Door','The Mirror Passage','The Three-Side Lock','The Angle Trap','The Included-Angle Chamber','The Two Possible Paths','The ASA Mechanism','The AAS Vault','The Right Triangle Sanctuary','The Master Geometric Proof'],
      modes:['overlay','mirror','sss','aaa','sas','ssa','asa','aas','rhs','proof']},
    bot:{title:'Beat the Geometry Bot — World Championship',action:'Submit build',success:'Construction verified',scene:'bot',
      intro:'Build exact parts in practice, against a timed local bot, or in a two-player relay.',
      names:['Rigid Motion Sprint','Correspondence Trial','Three-Side Cup','Included Angle Trial','Non-Included Angles','Right Triangle Race','Ambiguous Build','Isosceles Relay','Equilateral Heat','Championship Proof'],
      modes:['overlay','correspond','sss','sas','aas','rhs','ssa','iso','equilateral','proof']}
  };
  const testPoints=(mode,t)=>{
    const {a,b,c}=t;
    return ({
      sss:()=>G.sss(a,b,c),sas:()=>G.sas(a,b,c),asa:()=>G.asa(a,b,c),aas:()=>G.aas(a,b,c),rhs:()=>G.rhs(a,b),
      iso:()=>G.sas(a,a,c),equilateral:()=>G.sss(a,a,a)
    })[mode]?.();
  };
  const near=(a,b)=>typeof b==='number'?Math.abs(a-b)<1e-7:a===b;
  function challenge(world,index,seed=1){
    const entry=worlds[world];
    if(!entry||!Number.isInteger(index)||index<0||index>=10)return null;
    const v=(index+seed)%4;
    const raw=entry.modes[index], mode=raw==='mirror'?'overlay':raw;
    let target,initial,prompt,hint,evaluate;
    if(mode==='overlay'){
      target={dx:0,dy:0,turn:0,flip:'Original'};
      initial={dx:2+v,dy:-2,turn:30+5*v,flip:raw==='mirror'?'Reflected':'Original'};
      prompt='Fit P over A, Q over B and R over C. Slide the moving key, rotate it and flip it if needed.';
      hint='Align the sides longest-to-longest and use the matching vertex labels. Dragging also moves the piece.';
      evaluate=(s)=>Object.keys(target).every(k=>near(s[k],target[k]));
    }else if(mode==='correspond'){
      target={order:'RPQ'};initial={order:'PQR'};
      prompt='The workbench rotates and reflects the component. Choose the P, Q and R order that pairs with A, B and C.';
      hint='The common vertex of sides AB and AC in the reference must match the common vertex of comparable lengths in the other component.';
      evaluate=(s)=>s.order===target.order;
    }else if(mode==='proof'){
      const goals=[
        ['AB, BC and AC','None','No right angle stated','SSS'],
        ['AB and AC','A','No right angle stated','SAS'],
        ['AB only','A and B','No right angle stated','ASA'],
        ['AB only','A and C','No right angle stated','AAS']
      ];
      const [sides,angles,right,criterion]=goals[v];
      target={sides,angles,right};initial={sides:'None',angles:'None',right};
      prompt='Mark the recorded evidence on both components. Sides: '+sides+'. Angles: '+angles+'. Submit the resulting proof.';
      hint='Use only the recorded measurements and inspect the argument displayed below the diagram.';
      evaluate=(s,m)=>m.proof===criterion&&Object.keys(target).every(k=>near(s[k],target[k]));
    }else if(mode==='aaa'){
      target={a:6+v,b:45,c:55,scale:1.5};
      initial={a:6,b:45,c:55,scale:1};
      prompt='Set reference AB to '+target.a+' units and keep its angles at 45° and 55°. Increase the comparison scale to 1.5 to demonstrate that AAA can give different sizes.';
      hint='The same two measured angles determine the third. The scale determines the size.';
      evaluate=(s,m)=>Object.keys(target).every(k=>near(s[k],target[k]))&&m.points&&G.match(m.points,m.comparison).length===0;
    }else if(mode==='ssa'){
      const a=6+2*v;
      target={a,b:a/2+1,c:30};
      initial={a,b:a/2,c:30};
      prompt='Fix AB at '+a+' units and angle A at 30°. Set BC to '+target.b+' units to open the two possible paths.';
      hint='An arc with radius greater than half the base but less than the base crosses the ray twice at 30°.';
      evaluate=(s,m)=>Object.keys(target).every(k=>near(s[k],target[k]))&&!!m.points&&!!m.comparison&&G.match(m.points,m.comparison).length===0;
    }else{
      const a=6+v,b=4+v,c=7+v;
      target=({
        sss:{a,b,c},sas:{a,b,c:40+5*v},asa:{a,b:38+2*v,c:60+v},aas:{a,b:36+4*v,c:70+v},
        rhs:{a:5+v,b:3+v},iso:{a,c:68+8*v},equilateral:{a}
      })[mode];
      initial=Object.fromEntries(Object.entries(target).map(([k,value])=>[k,value+1]));
      prompt=({
        sss:'Build AB = '+a+', AC = '+b+', BC = '+c+' units and check the two reflected positions.',
        sas:'Build AB = '+a+' and AC = '+b+' units meeting at '+target.c+'°.',
        asa:'Build a '+a+'-unit AB base with ∠A = '+target.b+'° and ∠B = '+target.c+'°.',
        aas:'Use AB = '+a+' units, ∠A = '+target.b+'° and the remote ∠C = '+target.c+'°.',
        rhs:'Machine a right triangle with hypotenuse '+target.a+' units and leg '+target.b+' units.',
        iso:'Build an isosceles module with legs '+a+' units and apex '+target.c+'°. Inspect both base angles.',
        equilateral:'Build one equilateral module of side '+a+' units and inspect its three angles.'
      })[mode];
      hint=({sss:'Match the compass radii to the sides at the baseline endpoints.',sas:'Set the angle between the two given lengths.',asa:'Measure an angle inward from each end of AB.',
        aas:'Recover the remaining angle from 180°.',rhs:'The longest side must be opposite the right angle.',iso:'The equal sides meet at the apex.',equilateral:'All sides agree and all angles are 60°.'})[mode];
      const solution=testPoints(mode,target);
      evaluate=(s,m)=>Object.keys(target).every(k=>near(s[k],target[k]))&&!!m.points&&G.match(solution,m.points).length>0;
    }
    return {mode,target,initial,prompt,hint,evaluate,title:entry.names[index]};
  }
  const api={worlds,challenge,testPoints};
  if(node)module.exports=api;else root.VyasaTwinsMissions=api;
})(globalThis);
