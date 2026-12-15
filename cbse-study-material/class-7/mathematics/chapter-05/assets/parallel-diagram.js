(() => {
  'use strict';
  const G = window.VyasaGeometry;
  if (!G) return;
  const multiply = (point, n) => [point[0] * n, point[1] * n];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const palette = ['#57d3cb', '#a8c9ff', '#f7bd72', '#eb9bd1'];
  const turn = point => Math.atan2(-point[1], point[0]);

  function draw(canvas, model) {
    const width = 720, height = 340;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== width * ratio || canvas.height !== height * ratio) {
      canvas.width = width * ratio;
      canvas.height = height * ratio;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const zoom = model.zoom ?? 1;
    const center = model.center ?? [0,0];
    const project = ([x,y]) => [width / 2 + (x - center[0]) * zoom, height / 2 - (y - center[1]) * zoom];
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.fillStyle = '#10213c';
    ctx.fillRect(0,0,width,height);
    ctx.lineCap = 'round';
    ctx.font = 'bold 14px system-ui';
    ctx.textAlign = 'center';

    function stroke(a,b,color,lineWidth=2,dash=[]) {
      ctx.setLineDash(dash);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.moveTo(...project(a));
      ctx.lineTo(...project(b));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    function label(point, text, color='#fff') {
      ctx.fillStyle = color;
      ctx.fillText(text,...project(point));
    }
    for(let x=-340;x<=340;x+=25) stroke([x,-170],[x,170],'#213651',.75);
    for(let y=-160;y<=160;y+=25) stroke([-360,y],[360,y],'#213651',.75);
    if (model.paper) {
      ctx.fillStyle = '#23415c';
      const [left,top] = project([-135,135]);
      ctx.fillRect(left,top,270*zoom,270*zoom);
      for (const [a,b] of [
        [[-135,-135],[135,-135]],[[135,-135],[135,135]],
        [[135,135],[-135,135]],[[-135,135],[-135,-135]]
      ]) stroke(a,b,'#99acc1',2);
    }
    if (model.illusion) {
      for (let row=-100;row<=100;row+=50){
        for (let x=-300;x<=300;x+=34) {
          const inclination = (row/50 % 2 ? 1 : -1) * 14;
          stroke([x-12,row-inclination],[x+12,row+inclination],'#d99ed9',2);
        }
      }
    }
    if (model.protractor) {
      const vertex = model.protractor.vertex ?? [0,0];
      const [x,y] = project(vertex);
      const base = model.protractor.heading ?? 0;
      const radius = 130 * zoom;
      ctx.fillStyle = '#3a5574';
      ctx.strokeStyle = '#b7cee7';
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.arc(x,y,radius,-(base+180)*Math.PI/180,-base*Math.PI/180);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (let degree=0;degree<=180;degree+=5) {
        const d = G.direction(base + degree);
        stroke(add(vertex,multiply(d,126)),add(vertex,multiply(d,degree % 10 ? 119 : 112)),'#dce7f3',1);
        if(degree%30===0) label(add(vertex,multiply(d,98)),degree+'°');
      }
    }
    model.segments?.forEach(({ a,b,label: name,color })=>{
      stroke(a,b,color??'#e8bf87',3);
      if(name)label(add(multiply(add(a,b),.5),[0,9]),name);
    });
    model.lines?.forEach(({ line, label: name, dash, color },i)=>{
      const length = model.paper ? 125 : 620;
      const d = line.direction;
      const c = color ?? palette[i % palette.length];
      stroke(add(line.point,multiply(d,-length)),add(line.point,multiply(d,length)),c,3,dash);
      if (name) label(add(add(line.point,multiply(d,model.paper?55:115)),[0,15]),name,c);
    });
    model.sectors?.forEach(({vertex,rays,labelDirection,measure,key,selected})=>{
      const [x,y] = project(vertex);
      let [start,end] = rays.map(turn);
      let delta = (end - start + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      if(Math.abs(delta + Math.PI)<1e-7)delta=Math.PI;
      ctx.strokeStyle = selected ? '#ffe095' : '#c5e4ff';
      ctx.lineWidth = selected ? 3 : 1.5;
      const r = (selected ? 24 : 18) * zoom;
      ctx.beginPath();
      if (Math.abs(measure-90)<1e-7) {
        const [one,two]=rays;
        ctx.moveTo(...project(add(vertex,multiply(one,15))));
        ctx.lineTo(...project(add(vertex,multiply(add(one,two),15))));
        ctx.lineTo(...project(add(vertex,multiply(two,15))));
      } else {
        ctx.arc(x,y,r,start,start+delta,delta<0);
      }
      ctx.stroke();
      const labelOffset = measure < 24 ? 58 : 40;
      label(add(vertex,multiply(labelDirection,labelOffset)),String(key),'#fff');
    });
    model.points?.forEach(({point,label: name})=>{
      ctx.fillStyle='#ffdf90';
      ctx.beginPath();
      ctx.arc(...project(point),4,0,Math.PI*2);
      ctx.fill();
      label(add(point,[9,13]),name);
    });
  }

  function mount(host) {
    const canvas=document.createElement('canvas');
    canvas.className='parallel-canvas';
    canvas.setAttribute('role','img');
    const caption=document.createElement('figcaption');
    const figure=document.createElement('figure');
    figure.className='parallel-figure';
    figure.append(canvas,caption);
    host.append(figure);
    return {
      canvas,
      show(model, description) {
        draw(canvas,model);
        caption.textContent=description;
        canvas.setAttribute('aria-label',description);
      },
      exportImage() {
        const link=document.createElement('a');
        link.download='vyasa-geometry.png';
        link.href=canvas.toDataURL('image/png');
        link.click();
      }
    };
  }

  function crossing(theta=55, base=0) {
    const a=G.oriented([0,0],base), b=G.oriented([0,0],base+theta);
    return { lines:[{line:a,label:'l'},{line:b,label:'m'}], vertex:[0,0], measures:G.anglesAt(a,b) };
  }
  function three(theta=65,rotation=0,tilt=0,gap=88,slide=0) {
    const axis=G.direction(rotation);
    const across=[-axis[1],axis[0]];
    const p=add(multiply(axis,-gap),multiply(across,slide));
    const q=add(multiply(axis,gap),multiply(across,slide));
    const a=G.oriented(p,rotation+theta);
    const b=G.oriented(q,rotation+theta+tilt);
    const t=G.oriented(p,rotation);
    return { lines:[{line:a,label:'l'},{line:b,label:'m'},{line:t,label:'t',dash:[8,4]}], ...G.transversal(a,b,t) };
  }
  window.VyasaParallelDiagram=Object.freeze({draw,mount,crossing,three});
})();
