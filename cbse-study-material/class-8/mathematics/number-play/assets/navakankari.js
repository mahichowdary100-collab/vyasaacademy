((root)=>{
  'use strict';
  const lines=[];
  const edges=Array.from({length:24},()=>new Set());
  const join=(a,b)=>{edges[a].add(b);edges[b].add(a);};
  for(let ring=0;ring<3;ring++){
    const base=ring*8;
    for(let i=0;i<8;i++) join(base+i,base+(i+1)%8);
    for(let i=0;i<8;i+=2) lines.push([base+i,base+i+1,base+(i+2)%8]);
  }
  for(let i=1;i<8;i+=2){
    join(i,i+8);join(i+8,i+16);
    lines.push([i,i+8,i+16]);
  }
  const coords=[];
  for(let ring=0;ring<3;ring++){
    const low=4+14*ring,high=96-14*ring;
    coords.push([low,low],[50,low],[high,low],[high,50],[high,high],[50,high],[low,high],[low,50]);
  }
  function start(){return {board:Array(24).fill(0),remaining:[0,9,9],turn:1,capture:false,winner:0};}
  function mills(board,pos,player){return lines.some(row=>row.includes(pos)&&row.every(k=>board[k]===player));}
  function removable(game,pos){
    const enemy=3-game.turn;
    return game.board[pos]===enemy && !mills(game.board,pos,enemy);
  }
  function possible(game,player){
    if(game.remaining[player]>0)return game.board.includes(0);
    return game.board.some((owner,i)=>owner===player && [...edges[i]].some(j=>game.board[j]===0));
  }
  function next(game){
    game.turn=3-game.turn;
    game.capture=false;
    const playersPlaced=game.remaining[1]+game.remaining[2]===0;
    if(playersPlaced&&(game.board.filter(p=>p===game.turn).length<3||!possible(game,game.turn))) game.winner=3-game.turn;
  }
  function move(game,to,from){
    if(!Number.isInteger(to)||to<0||to>=24||game.winner) return null;
    const state={...game,board:[...game.board],remaining:[...game.remaining]};
    const player=state.turn;
    if(state.capture){
      if(!removable(state,to))return null;
      state.board[to]=0;
      next(state);
      return state;
    }
    if(state.board[to])return null;
    if(state.remaining[player]>0)state.remaining[player]--;
    else{
      if(!Number.isInteger(from)||state.board[from]!==player||!edges[from].has(to)) return null;
      state.board[from]=0;
    }
    state.board[to]=player;
    if(mills(state.board,to,player)&&state.board.some((_,i)=>removable(state,i)))state.capture=true;
    else next(state);
    return state;
  }
  const model={start,move,mills,removable,possible,edges:[...edges].map(s=>[...s]),lines,coords};
  if(typeof module!=='undefined'&&module.exports){
    module.exports=model;
    return;
  }
  const host=root.document.querySelector('[data-navakankari]');
  if(!host)return;
  const status=host.querySelector('[data-board-status]');
  const board=host.querySelector('[data-board]');
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=520;
  canvas.setAttribute('aria-hidden','true');
  board.append(canvas);
  const ctx=canvas.getContext('2d');
  if(ctx){
    ctx.fillStyle='#f5eee2';
    ctx.fillRect(0,0,520,520);
    ctx.strokeStyle='#695442';
    ctx.lineWidth=3;
    for(let i=0;i<24;i++){
      for(const j of edges[i]){
        if(j<i)continue;
        ctx.beginPath();ctx.moveTo(coords[i][0]*5.2,coords[i][1]*5.2);
        ctx.lineTo(coords[j][0]*5.2,coords[j][1]*5.2);ctx.stroke();
      }
    }
  }
  const buttons=coords.map(([x,y],i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.style.left=x+'%';
    b.style.top=y+'%';
    b.addEventListener('click',()=>act(i));
    board.append(b);
    return b;
  });
  let game=start(),selected=null;
  const name=player=>player===1?'Blue':'Gold';

  function render(message=''){
    let step;
    if(game.winner) step=name(game.winner)+' wins.';
    else if(game.capture) step=name(game.turn)+', remove an opposing pawn outside a completed row of three.';
    else if(game.remaining[game.turn]) step=name(game.turn)+', place a pawn. Remaining: '+game.remaining[game.turn]+'.';
    else if(selected!==null) step=name(game.turn)+', select an adjacent empty point.';
    else step=name(game.turn)+', select one of your pawns.';
    status.textContent=message?message+' '+step:step;
    buttons.forEach((b,i)=>{
      const player=game.board[i];
      b.dataset.player=player;
      b.setAttribute('aria-label','Point '+(i+1)+', '+(player?name(player)+' pawn':'empty'));
      b.setAttribute('aria-pressed',String(i===selected));
      b.disabled=Boolean(game.winner);
    });
  }
  function act(i){
    if(!game.capture&&!game.remaining[game.turn]&&game.board[i]===game.turn){
      selected=i===selected?null:i;
      render();
      return;
    }
    const moved=move(game,i,selected);
    if(!moved){
      render(game.capture?'That pawn cannot be removed.':'That point is unavailable for this move.');
      return;
    }
    game=moved;
    selected=null;
    render();
  }
  host.querySelector('[data-new-board]').addEventListener('click',()=>{
    game=start();selected=null;render();buttons[0].focus();
  });
  render();
})(globalThis);
