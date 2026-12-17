(function () {
  'use strict';
  const Q=window.VyasaFractionChapter;
  const {F,format,compare,zero,one}=Q;
  const palette={ink:'#183448',back:'#eff8f8',white:'#fff',blue:'#9bc9f7',amber:'#ffd283',teal:'#68b9aa',dark:'#22796f'};
  const styles=[palette.teal,palette.blue,palette.amber];
  function draw(canvas,model){
    const c=canvas.getContext('2d');
    if(!c)return;
    const W=canvas.width,H=canvas.height;
    c.fillStyle=palette.back;c.fillRect(0,0,W,H);
    c.lineWidth=2;c.lineJoin='round';
    function rect(x,y,w,h,fill){
      if(w<=0||h<=0)return;
      c.fillStyle=fill;c.fillRect(x,y,w,h);c.strokeStyle=palette.ink;c.strokeRect(x,y,w,h);
    }
    function text(x,y,t,size=17,align='left'){
      c.fillStyle=palette.ink;c.font='600 '+size+'px system-ui';c.textAlign=align;c.fillText(t,x,y);
    }
    function line(x,y,x2,y2,color=palette.ink){
      c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
    }
    function boundedTotal(items){
      const max=items.reduce((m,x)=>compare(x,m)>0?x:m,one);
      const wholes=(max.n+max.d-1n)/max.d;
      return wholes>12n?12:Number(wholes);
    }
    function bars(items){
      const max=boundedTotal(items.map(x=>x.value)), left=45, width=W-90;
      const height=(H-32)/items.length;
      items.forEach(({label,value},i)=>{
        const top=28+i*height;
        text(left,top,label+' · '+format(value));
        if(value.n<0n || compare(value,F(BigInt(max)))>0){
          text(left,top+32,'The exact value is shown in the calculation.',14);
          return;
        }
        const size=width/max;
        for(let unit=0;unit<max;unit++){
          const x=left+unit*size, filled=Q.sub(value,F(BigInt(unit)));
          const shown=compare(filled,zero)<=0?zero:compare(filled,one)>0?one:filled;
          rect(x,top+14,size,27,palette.white);
          rect(x,top+14,size*Number(shown.n)/Number(shown.d),27,styles[i%styles.length]);
          if(value.d<=18n){
            for(let k=1;k<Number(value.d);k++)line(x+k*size/Number(value.d),top+14,x+k*size/Number(value.d),top+41,'#78939c');
          }
          text(x+size/2,top+59,'Whole '+(unit+1),max>7?10:13,'center');
        }
      });
    }
    if(model.kind==='grid'){
      const {a,b}=model;
      const info=Q.overlap(a,b);
      const n=Number(info.columns), m=Number(info.rows);
      if(n>30||m>30){bars([{value:info.product,label:'Overlap'}]);return;}
      const left=(W-255)/2, top=40, stepX=255/n,stepY=255/m;
      for(let row=0;row<m;row++)for(let col=0;col<n;col++){
        const selectedX=col<Number(a.n),selectedY=row<Number(b.n);
        const x=left+col*stepX,y=top+row*stepY;
        rect(x,y,stepX,stepY,selectedX&&selectedY?palette.teal:selectedX?palette.blue:selectedY?palette.amber:palette.white);
        if(selectedX&&selectedY && stepX>15 && stepY>15)line(x+4,y+stepY-4,x+stepX-4,y+4,palette.dark);
      }
      text(W/2,22,format(a)+' of the columns × '+format(b)+' of the rows',16,'center');
      text(W/2,321,info.selected+' selected cells out of '+(info.columns*info.rows),16,'center');
    }else if(model.kind==='circle'){
      const total=boundedTotal([model.value]),left=50,spacing=(W-2*left)/total;
      if(model.value.n<0n||compare(model.value,F(BigInt(total)))>0){bars([{value:model.value,label:'Value'}]);return;}
      for(let i=0;i<total;i++){
        const centre=left+spacing*(i+.5),radius=Math.min(115,spacing*.43), value=Q.sub(model.value,F(BigInt(i)));
        c.fillStyle=palette.white;c.beginPath();c.arc(centre,155,radius,0,Math.PI*2);c.fill();
        const part=compare(value,zero)<=0?zero:compare(value,one)>0?one:value;
        const angle=Math.PI*2*Number(part.n)/Number(part.d);
        if(angle>0){
          c.fillStyle=styles[i%styles.length];c.beginPath();c.moveTo(centre,155);c.arc(centre,155,radius,-Math.PI/2,-Math.PI/2+angle);c.closePath();c.fill();
        }
        c.strokeStyle=palette.ink;c.beginPath();c.arc(centre,155,radius,0,Math.PI*2);c.stroke();
        if(model.value.d<=20n && model.value.d>1n)for(let j=0;j<Number(model.value.d);j++){
          const ray=(2*Math.PI*j/Number(model.value.d))-Math.PI/2;
          line(centre,155,centre+radius*Math.cos(ray),155+radius*Math.sin(ray),'#617f8d');
        }
        text(centre,310,'Whole '+(i+1),16,'center');
      }
    }else if(model.kind==='line'){
      const {jump,count}=model,end=Q.mul(jump,F(BigInt(count)));
      const left=55,right=W-45,max=boundedTotal([end]);
      if(compare(end,F(BigInt(max)))>0){bars([{value:end,label:'Endpoint'}]);return;}
      const pixels=(right-left)/max;
      line(left,186,right,186);
      for(let i=0;i<=max;i++){
        line(left+i*pixels,177,left+i*pixels,195);text(left+i*pixels,221,i,15,'center');
      }
      for(let k=0;k<count;k++){
        const x=left+pixels*k*Number(jump.n)/Number(jump.d),w=pixels*Number(jump.n)/Number(jump.d);
        c.strokeStyle=palette.dark;c.beginPath();c.moveTo(x,182);c.quadraticCurveTo(x+w/2,92,x+w,182);c.stroke();
      }
      text(W/2,66,count+' equal jumps of '+format(jump)+' · endpoint '+format(end),18,'center');
    }else if(model.kind==='branch'){
      const rows=model.rows;
      text(W/2,42,'Reference whole',19,'center');
      rect(W/2-44,63,88,44,palette.blue);
      rows.forEach(({value,label},i)=>{
        const x=(i+1)*W/(rows.length+1);
        line(W/2,107,x,200);
        rect(x-55,200,110,52,styles[i%styles.length]);
        text(x,234,format(value),20,'center');
        text(x,279,label,14,'center');
      });
    }else if(model.kind==='tank'){
      const max=boundedTotal(model.items.map(x=>x.value));
      const r=(W-80)/model.items.length;
      model.items.forEach(({value,label},i)=>{
        const x=40+i*r+r/2,left=x-Math.min(55,r*.38),top=43, width=Math.min(110,r*.76),height=228;
        rect(left,top,width,height,palette.white);
        const fill=Math.min(1,Math.max(0,Number(value.n)/Number(value.d)/max));
        rect(left,top+height*(1-fill),width,height*fill,styles[i%styles.length]);
        for(let n=1;n<max;n++)line(left,top+height*n/max,left+width,top+height*n/max,'#58737c');
        text(x,298,label,15,'center');
        text(x,323,format(value),16,'center');
      });
    }else {
      bars(model.items);
    }
  }
  window.VyasaFractionModels={draw};
})();
