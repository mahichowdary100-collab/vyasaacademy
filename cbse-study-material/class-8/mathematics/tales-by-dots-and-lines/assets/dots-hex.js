(() => {
  "use strict";
  const host=document.querySelector("[data-dots-hex]");
  if(!host)return;
  const E=window.VyasaDots, get=k=>host.querySelector("[data-"+k+"]");
  const canvas=host.querySelector("canvas"),ctx=canvas.getContext("2d");
  const row=get("hex-row"),col=get("hex-col"),status=get("hex-status"),cellStatus=get("cell-status");
  const directions=[[0,1],[0,-1],[1,0],[-1,0],[1,-1],[-1,1]];
  let n,board,turn,path,actions,focus,centers,radius,epoch=0,busy=false;
  const mode=()=>get("mode").value;
  const name=p=>p===1?"Red":"Blue";
  const coords=i=>[Math.floor(i/n),i%n];
  const edges=p=>p===1?"top to bottom":"left to right";
  function readFocus(){
    const [r,c]=coords(focus);
    row.value=r;col.value=c;
    const state=board[focus]?name(board[focus]):"empty";
    cellStatus.textContent="Row "+(r+1)+", column "+(c+1)+": "+state+".";
  }
  function trace(cx,cy,r){
    ctx.beginPath();
    for(let k=0;k<6;k++){
      const a=(60*k-30)*Math.PI/180,x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);
      if(k)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    }
    ctx.closePath();
  }
  function draw(){
    if(!ctx)return;
    const w=Math.max(290,canvas.clientWidth),h=canvas.clientHeight||w/2,d=Math.min(devicePixelRatio||1,2);
    const W=Math.round(w*d),H=Math.round(h*d);
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
    ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle="#edf6f9";ctx.fillRect(0,0,w,h);
    radius=Math.min((w-22)/(Math.sqrt(3)*(1.5*(n-1)+1)),(h-22)/(1.5*(n-1)+2));
    const dx=Math.sqrt(3)*radius,dy=1.5*radius;
    const x0=(w-1.5*(n-1)*dx)/2,y0=(h-(n-1)*dy)/2;
    centers=Array.from(board,(_,i)=>{
      const [r,c]=coords(i);return [x0+(c+r/2)*dx,y0+r*dy];
    });
    const segment=(p,q,color)=>{
      ctx.strokeStyle=color;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();
    };
    segment([x0-dx/2,y0-radius],[x0+(n-.5)*dx,y0-radius],"#a33d51");
    segment([x0+(n/2-1)*dx,y0+(n-1)*dy+radius],[x0+(1.5*n-1)*dx,y0+(n-1)*dy+radius],"#a33d51");
    segment([x0-dx/2,y0-radius],[x0+(n/2-1)*dx,y0+(n-1)*dy+radius],"#2c60a1");
    segment([x0+(n-.5)*dx,y0-radius],[x0+(1.5*n-1)*dx,y0+(n-1)*dy+radius],"#2c60a1");
    for(const [i,[x,y]] of centers.entries()){
      trace(x,y,radius-.5);
      ctx.fillStyle=board[i]===1?"#ba4e62":board[i]===2?"#3368a9":"#fff";
      ctx.fill();ctx.strokeStyle=path.includes(i)?"#e4ae2a":focus===i?"#142b43":"#829dad";ctx.lineWidth=path.includes(i)||focus===i?3:1;ctx.stroke();
      if(board[i]){
        ctx.fillStyle="#fff";ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.font="bold "+Math.max(9,radius*.9)+"px system-ui";
        ctx.fillText(board[i]===1?"R":"B",x,y);
      }
    }
  }
  function show(){
    status.textContent=path.length?name(turn)+" wins by connecting "+edges(turn)+".":busy?"Blue bot is choosing a cell.":name(turn)+" to move · connect "+edges(turn)+".";
    get("hex-undo").disabled=mode()==="local"||!actions.length||busy;
    get("hex-place").disabled=busy||path.length>0;
    readFocus();draw();
  }
  function place(i){
    if(i<0||i>=board.length||board[i]||path.length)return false;
    board[i]=turn;actions.push(i);
    path=E.winningPath(board,n,turn);
    if(!path.length)turn=3-turn;
    return true;
  }
  function botMove(){
    const open=[...board.keys()].filter(i=>!board[i]);
    const test=(i,p)=>{board[i]=p;const won=E.winningPath(board,n,p).length;board[i]=0;return won;};
    const found=open.find(i=>test(i,2))??open.find(i=>test(i,1));
    if(found!==undefined)return found;
    if(mode()==="bot"&&actions.length<2)return open[Math.floor(open.length/2)];
    const score=i=>{
      const [r,c]=coords(i);
      const nearby=directions.map(([dr,dc])=>[r+dr,c+dc]).filter(([x,y])=>x>=0&&y>=0&&x<n&&y<n);
      const friendly=nearby.filter(([x,y])=>board[x*n+y]===2).length;
      const sides=new Set(nearby.filter(([x,y])=>board[x*n+y]===2).map(([,y])=>Math.sign(y-c))).size;
      return 6*friendly+3*sides-(Math.abs(r-(n-1)/2)+Math.abs(c-(n-1)/2))/n;
    };
    return open.reduce((best,i)=>best===undefined||score(i)>score(best)?i:best,undefined);
  }
  function play(i){
    focus=i;
    if(busy||!place(i)){show();return;}
    if(!path.length&&turn===2&&mode()!=="local"){
      busy=true;const ticket=epoch;
      setTimeout(()=>{
        if(ticket!==epoch)return;
        const move=botMove();
        if(move!==undefined)place(move);
        busy=false;show();
      },170);
    }
    show();
  }
  function reset(){
    epoch++;n=Number(get("size").value);board=new Uint8Array(n*n);turn=1;path=[];actions=[];focus=0;busy=false;
    for(const select of [row,col]){
      select.replaceChildren(...Array.from({length:n},(_,i)=>{const op=document.createElement("option");op.value=i;op.textContent=i+1;return op;}));
    }
    show();
  }
  canvas.addEventListener("pointerup",e=>{
    if(!centers)return;
    const box=canvas.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
    let best=-1,distance=Infinity;
    for(const [i,[u,v]] of centers.entries()){
      const ax=Math.abs(x-u),ay=Math.abs(y-v),d=ax*ax+ay*ay;
      if(ax<=Math.sqrt(3)*radius/2&&ay<=radius&&ay+ax/Math.sqrt(3)<=radius&&d<distance){distance=d;best=i;}
    }
    if(best>=0)play(best);
  });
  canvas.addEventListener("keydown",e=>{
    const arrows={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};
    const d=arrows[e.key];
    if(d){
      e.preventDefault();const [r,c]=coords(focus);const clamp=x=>Math.max(0,Math.min(n-1,x));
      focus=clamp(r+d[0])*n+clamp(c+d[1]);show();
    } else if(e.key==="Enter"||e.key===" "){e.preventDefault();play(focus);}
  });
  function controlFocus(){focus=Number(row.value)*n+Number(col.value);show();}
  row.addEventListener("change",controlFocus);col.addEventListener("change",controlFocus);
  get("hex-place").addEventListener("click",()=>play(Number(row.value)*n+Number(col.value)));
  for(const control of [get("size"),get("mode")])control.addEventListener("change",reset);
  get("restart").addEventListener("click",reset);
  get("hex-undo").addEventListener("click",()=>{
    if(mode()==="local"||busy||!actions.length)return;
    const moves=board[actions.at(-1)]===2?2:1;
    for(let k=0;k<moves&&actions.length;k++)board[actions.pop()]=0;
    turn=1;path=[];show();
  });
  new ResizeObserver(draw).observe(canvas);
  reset();
})();
