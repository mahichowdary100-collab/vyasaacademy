(function(){
  'use strict';
  const G=window.VyasaTwins;
  const labs=[
    ['Geometric Twins Discovery Museum','Compare shapes that are turned, flipped or resized.','museum'],
    ['Superimposition Studio','Slide, turn and flip the moving triangle until its boundary overlaps the reference.','overlay'],
    ['Shape Transformation Laboratory','Compare rigid changes with resizing.','transform'],
    ['Corresponding Vertices Detective','Choose the order of the moving vertices and test the correspondence.','correspond'],
    ['SSS Triangle Construction Laboratory','Change the three sides and compare the reflected arc intersections.','sss'],
    ['AAA Shape and Size Investigation','Keep the angles fixed and change the base length.','aaa'],
    ['SAS Construction Studio','Set two lengths and the angle where they meet.','sas'],
    ['SSA Ambiguity Research Laboratory','Move the radius through the zero, one and two intersection cases.','ssa'],
    ['ASA Triangle Construction Studio','Draw two rays from the ends of the known side.','asa'],
    ['AAS Investigation Centre','Recover the remaining angle before constructing the triangle.','aas'],
    ['RHS Right Triangle Laboratory','Compare two reflected right triangles from a leg and a hypotenuse.','rhs'],
    ['Geometric Proof Builder','Choose the actual evidence and test which rule it supports.','proof'],
    ['Isosceles Triangle Research Centre','Adjust the apex angle and compare the equal base angles.','iso'],
    ['Equilateral Triangle Investigation','Change the side length while keeping all angles equal.','equilateral'],
    ['Master Geometry Research Centre','Switch construction methods and record your measurements.','master']
  ];
  const N=(key,label,value,min=1,max=24,step=.1)=>({key,label,value,min,max,step});
  const S=(key,label,values)=>({key,label,value:values[0],values});
  const base=N('a','Baseline AB',6), side=N('b','Side AC',5);
  const angle=(key,label,value)=>N(key,label,value,1,179,1);
  const transformations=[N('dx','Horizontal slide',2,-10,10,.5),N('dy','Vertical slide',-1,-8,8,.5),
    N('turn','Rotation (degrees)',30,-180,180,5),S('flip','Orientation',['Original','Reflected']),N('scale','Scale',1,.25,2.5,.05)];
  const settings={
    museum:[S('sample','Compare with reference',['Turned copy','Reflected copy','Resized copy'])],
    overlay:transformations.slice(0,4),
    transform:transformations,
    correspond:[S('order','Order matching A, B, C',['PQR','PRQ','QPR','QRP','RPQ','RQP'])],
    sss:[base,side,N('c','Third side',7)],
    aaa:[base,angle('b','Angle A',45),angle('c','Angle B',55),N('scale','Comparison scale',1.5,.5,2.5,.1)],
    sas:[base,N('b','Side AC',5),angle('c','Included angle A',60)],
    ssa:[base,N('b','Opposite side BC',4),angle('c','Non-included angle A',30)],
    asa:[base,angle('b','Angle A',45),angle('c','Angle B',65)],
    aas:[base,angle('b','Angle A',35),angle('c','Angle C',75)],
    rhs:[N('a','Hypotenuse BC',5),N('b','Leg AB',4)],
    proof:[S('sides','Marked sides',['AB and AC','AB and BC','AC and BC','AB only','AC only','BC only','AB, BC and AC','None']),
      S('angles','Marked angles',['A','B','C','A and B','A and C','B and C','A, B and C','None']),
      S('right','Right-angle evidence',['No right angle stated','The single marked angle is right'])],
    iso:[N('a','Two equal sides',5),angle('c','Apex angle',80)],
    equilateral:[N('a','Common side length',5)]
  };
  const reference=G.sss(6,5,7);
  const pairNames=['ABC','PQR'];
  const close=points=>points&&G.measure(points);
  const f=n=>Number(n.toFixed(2));
  function dataFor(mode,state){
    const {a,b,c,scale}=state;
    let points,comparison,guide=[],status='',proof='';
    if(mode==='museum'){
      points=reference;
      comparison=G.transform(reference,{rotation:48,reflect:state.sample==='Reflected copy',scale:state.sample==='Resized copy'?1.45:1});
      status=G.match(points,comparison).length?'Congruent. All corresponding sides and angles match.':'Different sizes. The angles agree, but corresponding lengths differ.';
    }else if(mode==='overlay'||mode==='transform'){
      points=reference;
      comparison=G.transform(reference,{dx:state.dx,dy:state.dy,rotation:state.turn,reflect:state.flip==='Reflected',scale:scale??1});
      const error=Math.max(...points.map((p,i)=>G.distance(p,comparison[i])));
      status=error<1e-7?'Exact superimposition.':(G.match(points,comparison).length?'Congruent shapes. ':'Different sizes. ')+'Largest labelled point gap: '+f(error)+' units.';
    }else if(mode==='correspond'){
      points=reference;
      const turned=G.transform(reference,{rotation:135,reflect:true});
      comparison=[turned[1],turned[2],turned[0]];
      const order=[...state.order].map(k=>'PQR'.indexOf(k));
      status=G.match(points,comparison).some(candidate=>candidate.every((v,i)=>v===order[i]))?
        'Correct correspondence: △ABC ≅ △'+state.order+'.':'Compare the endpoints of the longest side before choosing the whole order.';
    }else if(mode==='proof'){
      points=reference;comparison=G.transform(points,{rotation:140,reflect:true});
      const opposites={AB:2,AC:1,BC:0};
      const sideEvidence=(state.sides.match(/AB|AC|BC/g)||[]).map(s=>opposites[s]);
      const angleEvidence=(state.angles.match(/[ABC]/g)||[]).map(s=>'ABC'.indexOf(s));
      proof=G.rule(sideEvidence,angleEvidence,state.right==='The single marked angle is right');
      guide=[sideEvidence,angleEvidence];
      status=({AAA:'AAA preserves shape but gives no size.',SSA:'SSA is generally insufficient. Check the possible circle intersections.',
        Insufficient:'There is insufficient evidence.',SSS:'SSS: all three corresponding sides are marked.',SAS:'SAS: the marked angle is between the two marked sides.',
        ASA:'ASA: the marked side joins the two marked angles.',AAS:'AAS: recover the third angle before applying ASA.',RHS:'RHS: right angle, corresponding hypotenuse and corresponding leg.'})[proof];
      if(angleEvidence.length===1&&state.right==='The single marked angle is right'){
        const order=[0,1,2],rightIndex=angleEvidence[0],values=G.rhs(5,4);
        if(rightIndex!==0)[order[0],order[rightIndex]]=[order[rightIndex],order[0]];
        points=order.map(i=>values[i]);comparison=G.transform(points,{rotation:135,reflect:true});
      }
    }else if(mode==='ssa'){
      const valid=G.ssa(a,b,c);points=valid[0];comparison=valid[1];
      const length=Math.max(a+b,2);
      guide=[{cent:{x:a,y:0},radius:b},[{x:0,y:0},{x:length*Math.cos(c*Math.PI/180),y:length*Math.sin(c*Math.PI/180)}]];
      status=valid.length+' non-degenerate triangle'+(valid.length===1?'':'s')+'. '+(valid.length===2?'The two apex distances differ, so SSA does not force congruence.':'Change the radius to investigate another contact.');
    }else{
      const constructors={
        sss:()=>G.sss(a,b,c),aaa:()=>G.asa(a,b,c),sas:()=>G.sas(a,b,c),asa:()=>G.asa(a,b,c),aas:()=>G.aas(a,b,c),
        rhs:()=>G.rhs(a,b),iso:()=>G.sas(a,a,c),equilateral:()=>G.sss(a,a,a)
      };
      points=constructors[mode]();
      if(mode==='sss'||mode==='equilateral') {
        const left=mode==='equilateral'?a:b,right=mode==='equilateral'?a:c;
        guide=[{cent:{x:0,y:0},radius:left},{cent:{x:a,y:0},radius:right}];
      }
      if(points){
        comparison=G.transform(points,{rotation:mode==='sss'?0:140,reflect:true,scale:mode==='aaa'?scale:1});
        const metrics=G.measure(points);
        status=({
          sss:'The two arc intersections give reflections with the same three side lengths.',
          aaa:scale===1?'Same scale and same angles.':'Same angles and different size. AAA is insufficient.',
          sas:'The angle is included between the two given sides.',
          asa:'The known side joins the vertices of the two known angles.',
          aas:'The remaining angle at B is '+f(metrics.angles[1])+'°. Now AB is included between A and B.',
          rhs:'The right angle and hypotenuse determine the reflected solutions.',
          iso:'The two base angles are each '+f((180-c)/2)+'°.',
          equilateral:'All three sides are equal and all three angles measure 60°.'
        })[mode];
      }else status='These measurements give no non-degenerate triangle.';
    }
    return {mode,points,comparison,guide,status,proof,metrics:close(points)};
  }
  function drawing(canvas,model){
    const ctx=canvas.getContext('2d'), W=canvas.width,H=canvas.height;
    const {mode,points,comparison,guide,metrics}=model;
    ctx.fillStyle='#eef5ff';ctx.fillRect(0,0,W,H);
    ctx.font='bold 18px system-ui';
    const overlay=['overlay','transform','ssa','sss'].includes(mode);
    const usable=[points,comparison].filter(Boolean);
    const raw=usable.flat();
    const circles=guide.filter(entry=>entry.cent);
    for(const {cent,radius} of circles){
      raw.push({x:cent.x-radius,y:cent.y-radius},{x:cent.x+radius,y:cent.y+radius});
    }
    if(mode==='ssa')raw.push(...guide[1]);
    if(!raw.length)return null;
    const dims=axis=>[Math.min(...raw.map(q=>q[axis])),Math.max(...raw.map(q=>q[axis]))];
    const [lx,hx]=dims('x'),[ly,hy]=dims('y');
    const k=Math.min((overlay?W-140:W/2-85)/Math.max(1,hx-lx),(H-110)/Math.max(1,hy-ly));
    const centre=i=>overlay?W/2:W*(i===0?.25:.75);
    const x0=(lx+hx)/2,y0=(ly+hy)/2;
    const map=(p,i)=>[centre(i)+(p.x-x0)*k,H/2-(p.y-y0)*k];
    function line(a,b,color,width=3,dash=[]){
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.setLineDash([]);
    }
    for(const [i,{cent,radius}] of circles.entries()){
      ctx.lineWidth=2;ctx.strokeStyle=i?'#188574':'#7e54aa';ctx.beginPath();ctx.arc(...map(cent,0),radius*k,0,Math.PI*2);ctx.stroke();
    }
    if(mode==='ssa')line(map(guide[1][0],0),map(guide[1][1],0),'#5478a6',2,[7,4]);
    usable.forEach((triangle,i)=>{
      const ps=triangle.map(p=>map(p,i));
      ctx.beginPath();ctx.moveTo(...ps[0]);ps.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();
      ctx.fillStyle=i?'rgba(61,171,138,.26)':'rgba(56,110,205,.2)';ctx.fill();
      ps.forEach((p,j)=>line(p,ps[(j+1)%3],i?'#097967':'#254c99',4,i&&overlay?[7,4]:[]));
      for(let j=0;j<ps.length;j++){
        const [x,y]=ps[j];ctx.lineWidth=5;ctx.strokeStyle='#eef5ff';ctx.fillStyle=i?'#075a4c':'#193e74';
        const label=pairNames[i][j],dx=i&&overlay?4:-18,dy=j===2?-10:21;
        ctx.strokeText(label,x+dx,y+dy);ctx.fillText(label,x+dx,y+dy);
      }
      if(mode==='proof'){
        const [sides,angles]=guide;
        sides.forEach(j=>{
          const [x,y]=ps[(j+1)%3],[X,Y]=ps[(j+2)%3],n=Math.hypot(X-x,Y-y),dx=(Y-y)/n*8,dy=(X-x)/n*8;
          const mx=(x+X)/2,my=(y+Y)/2;
          line([mx-dx,my+dy],[mx+dx,my-dy],'#962965',3);
        });
        angles.forEach(j=>{const [x,y]=ps[j];ctx.fillStyle='#962965';ctx.beginPath();ctx.arc(x,y,6,0,2*Math.PI);ctx.fill();});
      }
    });
    ctx.fillStyle='#1d3554';
    ctx.fillText(!metrics?'Construction baseline and circle':overlay?'Reference and comparison':'Reference triangle / comparison triangle',22,30);
    return k;
  }
  function mount(container,requested,options={}){
    const host=document.createElement('div');
    container.replaceChildren(host);
    let mode=requested==='master'?'sss':requested, state, model, scale=1, history=[], cursor=0, pointer=null;
    host.innerHTML='<div class="twins-inputs"></div><div class="twins-actions"><button type="button" data-step="undo">Undo</button><button type="button" data-step="redo">Redo</button><button type="button" data-step="reset">Reset</button></div>'+
      '<canvas width="760" height="350" aria-label="Geometry model with the same measurements in the text below">Geometry visualization</canvas>'+
      '<p class="twins-result" role="status"></p><p class="twins-measurements"></p>';
    const canvas=host.querySelector('canvas'),inputs=host.querySelector('.twins-inputs');
    const available=['sss','sas','asa','aas','rhs','ssa','overlay','proof'];
    function mountFields(overrides={}){
      state=Object.fromEntries(settings[mode].map(f=>[f.key,f.value]));
      Object.assign(state,overrides);
      history=[{...state}];cursor=0;
      inputs.innerHTML=(requested==='master'?'<label>Construction method <select data-method>'+available.map(s=>'<option value="'+s+'">'+s.toUpperCase()+'</option>').join('')+'</select></label>':'')+
        settings[mode].map(f=>'<label>'+f.label+(f.values?'<select data-key="'+f.key+'">'+f.values.map(v=>'<option>'+v+'</option>').join('')+'</select>':
          '<input type="number" data-key="'+f.key+'" min="'+f.min+'" max="'+f.max+'" step="'+f.step+'" inputmode="decimal">')+'</label>').join('');
      if(['overlay','transform'].includes(mode)&&!options.game)inputs.insertAdjacentHTML('beforeend','<button type="button" data-align>Align labels</button>');
      if(requested==='master')inputs.querySelector('[data-method]').value=mode;
      canvas.classList.toggle('twins-drag',mode==='overlay'||mode==='transform');
      sync();
    }
    function render(){
      model=dataFor(mode,state);
      scale=drawing(canvas,model)||1;
      host.querySelector('.twins-result').textContent=model.status;
      const m=model.metrics;
      host.querySelector('.twins-measurements').textContent=m?'Reference sides AB, BC, CA: '+m.lengths.map(f).join(', ')+' units. Angles A, B, C: '+m.angles.map(f).join('°, ')+'°.':'';
      host.querySelector('[data-step=undo]').disabled=cursor===0;
      host.querySelector('[data-step=redo]').disabled=cursor>=history.length-1;
      options.onChange?.(model,state);
    }
    function sync(){
      for(const el of inputs.querySelectorAll('[data-key]'))el.value=state[el.dataset.key];
      render();
    }
    function commit(){
      if(JSON.stringify(state)!==JSON.stringify(history[cursor])){
        history=history.slice(0,cursor+1);
        history.push({...state});cursor++;
      }
      sync();
    }
    inputs.addEventListener('change',event=>{
      const el=event.target,k=el.dataset.key;
      if(el.matches('[data-method]')){mode=el.value;mountFields();return;}
      if(!k)return;
      if(el.type==='number'){
        if(!el.validity.valid||!Number.isFinite(el.valueAsNumber)){sync();return;}
        state[k]=el.valueAsNumber;
      }else state[k]=el.value;
      commit();
    });
    host.addEventListener('click',event=>{
      const btn=event.target.closest('button');
      if(!btn)return;
      if(btn.matches('[data-align]')){Object.assign(state,{dx:0,dy:0,turn:0,flip:'Original'});commit();}
      if(btn.dataset.step==='reset'){mountFields(mode===requested?options.initial:{});return;}
      if(btn.dataset.step==='undo'&&cursor>0){state={...history[--cursor]};sync();}
      if(btn.dataset.step==='redo'&&cursor<history.length-1){state={...history[++cursor]};sync();}
    });
    canvas.addEventListener('pointerdown',e=>{
      if(!canvas.classList.contains('twins-drag'))return;
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY,dx:state.dx,dy:state.dy,scale:scale*canvas.getBoundingClientRect().width/canvas.width};
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove',e=>{
      if(!pointer||pointer.id!==e.pointerId)return;
      state.dx=Math.max(-10,Math.min(10,Math.round(2*(pointer.dx+(e.clientX-pointer.x)/pointer.scale))/2));
      state.dy=Math.max(-8,Math.min(8,Math.round(2*(pointer.dy-(e.clientY-pointer.y)/pointer.scale))/2));
      sync();
    });
    const finish=e=>{if(pointer?.id===e.pointerId){pointer=null;commit();}};
    canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);
    mountFields(options.initial);
    return {canvas,get state(){return {...state};},get model(){return model;},destroy(){host.remove();}};
  }
  const notebookKey='vyasa:class7:twins:observations';
  for(const host of document.querySelectorAll('[data-twins-lab]')){
    const i=Number(host.dataset.twinsLab), config=labs[i], parent=host.closest('details');
    let session;
    function activate(){
      if(!parent.open||session)return;
      session=mount(host,config[2]);
      parent.querySelector('[data-download]').addEventListener('click',()=>{
        const a=document.createElement('a');a.download='vyasa-geometric-twins-'+(i+1)+'.png';a.href=session.canvas.toDataURL('image/png');a.click();
      });
      const save=parent.querySelector('[data-save]');
      if(save){
        const output=parent.querySelector('[data-notebook]');
        let notes=[];
        try{const data=JSON.parse(localStorage.getItem(notebookKey));if(Array.isArray(data))notes=data;}catch(_){}
        function show(){output.replaceChildren(...notes.map(note=>{const li=document.createElement('li');li.textContent=note;return li;}));}
        show();
        save.addEventListener('click',()=>{
          notes=[...notes.slice(-14),session.model.status+' '+host.querySelector('.twins-measurements').textContent];
          try{localStorage.setItem(notebookKey,JSON.stringify(notes));}catch(_){}
          show();
        });
        parent.querySelector('[data-export]').addEventListener('click',()=>{
          const a=document.createElement('a'),url=URL.createObjectURL(new Blob([notes.join('\n')],{type:'text/plain'}));
          a.href=url;a.download='vyasa-twins-observations.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
        });
      }
    }
    function follow(){if(location.hash==='#'+parent.id)parent.open=true;activate();}
    parent.addEventListener('toggle',activate);window.addEventListener('hashchange',follow);follow();
  }
  window.VyasaTwinsWorkshop={labs,mount,dataFor};
})();
