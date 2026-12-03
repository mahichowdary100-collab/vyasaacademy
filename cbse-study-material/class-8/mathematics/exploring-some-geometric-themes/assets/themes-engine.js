(function(root,create){
  const api=create();
  if(typeof module==="object"&&module.exports)module.exports=api;else root.VyasaThemes=api;
})(globalThis,()=>{
  "use strict";
  const add=(a,b)=>a.map((x,i)=>x+b[i]), scale=(a,c)=>a.map(x=>x*c), neg=a=>scale(a,-1);
  function recur(kind,n){
    if(!Number.isInteger(n)||n<0||n>7)throw new Error("Choose an integer step from 0 to 7.");
    const [start,m,d]=({carpet:[1,8,3],gasket:[1,3,2],koch:[3,4,3]})[kind];
    const Koch=kind==="koch", pieces=start*m**n;
    return {pieces,holes:Koch?0:(m**n-1)/(m-1),newHoles:Koch||n===0?0:m**(n-1),sideFactor:[1,d**n],area:Koch?[8*9**n-3*4**n,5*9**n]:[m**n,(d*d)**n],perimeter:Koch?[pieces,d**n]:null};
  }
  function solidCounts(n,kind){
    if(!Number.isInteger(n)||n<3)throw new Error("Use a whole number of base sides, at least three.");
    return kind==="prism"?{faces:n+2,edges:3*n,vertices:2*n}:{faces:n+1,edges:2*n,vertices:n+1};
  }
  const around=[[1,0],[-1,0],[0,1],[0,-1]];
  function normalize(cells){
    const x=Math.min(...cells.map(p=>p[0])),y=Math.min(...cells.map(p=>p[1]));
    return cells.map(([a,b])=>[a-x,b-y]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  }
  function canonical(cells){
    let best="";
    for(const sign of [-1,1])for(let t=0;t<4;t++){
      const transformed=cells.map(([x,y])=>[[x*sign,y],[-y,x*sign],[-x*sign,-y],[y,-x*sign]][t]);
      const word=normalize(transformed).map(p=>p.join(",")).join(";");
      if(!best||word<best)best=word;
    }
    return best;
  }
  function fold(cells,t=1){
    const points=new Map(cells.map(p=>[p.join(","),p]));
    if(!cells.length)return [];
    const angle=t*Math.PI/2,s=t===1?1:Math.sin(angle),c=t===1?0:Math.cos(angle);
    const result=new Map([[cells[0].join(","),{xy:cells[0],u:[1,0,0],v:[0,1,0],w:[0,0,1],center:[0,0,0]}]]);
    const q=[...result.values()];
    for(let i=0;i<q.length;i++){
      const node=q[i],{xy,u,v,w,center}=node;
      for(const [dx,dy] of around){
        const cell=[xy[0]+dx,xy[1]+dy],key=cell.join(",");
        if(!points.has(key)||result.has(key))continue;
        const oldDirection=dx?u:v,dir=dx||dy;
        const rotated=add(scale(oldDirection,c),scale(w,-dir*s));
        const child={xy:cell,u:dx?rotated:u,v:dy?rotated:v,
          w:add(scale(w,c),scale(oldDirection,dir*s)),center:add(center,scale(add(oldDirection,rotated),dir*.5))};
        result.set(key,child);q.push(child);
      }
    }
    return q;
  }
  function validateNet(cells){
    if(cells.length!==6||new Set(cells.map(p=>p.join(","))).size!==6)return false;
    const frames=fold(cells,1);
    const hinges=cells.reduce((s,[x,y])=>s+cells.filter(([u,v])=>Math.abs(x-u)+Math.abs(y-v)===1).length,0)/2;
    return frames.length===6&&hinges===5&&new Set(frames.map(f=>f.w.join(","))).size===6;
  }
  function cubeNets(){
    let map=new Map([["0,0",[[0,0]]]]);
    for(let size=1;size<6;size++){
      const next=new Map();
      for(const cells of map.values())for(const [x,y] of cells)for(const [dx,dy] of around){
        if(cells.some(([a,b])=>a===x+dx&&b===y+dy))continue;
        const key=canonical([...cells,[x+dx,y+dy]]);
        if(!next.has(key))next.set(key,key.split(";").map(pair=>pair.split(",").map(Number)));
      }
      map=next;
    }
    return [...map.values()].filter(validateNet);
  }
  function shortest(a,b,c){
    if(![a,b,c].every(n=>Number.isFinite(n)&&n>0))throw new Error("Choose three positive dimensions.");
    return [[a+b,c,a],[a+c,b,a],[b+c,a,b]].map(([width,height,seam])=>({width,height,seam,squared:width*width+height*height})).sort((a,b)=>a.squared-b.squared);
  }
  function views(cubes){
    const mask=(i,j)=>[...new Set(cubes.map(x=>x[i]+","+x[j]))].map(w=>w.split(",").map(Number)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    return {top:mask(0,1),front:mask(0,2),side:mask(1,2)};
  }
  function iso([x,y,z]){return [(x-y)*Math.sqrt(3)/2,(x+y)/2-z];}
  function close(path){return path.reduce(add,[0,0,0]).every(x=>x===0);}
  function project(p,plane){return plane==="top"?p.slice(0,2):plane==="front"?[p[0],p[2]]:[p[1],p[2]];}
  return {recur,solidCounts,fold,validateNet,cubeNets,shortest,views,iso,close,project};
});
