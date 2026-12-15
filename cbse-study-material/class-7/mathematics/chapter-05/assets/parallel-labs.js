(() => {
  'use strict';
  const root=document.querySelector('[data-parallel-labs]');
  const G=window.VyasaGeometry,D=window.VyasaParallelDiagram;
  if(!root||!G||!D)return;
  const rotation=['Rotate the drawing',0,-180,180];
  const theta=['Angle at the first intersection',65,20,155];
  const skew=['Turn the second line',0,-18,18];
  const shift=['Slide the crossing',0,-45,45];
  const target=['Target direction',32,-75,75];
  const heading=['Your direction',53,-135,225];
  const rounded=n=>Number(n.toFixed(2))+'°';
  const line=(point,degree,label,extra={})=>({line:G.oriented(point,degree),label,...extra});
  const html=(name,value)=>{
    const node=document.createElement(name);
    if(value!==undefined)node.textContent=value;
    return node;
  };
  function single(x,rot) {
    const model=D.crossing(x,rot);
    const values=model.measures;
    const makeRay=degree=>G.direction(degree);
    const corners=[rot,rot+x,rot+180,rot+x+180,rot+360];
    model.sectors=values.map((measure,i)=>({vertex:[0,0],key:'abcd'[i],measure,
      rays:[makeRay(corners[i]),makeRay(corners[i+1])],labelDirection:makeRay((corners[i]+corners[i+1])/2)}));
    return model;
  }
  function report(model,text) {return {model,text};}
  function three(topic,x,rot,skew=0,gap=88,slide=0){
    const model=D.three(x,rot,skew,gap,slide);
    const first=model.sectors.find(sector=>sector.interior&&sector.side===1);
    if(topic){
      const other=model.sectors.find(sector=>sector.at!==first.at&&G.classify(first,sector)===topic);
      first.selected=other.selected=true;
      let decision;
      if(!model.parallel) decision='The two lines have different directions. Parallel-line deductions need a parallel pair.';
      else if(topic==='same-side interior') decision='The parallel lines make the pair supplementary, with sum '+rounded(first.measure+other.measure)+'.';
      else decision='The lines are parallel, so the two marked angles are equal.';
      return report(model,'Angles '+first.key+' and '+other.key+' are '+topic+'. Their measures are '+rounded(first.measure)+' and '+rounded(other.measure)+'. '+decision);
    }
    return report(model,'Two distinct intersections give eight sectors. Lines l and m are '+(model.parallel?'parallel.':'non-parallel.')+' Measures in label order: '+model.sectors.map(s=>s.key+' = '+rounded(s.measure)).join(', ')+'.');
  }

  const labs=[
    ['Geometry Discovery Museum','Compare different line relationships on one drawing.',[['Direction of l',25,-80,80],['Direction of m',25,-80,170],['Vertical translation of m',50,-100,100]],
      (a,b,offset)=>{
        const lines=[line([0,0],a,'l'),line([0,offset],b,'m')];
        const kind=G.relationship(lines[0].line,lines[1].line);
        return report({lines},'The lines are '+kind+'. The model classifies their directions and checks whether their paths coincide.');
      }],
    ['Dynamic Intersecting Lines Laboratory','Rotate the upper ray and compare all four sectors.',[theta,rotation],
      (x,r)=>report(single(x,r),'Around O the angles a, b, c and d are '+G.anglesAt(G.oriented([0,0],0),G.oriented([0,0],x)).map(rounded).join(', ')+'. Their sum is 360°.')],
    ['Linear Pair Investigation Machine','Move one ray while the outer arms stay opposite.',[theta,rotation],
      (x,r)=>{
        const model=single(x,r);
        model.sectors.slice(0,2).forEach(s=>s.selected=true);
        return report(model,'Angles a and b share an arm and have a straight outer boundary. '+rounded(x)+' + '+rounded(G.linearPair(x))+' = 180°.');
      }],
    ['Vertically Opposite Angle Research Studio','Compare the two pairs at the same intersection.',[theta,rotation],
      (x,r)=>{
        const model=single(x,r);
        model.sectors[0].selected=model.sectors[2].selected=true;
        return report(model,'The highlighted vertical pair measures '+rounded(x)+' each. Both angles supplement b, so they are equal.');
      }],
    ['Virtual Protractor Laboratory','Use the protractor ticks and align your indicator to the terminal ray.',[['Target angle',64,10,170],['Your reading',35,0,180],rotation],
      (x,attempt,r)=>{
        const model=single(x,r);
        model.lines.pop();
        model.protractor={heading:r};
        model.segments=[{a:[0,0],b:G.direction(r+x).map(n=>n*145),label:'Target'},{a:[0,0],b:G.direction(r+attempt).map(n=>n*122),label:'Your ray',color:'#5fe6c3'}];
        return report(model,attempt===x?'Aligned. The chosen zero and the target ray give '+rounded(x)+'.':'Read from the zero at the baseline. Your setting is '+rounded(attempt)+', '+rounded(Math.abs(attempt-x))+' away.');
      }],
    ['Perpendicular Line Construction Studio','Rotate your line through A and test the right angle.',[target,heading],
      (a,b)=>{
        const lines=[line([0,0],a,'l'),line([0,0],b,'your line')];
        const kind=G.relationship(lines[0].line,lines[1].line);
        return report({lines,points:[{point:[0,0],label:'A'}]},kind==='perpendicular'?'Construction verified. All four angles are 90°.':'Rotate until the lines are perpendicular. The smaller departure from a right angle is '+rounded(Math.abs(G.angle(lines[0].line.direction,lines[1].line.direction)-90))+'.');
      }],
    ['Parallel Line Explorer','Move a line away from the other and compare a small tilt.',[['Line direction',18,-75,75],['Separation',75,20,130],skew],
      (a,gap,tilt)=>{
        const n=G.direction(a+90).map(x=>x*gap/2),lines=[line(n,a,'l'),line(n.map(x=>-x),a+tilt,'m')];
        const meet=G.intersection(lines[0].line,lines[1].line);
        return report({lines,points:meet?[{point:meet,label:'Intersection'}]:[]},meet?'Their extensions cross, even when the intersection lies outside the drawing.':'The distinct lines have the same direction and a constant perpendicular separation of '+gap+' units.');
      }],
    ['Virtual Paper Folding Geometry Lab','Compare the resulting creases or reflect a point through a fold.',[['Repeated horizontal halving',1,0,4],['Add vertical crease',0,0,1],['Add diagonal crease',0,0,1]],
      (halves,vertical,diagonal)=>{
        const lines=[];
        for(let i=1;i<2**halves;i++)lines.push(line([0,-135+270*i/(2**halves)],0,'',{dash:[5,5]}));
        if(vertical)lines.push(line([0,0],90,'v',{color:'#f8b876'}));
        if(diagonal)lines.push(line([0,0],45,'d',{color:'#b8caff'}));
        const original=[55,55], image=G.reflect(original,G.oriented([0,0],0));
        return report({paper:true,lines,points:halves?[{point:original,label:'P'},{point:image,label:"P′"}]:[]},(2**halves+1)+' horizontal lines including the two edges. '+(vertical?'The vertical crease is perpendicular to the horizontal set. ':'')+(diagonal?'The diagonal joins opposite corners. ':'')+(halves?'P and P′ are mirror points across the centre crease.':''));
      }],
    ['Transversal Discovery Laboratory','Rotate and slide the transversal, then tilt the second line.',[theta,rotation,skew,shift],
      (x,r,tilt,slide)=>three(null,x,r,tilt,78,slide)],
    ['Corresponding Angle Machine','Compare the matching sectors before and after tilting a line.',[theta,rotation,skew],
      (x,r,t)=>three('corresponding',x,r,t)],
    ['Alternate Angle Research Centre','Trace an interior pair across opposite sides of the transversal.',[theta,rotation,skew],
      (x,r,t)=>three('alternate interior',x,r,t)],
    ['Same-Side Interior Angle Laboratory','Compare the interior angle sum under different conditions.',[theta,rotation,skew],
      (x,r,t)=>three('same-side interior',x,r,t)],
    ['Virtual Ruler and Set-Square Construction Centre','Slide a set square along the guide and choose its drawing edge.',[rotation,['Slide along the guide',65,-100,100],['Draw along the long edge',0,0,1]],
      (r,x,long)=>{
        const point=G.direction(r).map(v=>v*x);
        const d=G.direction(r).map(v=>v*48),n=G.direction(r+90).map(v=>v*36);
        const add=(a,b)=>a.map((v,i)=>v+b[i]);
        const corner=add(point,d),tip=add(point,n);
        const lines=[line([0,0],r,'guide'),line(G.direction(r).map(v=>v*(-115)),r+90,'previous'),line(point,r+90,'new')];
        if(long){const edge=r+Math.atan2(36,-48)*180/Math.PI;lines[1]=line(G.direction(r+90).map(v=>v*(-75)),edge,'previous');lines[2]=line(corner,edge,'new');}
        const segments=[{a:point,b:corner},{a:corner,b:tip},{a:tip,b:point}];
        return report({lines,segments},long?'Sliding keeps the long side at the same angle. Trace another distinct line with that edge.':'Both constructed lines are perpendicular to the guide, so they are parallel.');
      }],
    ['Optical Illusion Investigation Centre','Toggle the slant marks and test the directions.',[['Show slant marks',1,0,1],['Tilt the bottom comparison line',0,-8,8]],
      (illusion,tilt)=>{
        const lines=[line([0,50],0,'top'),line([0,-50],tilt,'bottom')];
        return report({lines,illusion:!!illusion},G.relationship(lines[0].line,lines[1].line)==='parallel'?'The two comparison lines are parallel. The background may make the distance appear to change.':'The comparison lines have different directions. Turning off the background makes the tilt easier to see.');
      }],
    ['Master Geometry Research Studio','Select the geometry test for your latest configuration.',[theta,rotation,skew,['Test to apply (1 corresponding, 2 alternate, 3 interior)',1,1,3]],
      (x,r,t,kind)=>three(['corresponding','alternate interior','same-side interior'][kind-1],x,r,t)]
  ];

  const chooser=html('select'), chooserLabel=html('label','Choose an experiment');
  chooserLabel.append(chooser);
  labs.forEach(([name],i)=>{const option=html('option',name);option.value=i;chooser.append(option);});
  const headingNode=html('h2'), directions=html('p'), controls=html('div'), board=html('div'), tools=html('div');
  controls.className='parallel-controls';
  tools.className='square-actions';
  root.append(chooserLabel,headingNode,directions,controls,board,tools);
  const diagram=D.mount(board);
  let fields=[], undo=[], redo=[], previous=[], zoom=1, center=[0,0], active=0;
  function button(name,click){const b=html('button',name);b.type='button';b.onclick=click;tools.append(b);return b;}
  const back=button('Undo adjustment',()=>restore(undo,redo));
  const next=button('Redo adjustment',()=>restore(redo,undo));
  button('Zoom in',()=>{zoom=Math.min(2,zoom+.25);render();});
  button('Zoom out',()=>{zoom=Math.max(.75,zoom-.25);render();});
  button('Pan left',()=>{center=[center[0]-25,center[1]];render();});
  button('Pan right',()=>{center=[center[0]+25,center[1]];render();});
  button('Reset view',()=>{zoom=1;center=[0,0];render();});
  button('Download diagram PNG',()=>diagram.exportImage());
  function values(){return fields.map(x=>x.valueAsNumber);}
  function update(){
    const current=values();
    if(current.some((value,i)=>value!==previous[i])){
      undo.push(previous);
      redo=[];
      previous=current;
    }
    render();
  }
  function restore(stack,other){
    if(!stack.length)return;
    other.push(values());
    previous=stack.pop();
    fields.forEach((x,i)=>x.value=previous[i]);
    render();
  }
  function render(){
    fields.forEach(x=>x.nextElementSibling.textContent=x.value);
    back.disabled=!undo.length;next.disabled=!redo.length;
    try {
      const {model,text}=labs[active][3](...values());
      diagram.show({...model,zoom,center},text);
    }catch(error){
      diagram.show({},error.message);
    }
  }
  function open(){
    active=Number(chooser.value);
    const[name,description,definitions]=labs[active];
    headingNode.textContent=name;
    directions.textContent=description;
    controls.replaceChildren();
    fields=definitions.map(([description,value,min,max])=>{
      const label=html('label',description), field=html('input'), output=html('output');
      field.type='range';field.value=value;field.min=min;field.max=max;field.step=1;field.value=value;
      field.addEventListener('input',render);
      field.addEventListener('change',update);
      label.append(field,output);controls.append(label);
      return field;
    });
    previous=values();undo=[];redo=[];zoom=1;center=[0,0];
    render();
  }
  diagram.canvas.addEventListener('pointerup',event=>{
    if (![1,2,3].includes(active))return;
    const rect=diagram.canvas.getBoundingClientRect();
    const r=fields[1].valueAsNumber;
    const raw=[(event.clientX-rect.left)/rect.width*720-360,170-(event.clientY-rect.top)/rect.height*340];
    const x=raw[0]/zoom+center[0],y=raw[1]/zoom+center[1];
    if (Math.hypot(x,y)<8)return;
    const heading=(Math.round(Math.atan2(y,x)*180/Math.PI)-r+360)%180;
    fields[0].value=Math.max(Number(fields[0].min),Math.min(Number(fields[0].max),heading));
    update();
  });
  chooser.addEventListener('change',open);
  const id=Number(new URLSearchParams(location.search).get('lab'));
  if (Number.isInteger(id)&&id>=1&&id<=labs.length) chooser.value=id-1;
  open();
})();
