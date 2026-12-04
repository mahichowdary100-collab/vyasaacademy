(() => {
  'use strict';
  const math = window.VyasaQuadrilateralGeometry;
  const key = 'vyasa:class8:quadrilaterals:labs';
  const names = ['A', 'B', 'C', 'D'];
  const scale = 19;
  let done;
  try { done = new Set(JSON.parse(localStorage.getItem(key) || '[]')); }
  catch { done = new Set(); }

  function trianglePair(lengths, choice, mirror) {
    const base = lengths[choice], leg1 = lengths[(choice + 1) % 3], leg2 = lengths[(choice + 2) % 3];
    const x = (base * base + leg1 * leg1 - leg2 * leg2) / (2 * base);
    const y = Math.sqrt(leg1 * leg1 - x * x);
    const left = -base / 2;
    return [[left,0],[left+(mirror ? x : base-x),-y],[left+base,0],[left+x,y]];
  }

  function preset(name) {
    switch (name) {
      case 'general': return [[-5,-3],[5,-3],[6,3],[-4,4]];
      case 'grid': return [[-2,-3],[2,-1],[0,3],[-4,1]];
      case 'counter': return [[-6,-3],[6,-3],[3,3],[-3,3]];
      case 'join': return trianglePair([6,6,6],0,true);
      default: return math.construct(name).map(([x,y]) => [x-3,y-1.5]);
    }
  }

  const has = (m, label) => m.labels.includes(label);
  const bisects = d => d.bisectAC && d.bisectBD;
  const challenge = {
    build: m => !m.convex,
    carpenter: m => m.diagonals.equal && bisects(m.diagonals),
    rectangle: m => has(m,'Rectangle') && !has(m,'Square'),
    square: m => has(m,'Square') && m.sides[0] >= 5,
    angles: m => m.angles.some(a => a > 180),
    parallelogram: m => has(m,'Parallelogram') && !has(m,'Rectangle'),
    rhombus: m => has(m,'Rhombus') && !has(m,'Square') && m.diagonals.perpendicular,
    kite: m => has(m,'Kite') && m.diagonals.bisectAC !== m.diagonals.bisectBD,
    trapezium: m => m.parallelPairs.filter(Boolean).length === 1,
    diagonals: m => m.diagonals.perpendicular && !bisects(m.diagonals),
    geoboard: (m,s) => has(m,'Square') && s.points.every(p => p.every(Number.isInteger)) &&
      s.points[0][0] !== s.points[1][0] && s.points[0][1] !== s.points[1][1],
    triangles: m => has(m,'Rhombus'),
    construction: (m,s) => has(m,'Square') && s.step === 3,
    proof: (_,s) => s.proof.join(',') === '0,1,2,3',
    detective: m => has(m,'Trapezium') && !has(m,'Rectangle') && m.diagonals.equal
  };

  const fmt = n => Number(n.toFixed(2)).toString();
  function measureTable(result, target) {
    if (!result.valid) {
      target.textContent = result.reason;
      return;
    }
    const d = result.diagonals;
    const answer = bool => bool ? 'Yes' : 'No';
    const fields = [
      ['Classification',result.labels.join(' · ')],
      ['Side lengths AB, BC, CD, DA',result.sides.map(fmt).join(', ')],
      ['Angles A, B, C, D',result.angles.map(a => fmt(a)+'°').join(', ')],
      ['Angle sum',fmt(result.angles.reduce((a,b) => a+b,0))+'°'],
      ['Opposite parallel pairs',result.parallelPairs.map(answer).join(' / ')],
      ['Diagonal lengths AC and BD',d.lengths.map(fmt).join(', ')],
      ['Equal diagonals',answer(d.equal)],['Perpendicular diagonals',answer(d.perpendicular)],
      ['AC bisected / BD bisected',answer(d.bisectAC)+' / '+answer(d.bisectBD)]
    ];
    if (result.convex && d.intersection) {
      const O = d.intersection;
      fields.push(['Intersection O',O.map(fmt).join(', ')]);
    }
    const table = document.createElement('table');
    const body = table.createTBody();
    for (const [name,value] of fields) {
      const row = body.insertRow();
      const label = document.createElement('th');
      label.scope = 'row';
      label.textContent = name;
      row.append(label);
      row.insertCell().textContent = value;
    }
    target.replaceChildren(table);
  }

  function draw(canvas, state, name, show) {
    const context = canvas.getContext('2d');
    if (!context) return;
    const w = canvas.width, h = canvas.height;
    const xy = p => [w/2 + p[0]*scale,h/2 - p[1]*scale];
    const pts = state.points.map(xy);
    context.fillStyle = '#f4f8ff';
    context.fillRect(0,0,w,h);
    context.fillStyle = '#a3afc2';
    for (let x=-15; x<=15; x++) {
      for (let y=-10; y<=10; y++) {
        const p = xy([x,y]);
        context.beginPath();
        context.arc(...p,name === 'geoboard' ? 2.3 : 1.1,0,2*Math.PI);
        context.fill();
      }
    }
    const line = (a,b,color,width) => {
      context.beginPath();
      context.moveTo(...a); context.lineTo(...b);
      context.strokeStyle=color; context.lineWidth=width; context.stroke();
    };
    const teach = name === 'construction';
    if (!teach || state.step === 3) {
      context.beginPath();
      context.moveTo(...pts[0]);
      for (const p of pts.slice(1)) context.lineTo(...p);
      context.closePath();
      context.fillStyle = '#dbeafe';
      context.fill();
      context.strokeStyle = '#184478';
      context.lineWidth = 3;
      context.stroke();
    }
    context.setLineDash([5,5]);
    if (show || teach) {
      line(pts[0],pts[2],'#7c3aed',2);
      if ((!teach && name !== 'triangles') || (teach && state.step >= 2))
        line(pts[1],pts[3],'#7c3aed',2);
    }
    context.setLineDash([]);
    if (teach && state.step === 1) {
      const center=xy(math.midpoint(state.points[0],state.points[2]));
      context.fillStyle='#7c3aed';
      context.beginPath(); context.arc(...center,4,0,2*Math.PI); context.fill();
    }
    pts.forEach(([x,y],i) => {
      if (teach && state.step < 2 && i%2) return;
      context.fillStyle='#0b8274';
      context.beginPath(); context.arc(x,y,7,0,2*Math.PI); context.fill();
      context.fillStyle='#142649';
      context.font='600 16px system-ui';
      context.fillText(names[i],x+10,y-9);
    });
  }

  document.querySelectorAll('[data-quad-lab]').forEach(lab => {
    const name=lab.id, canvas=lab.querySelector('canvas'), form=lab.querySelector('form');
    const select=lab.querySelector('[data-preset]'), mode=lab.querySelector('[data-mode]');
    const diagonals=lab.querySelector('[data-diagonals]'), feedback=lab.querySelector('[data-feedback]');
    const state={points:preset(lab.dataset.default),step:0,proof:[],vertex:null};
    const steps=['Draw the first diagonal between A and C.','Mark its midpoint and prepare the perpendicular construction.',
      'Mark B and D opposite each other on the second diagonal.','Join the four endpoints in boundary order and verify the shape.'];
    function display(updateFields=true) {
      if (updateFields) state.points.forEach(([x,y],i) => {
        form.elements['x'+i].value=fmt(x);
        form.elements['y'+i].value=fmt(y);
      });
      const status=lab.querySelector('[data-progress]');
      status.textContent=done.has(name)?'Challenge completed':'';
      const step=lab.querySelector('[data-step-text]');
      if (step) step.textContent=(state.step+1)+' / 4 · '+steps[state.step];
      if (!lab.open) return;
      const m=math.inspect(state.points);
      draw(canvas,state,name,diagonals.checked);
      measureTable(m,lab.querySelector('[data-measures]'));
      canvas.setAttribute('aria-label',m.valid?'Quadrilateral '+m.labels.join(', '):m.reason);
    }
    const clear = () => { feedback.textContent=''; };
    lab.addEventListener('toggle',() => { if(lab.open) display(); });
    select.addEventListener('change',() => {state.points=preset(select.value);clear();display();});
    diagonals.addEventListener('change',() => display(false));
    mode.addEventListener('change',() => {
      lab.querySelector('[data-guided]').hidden=mode.value!=='guided';
      lab.querySelector('[data-challenge]').hidden=mode.value!=='challenge';
      clear();
    });
    form.addEventListener('submit',event => {
      event.preventDefault();
      state.points=names.map((_,i) => [form.elements['x'+i].valueAsNumber,form.elements['y'+i].valueAsNumber]);
      clear();display(false);
    });
    function eventPoint(event) {
      const r=canvas.getBoundingClientRect();
      return [((event.clientX-r.left)*canvas.width/r.width-canvas.width/2)/scale,
        (canvas.height/2-(event.clientY-r.top)*canvas.height/r.height)/scale];
    }
    canvas.addEventListener('pointerdown',event => {
      const p=eventPoint(event);
      const closest=state.points.map(q => math.distance(p,q));
      const index=closest.indexOf(Math.min(...closest));
      if (closest[index]>1) return;
      state.vertex=index;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove',event => {
      if (state.vertex===null) return;
      const p=eventPoint(event).map(n => {
        n=Math.min(10,Math.max(-10,n));
        return name==='geoboard'?Math.round(n):Number(n.toFixed(2));
      });
      state.points[state.vertex]=p;
      clear();display();
    });
    canvas.addEventListener('lostpointercapture',() => {state.vertex=null;});
    lab.querySelector('[data-slant]')?.addEventListener('input',event => {
      const sh=Number(event.target.value);
      state.points=math.construct(name==='rhombus'?'rhombus':'parallelogram',6,4,sh)
        .map(([x,y])=>[x-3,y-2]);
      clear();display();
    });
    function updateJoin() {
      const lengths={equal:[6,6,6],isosceles:[8,8,6],scalene:[6,9,12]}[lab.querySelector('[data-triangle]').value];
      const edge=Number(lab.querySelector('[data-seam]').value);
      state.points=trianglePair(lengths,edge,lab.querySelector('[data-alignment]').value==='reflect');
      clear();display();
    }
    lab.querySelectorAll('[data-triangle],[data-seam],[data-alignment]').forEach(input => input.addEventListener('change',updateJoin));
    lab.querySelector('[data-prev-step]')?.addEventListener('click',() => {state.step=Math.max(0,state.step-1);display();});
    lab.querySelector('[data-next-step]')?.addEventListener('click',() => {state.step=Math.min(3,state.step+1);display();});
    lab.querySelectorAll('[data-proof-piece]').forEach(button => button.addEventListener('click',() => {
      state.proof.push(Number(button.dataset.proofPiece));
      const li=document.createElement('li');
      li.textContent=button.textContent;
      lab.querySelector('[data-proof-answer]').append(li);
      button.disabled=true;
    }));
    lab.querySelector('[data-check-lab]').addEventListener('click',() => {
      const measured=math.inspect(state.points);
      if (!measured.valid || !challenge[name](measured,state)) {
        feedback.textContent=measured.valid?'Try the hint and check the measurements again.':measured.reason;
        return;
      }
      done.add(name);
      try { localStorage.setItem(key,JSON.stringify([...done])); } catch {}
      feedback.textContent='Correct. Challenge completed.';
      display(false);
    });
    lab.querySelector('[data-reset-lab]').addEventListener('click',() => {
      select.value=lab.dataset.default;
      state.points=preset(select.value);
      state.step=0;
      state.proof=[];
      lab.querySelector('[data-proof-answer]')?.replaceChildren();
      lab.querySelectorAll('[data-proof-piece]').forEach(b => {b.disabled=false;});
      lab.querySelectorAll('[data-slant],[data-triangle],[data-seam],[data-alignment]').forEach(control => {
        if(control.type==='range') control.value=control.defaultValue;
        else control.selectedIndex=0;
      });
      diagonals.checked=true;
      clear();display();
    });
    display();
  });

  function openHash() {
    const id=location.hash.slice(1);
    const lab=document.getElementById(id);
    if(lab?.matches('[data-quad-lab]')) lab.open=true;
  }
  window.addEventListener('hashchange',openHash);
  openHash();
})();
