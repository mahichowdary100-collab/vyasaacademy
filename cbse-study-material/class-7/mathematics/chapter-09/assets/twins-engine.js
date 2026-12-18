(function(root) {
  'use strict';
  const node=typeof module==='object'&&module.exports;
  const G=node?require('../../chapter-07/assets/triangle-engine.js'):root.VyasaTriangleGeometry;
  const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  const rad=x=>x*Math.PI/180;
  const point=(x,y)=>({x,y});
  const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
  const equal=(a,b,tolerance=1e-8)=>Math.abs(a-b)<=tolerance*Math.max(Math.abs(a),Math.abs(b),1e-100);
  function transform(points,{dx=0,dy=0,rotation=0,reflect=false,scale=1}={}) {
    if(![dx,dy,rotation,scale].every(Number.isFinite)||scale<=0||!points.every(valid))return null;
    const cos=Math.cos(rad(rotation)),sin=Math.sin(rad(rotation));
    return points.map(({x,y})=>{
      const u=x*scale,v=y*scale*(reflect?-1:1);
      return point(dx+u*cos-v*sin,dy+u*sin+v*cos);
    });
  }
  function match(a,b){
    if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length||a.length<3||!a.every(valid)||!b.every(valid))return [];
    const candidates=a.length===3?permutations:
      a.flatMap((_,start)=>[1,-1].map(dir=>a.map((__,i)=>(start+i*dir+a.length)%a.length)));
    return candidates.filter(order=>a.every((p,i)=>a.every((q,j)=>equal(G.distance(p,q),G.distance(b[order[i]],b[order[j]])))));
  }
  function align(a,b,order=[0,1,2],reflect=false) {
    if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length||!a.every(valid)||!b.every(valid)||order.length!==a.length||new Set(order).size!==a.length||!order.every(i=>Number.isInteger(i)&&i>=0&&i<b.length))return null;
    const moving=b[order[0]],end=b[order[1]];
    const target=a[0],last=a[1];
    if(!target||!last||G.distance(moving,end)===0||G.distance(target,last)===0)return null;
    const offset=b.map(p=>point(p.x-moving.x,p.y-moving.y));
    const direction=(q,p)=>Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI;
    const rotation=direction(last,target)-(reflect?-1:1)*direction(end,moving);
    const points=transform(offset,{dx:target.x,dy:target.y,rotation,reflect});
    const error=Math.max(...a.map((p,i)=>G.distance(p,points[order[i]])));
    return {points,rotation,reflect,error};
  }
  function aas(base, first, remote){
    const remaining=G.thirdAngle(first,remote);
    return remaining===null?null:G.asa(base,first,remaining);
  }
  function rhs(hypotenuse,leg){
    if(!Number.isFinite(hypotenuse)||!Number.isFinite(leg)||leg<=0||hypotenuse<=leg)return null;
    const ratio=leg/hypotenuse;
    return G.sas(leg,hypotenuse*Math.sqrt((1-ratio)*(1+ratio)),90);
  }
  function ssa(base,opposite,angle){
    if(!Number.isFinite(base)||!Number.isFinite(opposite)||base<=0||opposite<=0||!(angle>0&&angle<180))return [];
    const A=point(0,0), B=point(base,0);
    const along=base*Math.cos(rad(angle)),perpendicular=base*Math.sin(rad(angle));
    const h=perpendicular/opposite, near=equal(h,1,1e-12);
    if(h>1&&!near)return [];
    const offset=near?0:opposite*Math.sqrt(Math.max(0,(1-h)*(1+h)));
    return [...new Set([along-offset,along+offset])].filter(x=>x>Math.max(base,opposite)*1e-12)
      .map(x=>[A,B,point(x*Math.cos(rad(angle)),x*Math.sin(rad(angle)))])
      .filter(triangle=>G.measure(triangle));
  }
  function rule(sides,angles,right=false){
    if(!Array.isArray(sides)||!Array.isArray(angles)||!sides.every(i=>[0,1,2].includes(i))||!angles.every(i=>[0,1,2].includes(i)))return 'Insufficient';
    const s=[...new Set(sides)],a=[...new Set(angles)];
    // Sides numbered by opposite vertex. Angle i is included between the other two side numbers.
    if(s.length===3)return 'SSS';
    if(right&&a.length===1&&s.length===2&&s.includes(a[0]))return 'RHS';
    if(s.length===2&&a.some(i=>!s.includes(i)))return 'SAS';
    if(s.length&&a.length>=2)return s.some(i=>!a.includes(i))&&a.length===2?'ASA':'AAS';
    if(s.length===2&&a.length===1)return 'SSA';
    if(a.length===3)return 'AAA';
    return 'Insufficient';
  }
  const api={...G,transform,match,align,aas,rhs,ssa,rule,permutations};
  if(node)module.exports=api;else root.VyasaTwins=api;
})(globalThis);
