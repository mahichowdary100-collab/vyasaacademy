(() => {
  "use strict";
  const T=window.VyasaTerhuchu;
  const host=document.querySelector("[data-terhuchu]");
  if(!host)return;
  const canvas=document.createElement("canvas");canvas.width=640;canvas.height=640;
  canvas.setAttribute("aria-label","Terhüchü board. Select a coin and then a valid highlighted destination.");
  canvas.setAttribute("role","img");canvas.className="integer-board-canvas";
  const surface=document.createElement("div");surface.className="integer-board";
  const controls=document.createElement("div");controls.className="integer-controls";
  const status=document.createElement("p");status.setAttribute("role","status");
  const x=p=>120+p[0]*25,y=p=>120+p[1]*25;
  const label=i=>"Point "+(i+1);
  const sideName=side=>side===1?"Blue":"Coral";
  let board=T.initial(),turn=1,selected=null,captureOnly=false,end=false;
  const points=T.points.map((p,i)=>{
    const btn=document.createElement("button");
    btn.type="button";btn.className="integer-board-point";
    btn.style.left=x(p)/6.4+"%";btn.style.top=y(p)/6.4+"%";
    btn.addEventListener("click",()=>activate(i));
    btn.addEventListener("keydown",event=>{
      const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      const d=directions[event.key];if(!d)return;
      event.preventDefault();
      const nearest=T.points.map(([xx,yy],j)=>({j,dx:xx-p[0],dy:yy-p[1]}))
        .filter(({dx,dy})=>dx*d[0]+dy*d[1]>0)
        .sort((a,b)=>a.dx*a.dx+a.dy*a.dy-b.dx*b.dx-b.dy*b.dy)[0];
      points[nearest?.j]?.focus();
    });
    surface.append(btn);return btn;
  });
  surface.prepend(canvas);
  function button(text,fn){const v=document.createElement("button");v.type="button";v.textContent=text;v.addEventListener("click",fn);return v;}
  const stop=button("End capture turn",()=>{if(captureOnly)endTurn();});
  controls.append(stop,button("Resolve an agreed draw",()=>{
    if(end||!window.confirm("Both players agree this game cannot progress?"))return;
    const blue=board.filter(p=>p===1).length,coral=board.filter(p=>p===-1).length;
    end=true;draw(blue===coral?"Draw. Both players have "+blue+" coins.":sideName(blue>coral?1:-1)+" wins with more remaining coins.");
  }),button("Restart board",()=>{board=T.initial();turn=1;selected=null;captureOnly=false;end=false;draw();}));
  function draw(message){
    const ctx=canvas.getContext("2d");
    ctx.fillStyle="#edcaa2";ctx.fillRect(0,0,640,640);
    ctx.strokeStyle="#553319";ctx.lineWidth=3;
    for(const [a,b] of T.segments){
      ctx.beginPath();ctx.moveTo(x(T.points[a]),y(T.points[a]));ctx.lineTo(x(T.points[b]),y(T.points[b]));ctx.stroke();
    }
    const choices=selected===null?[]:T.legal(board,selected,turn,captureOnly);
    points.forEach((btn,i)=>{
      const p=board[i],legal=choices.some(option=>option.to===i);
      btn.textContent=p===1?"B":p===-1?"C":legal?"•":"";
      btn.dataset.piece=p===1?"blue":p===-1?"coral":"empty";
      btn.dataset.legal=String(legal);
      btn.setAttribute("aria-pressed",String(i===selected));
      btn.setAttribute("aria-label",label(i)+(p?", "+sideName(p)+" coin":", vacant")+(legal?", legal destination":""));
    });
    stop.disabled=!captureOnly||end;
    const blue=board.filter(value=>value===1).length,coral=board.filter(value=>value===-1).length;
    status.textContent=message||sideName(turn)+" to move. Blue "+blue+", Coral "+coral+"."+
      (captureOnly?" Continue capturing with the same coin or end your turn.":selected===null?" Select a coin.":" Choose its destination.");
  }
  function endTurn(){
    const previous=turn;turn*=-1;selected=null;captureOnly=false;
    if(!T.hasTurn(board,turn)){end=true;draw(sideName(previous)+" wins. "+sideName(turn)+" has no legal move.");}
    else draw();
  }
  function activate(i){
    if(end)return;
    if(board[i]===turn&&!captureOnly){selected=i;draw();return;}
    if(selected===null)return;
    const next=T.move(board,selected,i,turn,captureOnly);
    if(!next){draw("Choose one of the highlighted destinations.");return;}
    board=next.board;selected=i;captureOnly=next.canContinue;
    if(!board.includes(-turn)){end=true;draw(sideName(turn)+" captures the last opposing coin and wins.");}
    else if(captureOnly)draw();
    else endTurn();
  }
  host.append(surface,controls,status);draw();
})();
