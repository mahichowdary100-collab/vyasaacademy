(function(root,factory){
  "use strict";
  if(typeof module==="object"&&module.exports)module.exports=factory();
  else root.VyasaTerhuchu=factory();
})(globalThis,()=>{
  "use strict";
  const points=[];
  const segments=[];
  const small=new Set();
  const node=(x,y)=>{
    const found=points.findIndex(p=>Math.abs(p[0]-x)<.00001&&Math.abs(p[1]-y)<.00001);
    if(found>=0)return found;
    points.push([x,y]);return points.length-1;
  };
  const edgeLists=[];
  for(let r=0;r<5;r++)for(let c=0;c<5;c++)node(c*4,r*4);
  for(let r=0;r<5;r++)for(let c=0;c<5;c++){
    const k=r*5+c;
    if(c<4)edgeLists.push([k,k+1]);
    if(r<4)edgeLists.push([k,k+5]);
    if(r<4&&c<4&&(r+c)%2===0)edgeLists.push([k,k+6]);
    if(r<4&&c>0&&(r+c)%2===0)edgeLists.push([k,k+4]);
  }
  function wing(apexIndex,ax,ay,bx,by){
    const [x,y]=points[apexIndex];
    const A=node(x+ax,y+ay),B=node(x+bx,y+by),mid=node(x+(ax+bx)/2,y+(ay+by)/2);
    const a=node(x+ax*.67,y+ay*.67),b=node(x+bx*.67,y+by*.67),m=node(x+(ax+bx)*.335,y+(ay+by)*.335);
    for(const row of [[apexIndex,a,A],[apexIndex,b,B],[apexIndex,m,mid],[A,mid,B],[a,m,b]]){
      edgeLists.push([row[0],row[1]],[row[1],row[2]]);
      small.add(row[0]+":"+row[1]+":"+row[2]);small.add(row[2]+":"+row[1]+":"+row[0]);
    }
    return [a,m,b];
  }
  for(const [origin,ax,ay,bx,by] of [[0,-4.7,0,0,-4.7],[4,4.7,0,0,-4.7],[20,-4.7,0,0,4.7],[24,4.7,0,0,4.7]]) {
    wing(origin,ax,ay,bx,by);
  }
  const top=wing(2,-3.2,-3.4,3.2,-3.4);
  const bottom=wing(22,-3.2,3.4,3.2,3.4);
  wing(10,-3.4,-3.2,-3.4,3.2);
  wing(14,3.4,-3.2,3.4,3.2);
  const neighbors=points.map(()=>[]);
  for(const [a,b] of edgeLists){neighbors[a].push(b);neighbors[b].push(a);segments.push([a,b]);}
  function initial(){
    const pieces=Array(points.length).fill(0);
    for(const i of [0,1,2,3,4,6,7,8,top[2]])pieces[i]=1;
    for(const i of [20,21,22,23,24,16,17,18,bottom[0]])pieces[i]=-1;
    return pieces;
  }
  function straight(a,b,c){
    const [x,y]=points[a], [u,v]=points[b], [s,t]=points[c];
    const dx=u-x,dy=v-y,ex=s-u,ey=t-v;
    return Math.abs(dx*ey-dy*ex)<.00001&&dx*ex+dy*ey>0;
  }
  function legal(board,from,side,captureOnly=false){
    if(board[from]!==side)return [];
    const moves=[];
    for(const mid of neighbors[from]){
      if(!board[mid]&&!captureOnly)moves.push({to:mid,capture:null});
      for(const to of neighbors[mid]){
        if(board[to]||!straight(from,mid,to))continue;
        if(board[mid]===-side)moves.push({to,capture:mid});
        else if(!board[mid]&&!captureOnly&&small.has(from+":"+mid+":"+to))moves.push({to,capture:null});
      }
    }
    return moves;
  }
  function move(board,from,to,side,captureOnly=false){
    const action=legal(board,from,side,captureOnly).find(candidate=>candidate.to===to);
    if(!action)return null;
    const next=[...board];
    next[from]=0;next[to]=side;
    if(action.capture!==null)next[action.capture]=0;
    return {board:next,canContinue:action.capture!==null&&legal(next,to,side,true).length>0};
  }
  const hasTurn=(board,side)=>board.some((piece,index)=>piece===side&&legal(board,index,side).length>0);
  return {points,segments,initial,legal,move,hasTurn};
});
