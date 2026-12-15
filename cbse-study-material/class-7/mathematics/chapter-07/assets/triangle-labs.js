(function () {
  'use strict';
  const G = window.VyasaTriangleGeometry;
  const labs = [
    ['Three Intersecting Lines Discovery Studio', 'Rotate a line through a third point and compare three distinct intersections, parallel lines and concurrency.', 'lines'],
    ['Virtual Mathematical Instrument Box', 'Place a ruler, compass, protractor or set square. Draw marks, erase and undo. Use the keyboard controls or drag the instrument.', 'tools'],
    ['Equilateral Triangle Construction Studio', 'Set a side length, match the compass openings and reflect the apex across the base.', 'equilateral'],
    ['Circle Intersection Research Laboratory', 'Change radii and centre spacing. Try separate, nested, tangent, crossing and coincident circles.', 'circles'],
    ['Three-Side Triangle Construction Workshop', 'Choose the baseline and compass openings, then step through the construction.', 'sss'],
    ['Triangle Inequality Experiment Centre', 'Increase a candidate base until the two shorter rods touch or stop reaching.', 'inequality'],
    ['Missing Side Investigation Laboratory', 'Compare your proposed length with the two strict bounds.', 'missing'],
    ['Side-Angle Construction Studio', 'Set the included angle at the shared endpoint and mark the required second side.', 'sas'],
    ['Angle–Angle–Side Construction Laboratory', 'Use the included base between two angles. Increase their sum to the parallel case.', 'asa'],
    ['Triangle Angle Discovery Studio', 'Copy the two base angles to a parallel line and measure the exterior angle.', 'angle'],
    ['Perpendicular and Altitude Construction Studio', 'Pick the base, slide the set square and locate the perpendicular foot.', 'altitude'],
    ['Acute, Right and Obtuse Altitude Explorer', 'Try three presets or drag C. Count feet on side extensions.', 'feet'],
    ['Triangle Classification Research Centre', 'Change the three lengths and compare the side and angle classifications.', 'classification'],
    ['Architecture and Bridge Geometry Studio', 'Choose a truss template and compare geometry, height and total rod length. Measurements are for a classroom model.', 'bridge'],
    ['Master Triangle Construction Research Centre', 'Choose a method, construct a frame and validate its measurements. Export or print your construction record.', 'master']
  ];
  const stepNames = ['Lay out the base', 'Place the instruments', 'Mark the third vertex', 'Measure and verify'];
  const tools = ['Ruler', 'Compass', 'Protractor', 'Set square', 'Pencil', 'Eraser'];
  const num = value => Number(value.toFixed(2));
  const p = (x, y) => ({ x, y });
  const origin = p(0, 0);
  const copy = state => ({ ...state, marks: state.marks.slice() });
  const turn = (angle, distance) => p(Math.cos(angle * Math.PI / 180) * distance, Math.sin(angle * Math.PI / 180) * distance);
  const modes = {
    lines: [['Baseline', 0, 14, 1, 8], ['Direction through B (°)', 10, 170, 1, 125], ['Shift third line', -4, 12, .25, 3]],
    tools: [['Horizontal position', -8, 15, .1, 2], ['Vertical position', -7, 10, .1, 1], ['Instrument rotation (°)', 0, 359, 1, 0]],
    equilateral: [['AB (units)', .5, 15, .1, 6], ['Compass at A (units)', .5, 15, .1, 6], ['Compass at B (units)', .5, 15, .1, 6]],
    circles: [['Centre distance (units)', 0, 18, .1, 6], ['Radius A (units)', .5, 14, .1, 5], ['Radius B (units)', .5, 14, .1, 5]],
    sss: [['AB (units)', .5, 20, .1, 6], ['AC (units)', .5, 20, .1, 4], ['BC (units)', .5, 20, .1, 5]],
    inequality: [['Candidate baseline (units)', .5, 20, .1, 7], ['First rod (units)', .5, 20, .1, 3], ['Second rod (units)', .5, 20, .1, 4]],
    missing: [['Proposed third side (units)', .5, 28, .1, 9], ['First known side (units)', .5, 15, .1, 5], ['Second known side (units)', .5, 15, .1, 8]],
    sas: [['AB (units)', .5, 20, .1, 6], ['AC (units)', .5, 20, .1, 4], ['Angle at A (°)', 0, 180, 1, 60]],
    asa: [['AB (units)', .5, 20, .1, 7], ['Angle at A (°)', 1, 179, 1, 50], ['Angle at B (°)', 1, 179, 1, 60]],
    angle: [['AB (units)', .5, 20, .1, 7], ['Angle at A (°)', 1, 179, 1, 52], ['Angle at B (°)', 1, 179, 1, 64]],
    altitude: [['AB (units)', .5, 15, .1, 6], ['Horizontal location of C', -8, 22, .1, 3], ['Height of C', .2, 12, .1, 4]],
    feet: [['AB (units)', .5, 15, .1, 6], ['Horizontal location of C', -8, 22, .1, 3], ['Height of C', .2, 12, .1, 4]],
    classification: [['AB (units)', .5, 20, .1, 5], ['AC (units)', .5, 20, .1, 3], ['BC (units)', .5, 20, .1, 4]],
    bridge: [['Span AB (units)', 1, 24, .1, 10], ['Left brace AC (units)', 1, 24, .1, 8], ['Right brace BC (units)', 1, 24, .1, 8]]
  };
  function stateFor(mode) {
    const [a, b, c] = modes[mode].map(field => field[4]);
    return { a, b, c, reflected: false, base: 2, instrument: 'Ruler', radius: 3, marks: [], step: 3 };
  }
  function shape(mode, state) {
    const { a, b, c, reflected } = state;
    const sign = reflected ? -1 : 1;
    let points = null, contact = null, rays = [], reference = '', result = '';
    const base = [origin, p(a, 0)];
    if (mode === 'tools') return { mode, base: [origin, p(6, 0)], points: null, contact, rays, state,
      reference: 'One grid unit is a model unit. Rotate the instrument and choose Add mark.',
      result: state.marks.length + (state.marks.length===1?' construction mark':' construction marks') };
    if (mode === 'lines') {
      const a1 = G.segment(p(-1, 0), p(1, 0));
      const b1 = G.segment(p(a, 0), p(a + turn(b,1).x, turn(b,1).y));
      const c1 = G.segment(p(c, 0), p(c+1, 1));
      rays = [a1,b1,c1].map(seg => [p(seg.a.x-seg.direction.x*10,seg.a.y-seg.direction.y*10),
                                    p(seg.a.x+seg.direction.x*10,seg.a.y+seg.direction.y*10)]);
      const crossings = [G.lines(a1,b1),G.lines(b1,c1),G.lines(c1,a1)];
      if (crossings.every(x => x.point)) points = crossings.map(x => x.point);
      result = G.measure(points) ? 'Three distinct crossings enclose a triangle.' : 'The lines do not enclose a triangle.';
      reference = 'A triangle needs three distinct, non-collinear crossings.';
    } else if (['equilateral','circles','sss','inequality','missing','classification','bridge'].includes(mode)) {
      contact = G.circles(origin, b, base[1], c);
      points = G.sss(a,b,c,reflected);
      result = contact.kind + (points ? ' · a triangle closes.' : ' · no non-degenerate triangle.');
      if (mode === 'circles') reference = 'A distance strictly between the radius difference and sum gives two crossings.';
      if (mode === 'equilateral') reference = Math.abs(a-b)<1e-8 && Math.abs(a-c)<1e-8 ? 'The base and both compass openings match.' : 'Set both compass openings equal to AB for an equilateral triangle.';
      if (mode === 'inequality' || mode === 'missing') {
        const bounds = G.thirdSide(b,c);
        reference = 'Allowable third side: ' + num(bounds.lower) + ' < AB < ' + num(bounds.upper) + ' units.';
      }
      if (mode === 'bridge' && points) reference = 'Model rod total: ' + num(a+b+c) + ' units. Altitude gives the truss’s perpendicular clearance.';
    } else if (mode === 'sas') {
      points = G.sas(a,b,c,reflected);
      rays = [[origin,turn(sign*c,b+1)]];
      result = points ? 'The included angle locates the arm AC.' : 'The chosen included angle makes a flat configuration.';
      reference = 'The angle must be greater than 0° and less than 180°.';
    } else if (mode === 'asa' || mode === 'angle') {
      points = G.asa(a,b,c,reflected);
      rays = [[origin,turn(sign*b,a*1.75)],[base[1],{ x:a+turn(sign*(180-c),a*1.75).x, y:turn(sign*(180-c),a*1.75).y }]];
      const third = G.thirdAngle(b,c);
      result = third !== null ? 'Third angle: '+num(third)+'°.' : b+c === 180 ? 'The rays are parallel.' : 'The rays diverge.';
      reference = mode==='angle' ? 'Exterior angle at B equals the sum of the remote interior angles.' : 'Both angles must be positive and their sum must be below 180°.';
    } else {
      points = [origin,base[1],p(b,sign*c)];
      result = 'Each altitude is perpendicular to its corresponding baseline.';
      reference = 'An altitude may meet the inside, an endpoint or an extension of the side.';
    }
    return { mode, base, points, contact, rays, state, result, reference, measurement: G.measure(points) };
  }
  function render(canvas, model) {
    const ctx = canvas.getContext('2d');
    const { mode, base, points, contact, rays, state, measurement } = model;
    const W = canvas.width, H = canvas.height;
    const fit = [...base];
    if (points) fit.push(...points.filter(q => Math.abs(q.x)+Math.abs(q.y)<750));
    for (const ray of rays) fit.push(...ray);
    if (contact && ['equilateral','circles','sss','inequality','missing'].includes(mode)) {
      fit.push(p(-state.b,-state.b),p(state.b,state.b),p(state.a-state.c,-state.c),p(state.a+state.c,state.c));
    }
    const altitudes = mode === 'feet' ? [0,1,2] : ['altitude','bridge'].includes(mode) ? [state.base] : [];
    for (const index of altitudes) if (measurement) fit.push(measurement.altitudes[index].foot);
    if (mode === 'tools') fit.push(p(-10,-8),p(17,12));
    const bounds = axis => [Math.min(...fit.map(v=>v[axis])),Math.max(...fit.map(v=>v[axis]))];
    const [x1,x2]=bounds('x'), [y1,y2]=bounds('y');
    const scale = Math.min((W-96)/Math.max(x2-x1,2),(H-88)/Math.max(y2-y1,2));
    const normalize = q => [W/2+(q.x-(x1+x2)/2)*scale,H/2-(q.y-(y1+y2)/2)*scale];
    const locate = (x,y) => p((x-W/2)/scale+(x1+x2)/2,(H/2-y)/scale+(y1+y2)/2);
    ctx.fillStyle='#edf5ff';ctx.fillRect(0,0,W,H);
    ctx.lineCap='round';ctx.lineJoin='round';
    function path(qs,color,width=3,dash=[]) {
      ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(...normalize(qs[0]));
      qs.slice(1).forEach(q=>ctx.lineTo(...normalize(q)));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([]);
    }
    function circle(q,r,color,end=2*Math.PI) {
      if (r<=0)return;
      ctx.beginPath();ctx.arc(...normalize(q),r*scale,0,end);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
    }
    function label(q,word,dx=0,dy=-12) {
      const [x,y]=normalize(q);
      ctx.font='bold 18px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#edf5ff';ctx.strokeText(word,x+dx,y+dy);
      ctx.fillStyle='#12294c';ctx.fillText(word,x+dx,y+dy);
    }
    function instrument(name,a,b,c,radius,mark=false) {
      const q=p(a,b);
      const end=(along,across=0)=>{
        const axis=turn(c,along), normal=turn(c+90,across);
        return p(a+axis.x+normal.x,b+axis.y+normal.y);
      };
      if(name==='Ruler'){
        path([q,end(6)],'#c18624',mark?4:12);
        for(let i=0;i<=6;i+=.5) path([end(i),end(i,i%1?.19:.32)],'#542f13',2);
      }else if(name==='Compass'){
        circle(q,radius,'#7950a7');
        path([q,end(radius/2,radius*.85),end(radius)],'#6c5061',5);
        label(q,'Centre');label(end(radius),'Radius',4,17);
      }else if(name==='Protractor'){
        const arc=Array.from({length:37},(_,i)=>{
          const v=turn(c+i*5,3);return p(a+v.x,b+v.y);
        });
        path(arc,'#196b76',4);
        path([end(-3),end(3)],'#196b76');
        for(let i=0;i<=180;i+=30){
          const first=turn(c+i,2.6),last=turn(c+i,3);
          path([p(a+first.x,b+first.y),p(a+last.x,b+last.y)],'#196b76',2);
          label(p(a+last.x,b+last.y),i+'°',2,-2);
        }
      }else if(name==='Set square'){
        path([q,end(3),end(0,3),q],'#a33360',4);
        path([end(.4),end(.4,.4),end(0,.4)],'#a33360',2);
      }else if(name==='Pencil'){
        path([q,end(3)],'#d08724',7);path([q,end(-.45)],'#27344b',4);
      }
    }
    if(mode==='tools'){
      for(let x=-10;x<=17;x++)path([p(x,-8),p(x,12)],'#dae6f4',1);
      for(let y=-8;y<=12;y++)path([p(-10,y),p(17,y)],'#dae6f4',1);
      state.marks.forEach(m=>instrument(m.instrument,m.a,m.b,m.c,m.radius,true));
      instrument(state.instrument,state.a,state.b,state.c,state.radius);
      return { locate };
    }
    if(state.step>0){
      for(const ray of rays) path(ray,'#5c75a8',2,[7,5]);
      if(contact && ['equilateral','circles','sss','inequality','missing'].includes(mode)){
        circle(base[0],state.b,'#7554a6');circle(base[1],state.c,'#18847e');
        if(state.step>1)for(const q of contact.points){
          ctx.fillStyle='#6d278f';ctx.beginPath();ctx.arc(...normalize(q),4,0,Math.PI*2);ctx.fill();
        }
      }
    }
    path(base,'#173f73',4);
    if(points && state.step>1){
      const [a,b,c]=points;
      ctx.beginPath();ctx.moveTo(...normalize(a));ctx.lineTo(...normalize(b));ctx.lineTo(...normalize(c));ctx.closePath();
      ctx.fillStyle='rgba(82,146,217,.18)';ctx.fill();path([a,b,c,a],'#173f73',4);
      label(c,'C',5,-16);
      if(state.step>2 && mode==='angle'){
        const extension=Math.max(1,state.a*.35);
        path([p(-extension,c.y),p(state.a+extension,c.y)],'#762e92',3,[6,5]);
        path([b,p(b.x+extension,b.y)],'#995117',3);
      }
      if(state.step>2)for(const index of altitudes){
        const h=measurement?.altitudes[index];
        if(!h)continue;
        const v=points[index], start=points[(index+1)%3], end=points[(index+2)%3];
        if (h.kind==='extension')path([h.foot,h.t<0?start:end],'#855ca5',3,[6,4]);
        path([v,h.foot],'#ac2854',4);
        const ux=(end.x-start.x)/G.distance(start,end), uy=(end.y-start.y)/G.distance(start,end);
        const vx=(v.x-h.foot.x)/h.length,vy=(v.y-h.foot.y)/h.length;
        const mark=Math.min(12/scale,h.length/2);
        path([p(h.foot.x+ux*mark,h.foot.y+uy*mark),p(h.foot.x+(ux+vx)*mark,h.foot.y+(uy+vy)*mark),p(h.foot.x+vx*mark,h.foot.y+vy*mark)],'#ac2854',2);
        label(h.foot,mode==='feet'?'H'+'ABC'[index]:'H',4,18);
      }
    }
    label(base[0],'A',-13,20);label(base[1],'B',5,20);
    return { locate };
  }

  function mount(host, initialMode, options={}) {
    let mode = initialMode==='master' ? 'sss' : initialMode;
    let state = { ...stateFor(mode), ...options.initial };
    let history = [copy(state)], cursor = 0, diagram, timer, dragging=false;
    const master = initialMode==='master';
    const buttons = options.game ? '' : '<button data-action="play">Play steps</button><button data-action="pause">Pause</button><button data-action="back">Previous step</button><button data-action="next">Next step</button>';
    host.innerHTML = '<div class="triangle-inputs"></div><div class="triangle-controls triangle-history"><button data-action="undo">Undo</button><button data-action="redo">Redo</button><button data-action="reset">Reset</button>'+buttons+'</div>'+
      '<canvas width="740" height="430" aria-label="Geometric construction. Measurements are listed below.">Geometry view. See the measurement summary below.</canvas>'+
      '<p class="triangle-step" aria-live="polite"></p><p class="triangle-result" role="status"></p><div class="triangle-measures"></div>';
    const inputs=host.querySelector('.triangle-inputs'), canvas=host.querySelector('canvas');
    function refresh() {
      diagram=shape(mode,state);
      const view=render(canvas,diagram);
      canvas._triangleLocate=view.locate;
      const m=diagram.measurement, result=host.querySelector('.triangle-result');
      result.textContent=diagram.result+' '+diagram.reference;
      const step=host.querySelector('.triangle-step');
      step.textContent=options.game?'':stepNames[state.step];
      const summary=host.querySelector('.triangle-measures');
      summary.replaceChildren();
      if(m){
        const view=document.createElement('p');
        const foot=m.altitudes[state.base];
        const sides=m.lengths.map(num), angles=m.angles.map(num);
        view.textContent='Sides AB, BC, CA: '+sides.join(', ')+' units. Angles A, B, C: '+angles.join('°, ')+'°. '+m.sides+' · '+m.anglesType+'.'+
          (['altitude','bridge','master'].includes(initialMode)?' Height from '+'ABC'[state.base]+': '+num(foot.length)+' units ('+foot.kind+').':'');
        summary.append(view);
        if(mode==='feet'){
          const all=document.createElement('p');
          all.textContent=m.altitudes.map((x,i)=>'From '+'ABC'[i]+': '+x.kind+' ('+num(x.length)+' units)').join(' · ');
          summary.append(all);
        }
      }
      host.querySelector('[data-action=undo]').disabled=cursor===0;
      host.querySelector('[data-action=redo]').disabled=cursor===history.length-1;
      options.onChange?.(diagram);
    }
    function updateInputs() {
      const preset=mode==='feet'?'<button data-preset="acute">Acute</button><button data-preset="right">Right</button><button data-preset="obtuse">Obtuse</button>':mode==='bridge'?
        '<button data-preset="arch">Symmetric truss</button><button data-preset="ramp">Right truss</button><button data-preset="sloped">Unequal truss</button>':'';
      const reflects = !['lines','tools','circles','inequality','missing'].includes(mode);
      inputs.innerHTML=(master?'<label>Construction method <select data-method><option value="sss">Three sides</option><option value="sas">Sides and included angle</option><option value="asa">Included base and angles</option><option value="altitude">Altitude</option><option value="tools">Free instrument box</option></select></label>':'')+
        modes[mode].map(([label,min,max,step],i)=>{
          const key='abc'[i];
          return '<label>'+label+'<input type="range" data-range="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+state[key]+'"><input aria-label="'+label+' exact setting" type="number" inputmode="decimal" data-field="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+state[key]+'"></label>';
        }).join('')+(reflects?'<label class="triangle-checkbox"><input data-reflect type="checkbox"> Reflect C across AB</label>':'')+
        (['altitude','bridge'].includes(mode)?'<label>Vertex for altitude <select data-base><option value="2">C to AB</option><option value="0">A to BC</option><option value="1">B to CA</option></select></label>':'')+
        (mode==='tools'?'<label>Tool <select data-instrument>'+tools.map(n=>'<option>'+n+'</option>').join('')+'</select></label><label>Compass opening <input type="number" data-radius min=".1" max="8" step=".1"></label><button data-action="mark">Add mark or erase</button>':'')+preset;
      sync();
    }
    function sync() {
      for(const key of 'abc')for(const input of inputs.querySelectorAll('[data-range='+key+'],[data-field='+key+']'))input.value=state[key];
      for(const [sel,key] of [['[data-base]','base'],['[data-instrument]','instrument'],['[data-radius]','radius']]){
        const el=inputs.querySelector(sel);if(el)el.value=state[key];
      }
      const reflect=inputs.querySelector('[data-reflect]');if(reflect)reflect.checked=state.reflected;
      const method=inputs.querySelector('[data-method]');if(method)method.value=mode;
    }
    function commit() {
      if(JSON.stringify(state)!==JSON.stringify(history[cursor])){
        history=history.slice(0,cursor+1);
        history.push(copy(state));
        if(history.length>50)history.shift();
        cursor=history.length-1;
      }
      refresh();
    }
    function applyField(input,key) {
      const value=input.valueAsNumber;
      if(!Number.isFinite(value))return;
      state[key]=Math.min(+input.max,Math.max(+input.min,value));
      inputs.querySelector(input.dataset.range?'[data-field='+key+']':'[data-range='+key+']').value=state[key];
      refresh();
    }
    inputs.addEventListener('input',event=>{
      const target=event.target,key=target.dataset.range||target.dataset.field;
      if(key && target.validity.valid)applyField(target,key);
    });
    inputs.addEventListener('change',event=>{
      const el=event.target;
      const key=el.dataset.range||el.dataset.field;
      if(key)applyField(el,key);
      if(el.matches('[data-method]')){
        mode=el.value;state=stateFor(mode);history=[copy(state)];cursor=0;updateInputs();refresh();return;
      }
      if(el.matches('[data-base]'))state.base=+el.value;
      if(el.matches('[data-reflect]'))state.reflected=el.checked;
      if(el.matches('[data-instrument]'))state.instrument=el.value;
      if(el.matches('[data-radius]') && el.validity.valid && el.valueAsNumber>0)state.radius=el.valueAsNumber;
      sync();commit();
    });
    const presets={acute:[6,3,4],right:[6,0,4],obtuse:[6,-2,4],arch:[10,8,8],ramp:[8,6,10],sloped:[11,7,9]};
    host.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button || !host.contains(button))return;
      if(button.dataset.preset){
        [state.a,state.b,state.c]=presets[button.dataset.preset];
        state.step=3;sync();commit();return;
      }
      const action=button.dataset.action;
      if(!action)return;
      clearInterval(timer);
      if(action==='reset'){state={...stateFor(mode),...options.initial};updateInputs();commit();}
      if(action==='undo' || action==='redo'){cursor+=action==='undo'?-1:1;state=copy(history[cursor]);sync();}
      if(action==='back' || action==='next')state.step=Math.min(3,Math.max(0,state.step+(action==='next'?1:-1)));
      if(action==='play'){
        state.step=0;
        if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>{
          state.step++;refresh();if(state.step===3)clearInterval(timer);
        },900);
      }
      if(action==='mark'){
        if(state.instrument==='Eraser')state.marks=state.marks.slice(0,-1);
        else state.marks=[...state.marks.slice(-39),{a:state.a,b:state.b,c:state.c,radius:state.radius,instrument:state.instrument}];
        commit();
      }
      refresh();
    });
    function drag(event) {
      const bounds=canvas.getBoundingClientRect();
      const q=canvas._triangleLocate((event.clientX-bounds.x)*canvas.width/bounds.width,(event.clientY-bounds.y)*canvas.height/bounds.height);
      const round=value=>Math.round(value*10)/10;
      if(mode==='tools'){
        state.a=Math.min(15,Math.max(-8,round(q.x)));state.b=Math.min(10,Math.max(-7,round(q.y)));
      }else{
        state.b=Math.min(22,Math.max(-8,round(q.x)));state.c=Math.min(12,Math.max(.2,round(Math.abs(q.y))));state.reflected=q.y<0;
      }
      sync();refresh();
    }
    canvas.addEventListener('pointerdown',event=>{
      if(!['tools','altitude','feet'].includes(mode))return;
      dragging=true;canvas.setPointerCapture(event.pointerId);drag(event);
    });
    canvas.addEventListener('pointermove',event=>{if(dragging)drag(event);});
    function finishDrag(){if(dragging){dragging=false;commit();}}
    canvas.addEventListener('pointerup',finishDrag);canvas.addEventListener('pointercancel',finishDrag);
    canvas.classList.toggle('triangle-draggable',master||['tools','altitude','feet'].includes(mode));
    updateInputs();refresh();
    return {
      get state(){return copy(state);},get model(){return diagram;},canvas,
      pause(){clearInterval(timer);},destroy(){clearInterval(timer);host.replaceChildren();}
    };
  }
  for(const host of document.querySelectorAll('[data-triangle-lab]')){
    const index=Number(host.dataset.triangleLab), lab=labs[index];
    if(!lab)continue;
    const workspace=mount(host,lab[2]);
    const parent=host.closest('details');
    parent.querySelector('[data-download]').addEventListener('click',()=>{
      const link=document.createElement('a');link.href=workspace.canvas.toDataURL('image/png');link.download='vyasa-triangle-lab-'+(index+1)+'.png';link.click();
    });
    parent.querySelector('[data-print-lab]').addEventListener('click',()=>{
      parent.setAttribute('data-printing','');
      document.body.setAttribute('data-triangle-print',String(index+1));
      window.print();
      document.body.removeAttribute('data-triangle-print');
      parent.removeAttribute('data-printing');
    });
    parent.addEventListener('toggle',()=>{if(!parent.open)workspace.pause();});
    const href=parent.id;
    function openAnchor(){if(location.hash===('#'+href))parent.open=true;}
    window.addEventListener('hashchange',openAnchor);
    openAnchor();
  }
  window.VyasaTriangleWorkshop={mount,shape,render,labs,modes};
})();
