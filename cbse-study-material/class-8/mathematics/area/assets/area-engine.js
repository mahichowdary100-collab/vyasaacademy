(function (root) {
  "use strict";
  const EPS = 1e-9;
  const cross = (a,b,c) => (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const signedArea = p => p.reduce((sum,a,i) => {
    const b = p[(i+1)%p.length];
    return sum+a[0]*b[1]-a[1]*b[0];
  },0)/2;
  const area = p => Math.abs(signedArea(p));
  const nearZero = n => Math.abs(n) < EPS;
  const positive = (...values) => {
    if (values.some(n => !Number.isFinite(n) || n<=0)) throw new Error("Use positive, finite dimensions.");
  };
  function onSegment(a,b,p) {
    return nearZero(cross(a,b,p)) && [0,1].every(i => p[i]>=Math.min(a[i],b[i])-EPS && p[i]<=Math.max(a[i],b[i])+EPS);
  }
  function intersects(a,b,c,d) {
    const ac=cross(a,b,c), ad=cross(a,b,d), ca=cross(c,d,a), cb=cross(c,d,b);
    const straddles=(x,y)=>(x>EPS && y< -EPS)||(x< -EPS && y>EPS);
    return straddles(ac,ad)&&straddles(ca,cb) || onSegment(a,b,c)||onSegment(a,b,d)||onSegment(c,d,a)||onSegment(c,d,b);
  }
  function triangulate(points) {
    const n=points.length;
    if(n<3 || n>24 || points.some(p => !Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||Math.abs(v)>100))) {
      throw new Error("Enter 3–24 coordinate pairs, using values from −100 to 100.");
    }
    if(new Set(points.map(p=>p.join(","))).size!==n) throw new Error("Use distinct vertices.");
    for(let i=0;i<n;i++) {
      const start=points[i], end=points[(i+1)%n];
      if(nearZero(cross(points[(i+n-1)%n],start,end))) throw new Error("Remove redundant, collinear corners.");
      for(let j=i+2;j<n;j++) {
        if(i===0&&j===n-1) continue;
        if(intersects(start,end,points[j],points[(j+1)%n])) throw new Error("The boundary crosses itself. Enter corners in walking order.");
      }
    }
    const orientation=Math.sign(signedArea(points));
    if(!orientation) throw new Error("The plot has no enclosed area.");
    const vertices=points.slice(), triangles=[];
    while(vertices.length>3) {
      const ear=vertices.findIndex((b,i)=>{
        const a=vertices[(i+vertices.length-1)%vertices.length], c=vertices[(i+1)%vertices.length];
        if(cross(a,b,c)*orientation <= EPS)return false;
        return !vertices.some(p=>p!==a&&p!==b&&p!==c&&[cross(a,b,p),cross(b,c,p),cross(c,a,p)].every(v=>v*orientation>=-EPS));
      });
      if(ear<0)throw new Error("The corners do not form a triangulable plot.");
      triangles.push([vertices[(ear+vertices.length-1)%vertices.length],vertices[ear],vertices[(ear+1)%vertices.length]]);
      vertices.splice(ear,1);
    }
    triangles.push(vertices);
    if(Math.abs(triangles.reduce((s,t)=>s+area(t),0)-area(points))>1e-6)throw new Error("The triangle areas do not match the boundary.");
    return triangles;
  }
  function parsePoints(text) {
    const tokens=text.trim().split(";");
    const number=/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;
    return tokens.map(token=>{
      const pair=token.split(",").map(s=>s.trim());
      if(pair.length!==2||!pair.every(s=>number.test(s)))throw new Error("Enter each corner as x,y, with semicolons between corners.");
      return pair.map(Number);
    });
  }
  const rectangle=(l,b)=>{positive(l,b);return l*b;};
  const triangle=(b,h)=>rectangle(b,h)/2;
  const trapezium=(a,b,h)=>{positive(a,b,h);return (a+b)*h/2;};
  function path(l,b,left,right,top,bottom,interior=false) {
    positive(l,b);
    if([left,right,top,bottom].some(v=>!Number.isFinite(v)||v<0))throw new Error("Border widths must be finite and nonnegative.");
    const dw=left+right, dh=top+bottom;
    const outer=interior?[l,b]:[l+dw,b+dh];
    const inner=interior?[l-dw,b-dh]:[l,b];
    if(inner.some(n=>n<=0))throw new Error("Reduce the border widths so an interior rectangle remains.");
    return {outer,inner,area:rectangle(...outer)-rectangle(...inner)};
  }
  function shortestPath(span,a,b,start,end) {
    positive(span,a,b);
    if(!Number.isFinite(start)||!Number.isFinite(end)||start>end) throw new Error("The first allowed point must come before the last.");
    const ideal=span*a/(a+b);
    const x=Math.max(start,Math.min(end,ideal));
    return {x,ideal,length:Math.hypot(x,a)+Math.hypot(span-x,b)};
  }
  const squareMetres={"m²":1,"cm²":0.0001,"mm²":0.000001,"km²":1e6,ha:1e4,"in²":0.00064516,"ft²":0.09290304,acre:4046.8564224};
  function convertArea(value,from,to) {
    if(!Number.isFinite(value)||value<0||!Object.hasOwn(squareMetres,from)||!Object.hasOwn(squareMetres,to))throw new Error("Choose a valid area and units.");
    return value*squareMetres[from]/squareMetres[to];
  }
  function material(area,rate,waste) {
    if([area,rate,waste].some(v=>!Number.isFinite(v)||v<0))throw new Error("Use a nonnegative area, rate and waste allowance.");
    const order=area*(1+waste/100);
    return {order,cost:order*rate};
  }
  const engine={signedArea,area,parsePoints,triangulate,rectangle,triangle,trapezium,path,shortestPath,convertArea,material};
  if(typeof module==="object"&&module.exports)module.exports=engine;
  else root.VyasaArea=engine;
})(globalThis);
