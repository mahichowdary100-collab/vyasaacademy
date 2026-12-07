(() => {
  "use strict";
  const root=document.querySelector("#mirror-maze");
  if(!root)return;
  const form=root.querySelector("form"),result=root.querySelector("[data-maze-result]"),canvas=root.querySelector("canvas");
  const value=name=>Number(form.elements.namedItem(name).value);
  function update(action=""){
    const upper=value("upper"),lower=value("lower");
    const path=window.OpticsGeometry.periscope(upper,lower);
    result.textContent="Upper "+upper+"°, lower "+lower+"°. "+(action==="hint"?"A 45° mirror turns the model ray through 90° at the first bend.":path.reached?"Beam reached the exit. Maze complete.":"Beam has not reached the exit. Keep both reflection points aligned.");
    const width=canvas.clientWidth;
    if(!width)return;
    const height=230,dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=width*dpr;canvas.height=height*dpr;canvas.style.height=height+"px";
    const c=canvas.getContext("2d");
    if(!c)return;
    c.scale(dpr,dpr);c.fillStyle="#edf6fc";c.fillRect(0,0,width,height);
    const size=Math.min(width*.14,height*.155),point=([x,y])=>[width*.5+x*size,40+y*size];
    function line(start,end,colour,weight){
      c.beginPath();c.moveTo(...point(start));c.lineTo(...point(end));c.strokeStyle=colour;c.lineWidth=weight;c.stroke();
    }
    for(const [y,a] of [[0,upper],[4,lower]]){
      const r=a*Math.PI/180,u=.65*Math.cos(r),v=.65*Math.sin(r);
      line([-u,y-v],[u,y+v],"#365d81",5);
    }
    path.points.slice(1).forEach((vertex,i)=>line(path.points[i],vertex,"#ae650c",3));
    const [x,y]=point([2,4]);c.fillStyle=path.reached?"#117d61":"#77529a";c.fillRect(x-3,y-9,7,18);
    c.font="600 13px system-ui";c.textAlign="center";c.fillText("Exit",x,y+29);
  }
  form.addEventListener("submit",event=>event.preventDefault());
  form.addEventListener("input",()=>update());
  form.querySelector("[data-maze-check]").addEventListener("click",()=>update("check"));
  form.querySelector("[data-maze-hint]").addEventListener("click",()=>update("hint"));
  if("ResizeObserver" in window)new ResizeObserver(()=>update()).observe(root);
  update();
})();
