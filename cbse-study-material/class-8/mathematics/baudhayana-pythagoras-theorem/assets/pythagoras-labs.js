(() => {
  "use strict";
  const G=window.VyasaPythagoras;
  const colours=["#88c6e7","#8ed0bc","#f5c079"];
  const fmt=n=>Number(n.toFixed(4)).toString();
  const length=s=>{const [n,d]=G.number(s);return Number(n)/Number(d);};
  const fit=(ctx,items,box)=>{
    if (!ctx) return null;
    const all=items.flatMap(item=>item.points);
    const x=box?.[0]??Math.min(...all.map(p=>p[0])), y=box?.[1]??Math.min(...all.map(p=>p[1]));
    const xx=box?.[2]??Math.max(...all.map(p=>p[0])),yy=box?.[3]??Math.max(...all.map(p=>p[1]));
    const scale=Math.min(640/(xx-x||1),320/(yy-y||1));
    const at=([a,b])=>[400+(a-(xx+x)/2)*scale,210-(b-(yy+y)/2)*scale];
    ctx.setTransform(ctx.canvas.width/800,0,0,ctx.canvas.height/420,0,0);
    ctx.clearRect(0,0,800,420);
    for (const item of items) {
      const {points,fill,label}=item;
      ctx.beginPath();
      points.forEach((p,i)=>{ const [u,v]=at(p); if (i) ctx.lineTo(u,v); else ctx.moveTo(u,v); });
      if (points.length>2) ctx.closePath();
      if (fill) {ctx.fillStyle=fill;ctx.fill();}
      ctx.strokeStyle=item.stroke??"#173c56";ctx.lineWidth=item.width??2.8;ctx.stroke();
      if (label) {
        const [u,v]=at(points.reduce(([p,q],[a,b])=>[p+a/points.length,q+b/points.length],[0,0]));
        ctx.fillStyle="#102c45";ctx.font="bold 19px system-ui";ctx.textAlign="center";ctx.fillText(label,u,v-4);
      }
    }
    return {at,scale};
  };
  const shape=(points,fill,label,stroke,width)=>({points,fill,label,stroke,width});
  const right=(a,b)=>[shape([[0,0],[a,0],[0,b]],colours[0]),shape([[0,b*.15],[a*.15,b*.15],[a*.15,0]])];
  const rect=(a,b=a)=>[[0,0],[a,0],[a,b],[0,b]];
  const drawSquares=(a,b)=>[
    shape(G.externalSquare([0,0],[a,0]),colours[1],fmt(a*a)),
    shape(G.externalSquare([0,b],[0,0]),colours[2],fmt(b*b)),
    shape(G.externalSquare([a,0],[0,b]),colours[0],fmt(a*a+b*b)),...right(a,b)];
  function resultText(target,value){if(target.textContent!==value)target.textContent=value;}
  for (const lab of document.querySelectorAll("[data-lab]")) {
    const name=lab.dataset.lab, fields=Object.fromEntries([...lab.querySelectorAll("[data-val]")].map(e=>[e.dataset.val,e]));
    const output=lab.querySelector("[data-result]"), extra=lab.querySelector(".py-extra"), canvas=lab.querySelector("canvas");
    const ctx=canvas?.getContext("2d");
    const key="vyasa:class8:pythagoras:lab:"+name;
    const initial=Object.fromEntries(Object.entries(fields).map(([k,e])=>[k,e.value]));
    try {
      const saved=JSON.parse(localStorage.getItem(key));
      for(const k in initial)if(saved&&typeof saved[k]==="string"&&saved[k].length<44)fields[k].value=saved[k];
    }catch{}
    function remember(){
      const values=Object.fromEntries(Object.entries(fields).filter(([k])=>k!=="answer").map(([k,e])=>[k,e.value]));
      try{localStorage.setItem(key,JSON.stringify(values));}catch{}
    }
    function resize(){
      if(!canvas||!ctx)return;
      const width=canvas.getBoundingClientRect().width;
      if(width>0){
        const pixels=Math.round(Math.min(width* Math.min(window.devicePixelRatio||1,2),1500));
        if(canvas.width!==pixels){canvas.width=pixels;canvas.height=Math.round(pixels*420/800);draw();}
      }
    }
    const val=k=>fields[k]?.value??"0", num=k=>length(val(k)), set=(k,v)=>{fields[k].value=String(v);};
    const state={step:0,challenge:0,points:[],past:[],future:[],puzzle:0,reveal:null,proof:[],transform:null};
    function message(s){resultText(output,s);}
    function render(items,box){state.transform=fit(ctx,items,box);}
    function button(text,click){const b=document.createElement("button");b.type="button";b.textContent=text;b.addEventListener("click",click);return b;}
    const prime=[
      ["Assume √2 = m/n for positive integers m and n.","State the assumption first."],
      ["Square and multiply by n² to get m² = 2n².","The equation follows by squaring both sides."],
      ["The exponent of prime 2 in m² is even.","All prime exponents double in a square."],
      ["The exponent of prime 2 in 2n² is odd.","The extra factor of 2 makes the exponent odd."],
      ["Equal integers cannot give both parities.","This contradicts the assumed equality."],
      ["Conclude that √2 is irrational.","There is no such fraction."],
    ];
    const parity=[
      ["Assume √2 = m/n in lowest terms.","Lowest terms excludes a common factor greater than one."],
      ["Square and simplify to m² = 2n².","Multiply by n² after squaring."],
      ["m is even, since an odd square is odd.","The right side is even."],
      ["Substitute m = 2k to get n² = 2k².","Cancel the common factor of two."],
      ["n is even, contradicting lowest terms.","Both m and n would be divisible by 2."],
      ["Conclude that √2 is irrational.","The fraction assumption failed."],
    ];
    function proofBuilder(){
      const steps=val("mode")==="prime"?prime:parity;
      extra.replaceChildren();
      const completed=document.createElement("ol");
      state.proof.forEach(i=>{const item=document.createElement("li");item.textContent=steps[i][0];completed.append(item);});
      if(state.proof.length)extra.append(completed);
      for(const i of [2,4,0,5,1,3]){
        if(state.proof.includes(i))continue;
        extra.append(button(steps[i][0],()=>{
          if (i===state.proof.length){
            state.proof.push(i);proofBuilder();
            (extra.querySelector("button")??lab.querySelector("[data-act=reset]")).focus();
            message(steps[i][1]+(i===steps.length-1?" Proof complete.":""));
          } else message("Consider the last established statement. This step still needs an earlier result.");
        }));
      }
    }
    const boxes=["Red","Blue","Green"];
    function puzzle(reset=false){
      if(reset){state.puzzle=Math.random()<.5?0:1;state.reveal=null;}
      const contents=state.puzzle?[2,0,1]:[1,2,0];
      extra.replaceChildren();
      for(let i=0;i<3;i++){
        const b=button("Open "+boxes[i]+" box",()=>{state.reveal=i;puzzle();extra.querySelector("select").focus();});
        b.disabled=state.reveal!==null;extra.append(b);
      }
      const picks=boxes.map((colour,i)=>{
        const label=document.createElement("label"), select=document.createElement("select");
        label.append(colour+" label actually contains",select);
        for(let j=0;j<3;j++){ const option=new Option(boxes[j],String(j));option.disabled=i===j;select.add(option);}
        select.value="-1";extra.append(label);return select;
      });
      extra.append(button("Check colours",()=>{
        if(state.reveal===null)return message("Open one box first.");
        if(picks.every((s,i)=>s.value===String(contents[i])))message("Correct. Every colour is used once and every label is wrong.");
        else message("Try again. Keep the opened colour fixed and use each of the others once.");
      }),button("Reset puzzle",()=>{puzzle(true);extra.querySelector("button").focus();}));
      message(state.reveal===null?"Choose any one box to open.":("The "+boxes[state.reveal]+" box contains "+boxes[contents[state.reveal]].toLowerCase()+"."));
    }
    function grid(){
      const mode=val("mode"), step=num("round"),a=num("a"),b=num("b");
      if (mode!=="free"){
        const poly=mode==="square"?rect(a):[[0,0],[a,0],[0,b]];
        const items=[shape(poly.slice(0,Math.max(2,step+1)),step>=poly.length-1?colours[0]:null)];
        if(step>0)items.push(shape([[0,b*.10],[a*.10,b*.10],[a*.10,0]]));
        render(items,[-2,-2,a+2,(mode==="square"?a:b)+2]);
        message(["Draw the first segment with the ruler.","Erect a perpendicular at one endpoint using the set square.","Mark the equal leg for a square or the specified triangle height.","Connect the vertices and check adjacent angles.","Measure the finished figure."][step]);
        return;
      }
      const z=num("zoom"), pan=num("pan"), bounds=[-10/z+pan,-6/z,10/z+pan,6/z],items=[];
      for(let x=Math.ceil(bounds[0]);x<=bounds[2];x++)items.push(shape([[x,bounds[1]],[x,bounds[3]]],null,null,"#c5dcec",1));
      for(let y=Math.ceil(bounds[1]);y<=bounds[3];y++)items.push(shape([[bounds[0],y],[bounds[2],y]],null,null,"#c5dcec",1));
      const pts=state.points;
      if(pts.length)items.push(...pts.map(([x,y])=>shape([[x-.06,y],[x+.06,y]],null,null,"#163351",5)));
      const tool=val("tool"), p=pts.at(-2),q=pts.at(-1);
      let detail="";
      if(p&&q){
        const dx=q[0]-p[0],dy=q[1]-p[1],dist=Math.hypot(dx,dy);
        items.push(shape([p,q],null,fmt(dist)));
        if(tool==="set")items.push(shape([p,[p[0]-dy,p[1]+dx]],null,"90°"));
        if(tool==="compass"&&dist>0)items.push(shape(Array.from({length:48},(_,i)=>[p[0]+dist*Math.cos(i*Math.PI/24),p[1]+dist*Math.sin(i*Math.PI/24)])));
        if(tool==="protractor"&&pts.length>2){
          const o=pts.at(-3),u=[o[0]-p[0],o[1]-p[1]],v=[dx,dy],d=Math.hypot(...u)*dist;
          if(d)detail="Angle: "+fmt(Math.acos(Math.max(-1,Math.min(1,(u[0]*dx+u[1]*dy)/d)))*180/Math.PI)+"°.";
          items.push(shape([o,p,q],null,null,"#875814"));
        }
        detail ||= "Last segment length: "+fmt(dist)+".";
      }
      render(items,bounds);
      message(pts.length+" points. "+detail+" Use two points for a ruler line or compass radius and three for an angle.");
    }
    function draw() {
      try {
        for(const e of lab.querySelectorAll("[data-value]"))e.textContent=val(e.dataset.value);
        if(name==="colours"||name==="irrationality")return;
        const a=num("a"),b=fields.b?num("b"):a, p=num("p")/100, round=num("round"),mode=val("mode");
        if(name==="doubling"){
          const side=a*Math.SQRT2**round, outline=rect(a), next=G.externalSquare([a,0],[0,a]);
          const pieces=round?[shape(next,colours[1]),shape([[0,0],[a,a]]),shape([[0,a],[a,0]])]:[];
          if(round>1){
            let v=next;
            for(let k=2;k<=round;k++){v=G.externalSquare(v[0],v[2]);pieces.unshift(shape(v,colours[k%3]));}
          }
          render([...pieces,shape(outline,colours[0]),shape([[a,0],[0,a]])]);
          message("Original area "+a*a+" · Stage "+round+" area "+a*a*2**round+" · Side "+fmt(side)+" · Area ratio "+2**round+":1. The diagonal becomes the next side.");
        } else if(name==="halving"){
          const center=[[a/2,0],[a,a/2],[a/2,a],[0,a/2]], pieces=[shape(rect(a),colours[0])];
          for(let i=0;i<round;i++){
            const [x,y]=center[i];pieces.push(shape([[x-.09,y],[x+.09,y]],null,null,"#aa6021",8));
          }
          if(round===4){
            let v=rect(a);
            for(let j=0;j<num("n");j++){v=v.map((u,k)=>[(u[0]+v[(k+1)%4][0])/2,(u[1]+v[(k+1)%4][1])/2]);pieces.push(shape(v,colours[(j+1)%3]));}
          }
          render(pieces);
          const n=num("n"),area=a*a/2**n;
          message("Midpoints marked: "+round+" of 4. First cut removes four areas of "+fmt(a*a/8)+". After "+n+" halving(s): area "+fmt(area)+", side "+fmt(Math.sqrt(area))+". Each corner is 90°.");
        } else if(name==="construction")grid();
        else if(name==="isosceles"){
          render(mode==="triangle"?right(a,a):drawSquares(a,a));
          message("Angles 45°, 45°, 90°. Hypotenuse "+a+"√2 ≈ "+fmt(a*Math.SQRT2)+". Area "+fmt(a*a/2)+". Perimeter "+(2*a)+" + "+a+"√2 ≈ "+fmt(a*(2+Math.SQRT2))+".");
        } else if(name==="roots"){
          if(!(a>=0&&b>a&&b<10))throw new RangeError("Enter two increasing non-negative bounds below 10.");
          const root=Math.sqrt(2), x=Math.min(a,root), y=Math.max(b,root);
          render([shape([[x,0],[y,0]]),...[[a,"lower"],[root,"√2"],[b,"upper"]].map(([n,t])=>shape([[n,-.014],[n,.014]],null,t))],[x, -.1, y,.1]);
          message(val("a")+"² = "+fmt(a*a)+". "+val("b")+"² = "+fmt(b*b)+". "+(a<root&&root<b?"This interval contains √2.":"This interval does not bracket √2.")+" Current approximation "+root.toFixed(8)+".");
        } else if(name==="combining"||(name==="proof"&&mode==="textbook")){
          const low=Math.min(a,b), high=Math.max(a,b);
          const shapes=G.dissection(low,high,p);
          if(name==="combining"){
            for(const i of [1,2]){
              const piece=placement.pieces[i];
              if(!placement.active){piece.x=(i===1?low:-high)*p;piece.y=(i===1?high:low)*p;piece.angle=0;}
            }
            const source=G.dissection(low,high,0);
            const target=G.dissection(low,high,1);
            for(const i of [1,2]){
              const piece=placement.pieces[i], vertices=source[i];
              const [cx,cy]=vertices.reduce(([x,y],[u,v])=>[x+u/3,y+v/3],[0,0]);
              const angle=piece.angle*Math.PI/180,c=Math.cos(angle),k=Math.sin(angle);
              shapes[i]=vertices.map(([x,y])=>[cx+c*(x-cx)-k*(y-cy)+piece.x,cy+k*(x-cx)+c*(y-cy)+piece.y]);
            }
            placement.shapes=shapes;
            const drawItems=shapes.map((v,j)=>shape(v,colours[j]));
            if(placement.active){
              drawItems.unshift(...[1,2].map(i=>shape(target[i],null,null,"#526c82",1.5)));
              const placed=[1,2].every(i=>shapes[i].every(([x,y],k)=>Math.hypot(x-target[i][k][0],y-target[i][k][1])<1e-5));
              render(drawItems,[-.8,-.8,a+b+.8,a+b+.8]);
              message(placed?"The two rigid pieces fit. Combined area "+(a*a+b*b)+".":"Move both pieces into the two guide outlines. Choose a triangle, then drag it or use the arrow buttons. Rotate a piece back into alignment before fitting it.");
              return;
            }
          }
          render(shapes.map((v,i)=>shape(v,colours[i])),[-.8,-.8,a+b+.8,a+b+.8]);
          message("Areas "+a*a+" + "+b*b+" = "+(a*a+b*b)+". Square side "+G.radical(G.addSquares(a,b))+". Rearrangement "+Math.round(p*100)+"%. "+(p===1?"Four equal hypotenuses and four right angles form the new square.":"Use the slider or animate the pieces."));
        } else if(name==="proof"){
          if(mode==="squares")render(drawSquares(a,b));
          else{
            const L=a+b,inner=[[a,0],[L,a],[b,L],[0,b]],outer=rect(L);
            render([shape(outer,colours[2]),shape(inner,colours[0],String(a*a+b*b)),
              ...outer.slice(0,round).map((v,i)=>shape([v,inner[i],inner[(i+3)%4]],colours[1]))]);
          }
          const sequence=["Build a square of side a+b.","Place the first right triangle at a corner.","Place the second congruent triangle.","Adjacent acute angles sum to 90°, so the inner figure is a square.","Subtract 4 × ab/2 from (a+b)² to obtain c² = a²+b²."];
          message((mode==="squares"?"The areas of the leg squares are "+a*a+" and "+b*b+".":sequence[round])+" Hypotenuse square area "+(a*a+b*b)+".");
        } else if(name==="missing-side"){
          const s=G.addSquares(val("a"),val("b"),mode!=="hyp"), size=Math.sqrt(Number(s[0])/Number(s[1]));
          render(mode==="hyp"?right(a,b):mode==="leg"?right(size,b):right(b,size));
          message((mode==="hyp"?"c² = ":"leg² = ")+val("a")+"² "+(mode==="hyp"?"+":"−")+" "+val("b")+"² = "+s[0]+(s[1]===1n?"":"/"+s[1])+". Length = "+G.radical(s)+" ≈ "+fmt(size)+". Check: "+(mode==="hyp"?fmt(a*a)+" + "+fmt(b*b)+" = "+fmt(size*size):fmt(size*size)+" + "+fmt(b*b)+" = "+fmt(a*a))+".");
        } else if(name==="triples"){
          const t=G.triple([val("a"),val("b"),val("c")]);
          render(right(Number(t.n[0]),Number(t.n[1])));
          message(t.squares[0]+" + "+t.squares[1]+" "+(t.valid?"= ":"≠ ")+t.squares[2]+". HCF "+t.g+". "+(t.valid?(t.g===1n?"Primitive triple.":"Scaled triple. Primitive form ("+t.reduced.join(", ")+")."):"These lengths do not satisfy the triple equation."));
        } else if(name==="fermat"){
          if(!["a","b","c"].every(k=>/^[1-9]\d{0,5}$/.test(val(k))))throw new RangeError("Use positive integers up to 999,999.");
          const [x,y,z]=["a","b","c"].map(k=>BigInt(val(k))**BigInt(num("n")));
          message(x+" + "+y+" "+(x+y===z?"= ":"≠ ")+z+". "+(num("n")===2?"The tested case is a comparison of squares.":"Fermat’s Last Theorem rules out all positive integer solutions for this exponent."));
        } else if(name==="architecture"||name==="figures"){
          if(mode==="square"||mode==="rect"||mode==="room"){
            const height=mode==="square"?a:b;
            render([shape(rect(a,height),colours[1]),shape([[0,0],[a,height]],null,"diagonal")]);
            message("Rectangle "+a+" × "+height+". Area "+a*height+". Diagonal "+G.radical(G.addSquares(a,height))+".");
          } else if(mode==="rhombus"){
            render([shape([[-a,0],[0,b],[a,0],[0,-b]],colours[2]),shape([[-a,0],[a,0]]),shape([[0,-b],[0,b]])]);
            message("Full diagonals "+2*a+" and "+2*b+". Area "+2*a*b+". Side "+G.radical(G.addSquares(a,b))+".");
          } else if(mode==="grid"){
            render([shape([[0,0],[a,b],[a-b,a+b],[-b,a]],colours[0]),shape([[0,0],[a,0],[a,b]])]);
            message("Rotate ("+a+", "+b+") to (−"+b+", "+a+"). Area "+(a*a+b*b)+".");
          } else {
            const height=mode==="equi"?Math.sqrt(3)*a:b;
            render([shape([[-a,0],[a,0],[0,height]],colours[2]),shape([[0,0],[0,height]],null,"height")]);
            message("Base "+2*a+". Height "+fmt(height)+". Sloping side "+fmt(Math.hypot(a,height))+". Area "+fmt(a*height)+".");
          }
        } else if(name==="lotus"){
          const stem=a+b, end=Math.acos(a/stem), theta=p*end,x=stem*Math.sin(theta),y=-a+stem*Math.cos(theta),s=Math.sqrt(stem*stem-a*a);
          render([shape([[-1,-a],[s+1,-a],[s+1,0],[-1,0]],"#9bd4e5"),shape([[0,-a],[0,b]],null,null,"#758b86"),shape([[0,-a],[x,y]],null,null,"#176044",5),shape([[x-.18,y],[x,y+.24],[x+.18,y]],"#df81aa")],[-1,-a-.5,s+1,b+.5]);
          message("Fixed stem length "+stem+". Tip displacement now "+fmt(x)+". At the surface, drift = "+fmt(s)+". Depth "+a+" and exposed height "+b+".");
        } else if(name==="master"){
          const legA=mode==="challenge"?a+state.challenge:a,legB=mode==="challenge"?b+2*state.challenge:b;
          render(right(legA,legB));
          message(mode==="free"?"Hypotenuse "+G.radical(G.addSquares(legA,legB))+".":"Find the exact hypotenuse for legs "+legA+" and "+legB+".");
        }
      } catch (error) {
        ctx?.clearRect(0,0,800,420);
        message(error.message);
      }
    }
    function plot(x,y){
      if(!Number.isFinite(x)||!Number.isFinite(y))return message("Enter finite grid coordinates.");
      if(val("snap")==="on"){x=Math.round(x);y=Math.round(y);}
      state.past.push(state.points);
      state.points=val("tool")==="eraser"?state.points.filter(([a,b])=>Math.hypot(a-x,b-y)>.45):[...state.points,[x,y]];
      state.future=[];
      draw();
    }
    let timer=0;
    const placement={active:false,piece:1,pieces:[null,{x:0,y:0,angle:0},{x:0,y:0,angle:0}],drag:null};
    function manuallyPlace(x,y,angle){
      const piece=placement.pieces[placement.piece];
      piece.x+=x;piece.y+=y;piece.angle=(piece.angle+angle+360)%360;
      placement.active=true;draw();
    }
    function pointIn(point,polygon){
      let hasPositive=false,hasNegative=false;
      for(let i=0;i<polygon.length;i++){
        const a=polygon[i],b=polygon[(i+1)%polygon.length];
        const cross=(b[0]-a[0])*(point[1]-a[1])-(b[1]-a[1])*(point[0]-a[0]);
        hasPositive||=cross>1e-7;hasNegative||=cross< -1e-7;
      }
      return !(hasPositive&&hasNegative);
    }
    if(name==="combining"&&canvas){
      const controls=lab.querySelector(".py-controls");
      const select=document.createElement("select");
      const label=document.createElement("label");
      label.textContent="Piece to move";label.append(select);
      select.add(new Option("Blue triangle","1"));select.add(new Option("Green triangle","2"));
      select.addEventListener("input",()=>{placement.piece=Number(select.value);placement.active=true;draw();});
      const directions=[["Left",-1,0,0],["Right",1,0,0],["Up",0,1,0],["Down",0,-1,0],["Rotate 90°",0,0,90]];
      controls.append(label,...directions.map(([text,x,y,r])=>button(text,()=>manuallyPlace(x,y,r))));
      canvas.classList.add("py-piece-canvas");
      const at=event=>{
        const box=canvas.getBoundingClientRect(), {at,scale}=state.transform,[x,y]=at([0,0]);
        return [((event.clientX-box.left)*800/box.width-x)/scale,(y-(event.clientY-box.top)*420/box.height)/scale];
      };
      canvas.addEventListener("pointerdown",event=>{
        if(!state.transform||!placement.shapes)return;
        const point=at(event);
        const touched=[2,1].find(i=>pointIn(point,placement.shapes[i]));
        if(!touched)return;
        cancelAnimationFrame(timer);
        placement.piece=touched;select.value=touched;placement.active=true;
        const piece=placement.pieces[touched];
        placement.drag={start:point,x:piece.x,y:piece.y};
        canvas.setPointerCapture(event.pointerId);
        event.preventDefault();
      });
      canvas.addEventListener("pointermove",event=>{
        if(!placement.drag)return;
        const {start,x,y}=placement.drag,point=at(event),piece=placement.pieces[placement.piece];
        piece.x=x+point[0]-start[0];piece.y=y+point[1]-start[1];draw();
      });
      const finish=()=>{
        if(!placement.drag)return;
        placement.drag=null;
        const a=Math.min(num("a"),num("b")),b=Math.max(num("a"),num("b"));
        const [x,y]=placement.piece===1?[a,b]:[-b,a],piece=placement.pieces[placement.piece];
        if(Math.hypot(piece.x-x,piece.y-y)<.6&&piece.angle===0){piece.x=x;piece.y=y;}
        draw();
      };
      canvas.addEventListener("pointerup",finish);
      canvas.addEventListener("pointercancel",finish);
    }
    function animate(){
      cancelAnimationFrame(timer);placement.active=false;
      if(matchMedia("(prefers-reduced-motion: reduce)").matches){set("p",100);draw();return;}
      const start=performance.now();
      const tick=t=>{
        const progress=Math.min(1,(t-start)/1450); set("p",Math.round(progress*100));draw();
        if(progress<1)timer=requestAnimationFrame(tick);
      };
      timer=requestAnimationFrame(tick);
    }
    for(const e of Object.values(fields))e.addEventListener("input",()=>{
      cancelAnimationFrame(timer);
      if(name==="combining")placement.active=false;
      if(name==="irrationality"){state.proof=[];proofBuilder();message("Select the initial assumption.");}
      else if(e!==fields.answer){draw();remember();}
    });
    if(name==="construction")canvas?.addEventListener("pointerup",event=>{
      if(val("mode")!=="free"||!state.transform)return;
      const rect=canvas.getBoundingClientRect(), {at,scale}=state.transform,[x,y]=at([0,0]);
      plot(((event.clientX-rect.left)*800/rect.width-x)/scale,(y-(event.clientY-rect.top)*420/rect.height)/scale);
    });
    for(const b of lab.querySelectorAll("[data-act]"))b.addEventListener("click",()=>{
      try{
        switch(b.dataset.act){
          case "plot": set("mode","free");plot(num("x"),num("y"));return;
          case "undo": if(state.past.length){state.future.push(state.points);state.points=state.past.pop();}break;
          case "redo": if(state.future.length){state.past.push(state.points);state.points=state.future.pop();}break;
          case "reset": state.points=[];state.past=[];state.future=[];state.proof=[];if(name==="irrationality"){proofBuilder();message("Select the initial assumption.");}break;
          case "animate": animate();return;
          case "next": if(name==="master"){state.challenge++;set("answer","");}else set("round",(num("round")+1)%5);break;
          case "refine":{
            const places=Math.min(9,Math.max(...["a","b"].map(k=>val(k).split(".")[1]?.length??0))+1),scale=10**places;
            const low=Math.floor(Math.SQRT2*scale);set("a",(low/scale).toFixed(places));set("b",((low+1)/scale).toFixed(places));
            break;
          }
          case "odd": G.odd(val("odd")).forEach((n,i)=>set("abc"[i],n));break;
          case "scale":{
            const k=val("scale");
            if(!/^[1-9]\d{0,3}$/.test(k))throw new RangeError("Choose a positive whole-number scale factor up to 9,999.");
            const n=G.triple(["a","b","c"].map(val)).n.map(x=>x*BigInt(k));
            G.triple(n);n.forEach((x,i)=>set("abc"[i],x));break;
          }
          case "search":{
            const e=num("n");const lookup=new Map(Array.from({length:30},(_,i)=>[BigInt(i+1)**BigInt(e),i+1]));let hits=0;
            for(const [x,a] of lookup)for(const [y,b] of lookup)if(a<=b&&lookup.has(x+y))hits++;
            message(hits+" sorted solutions with 1 ≤ a ≤ b < c ≤ 30 for exponent "+e+". A finite search only checks this range.");return;
          }
          case "depth":{
            const [n,d]=G.exactDepth(val("h"),val("s"));message("d = (s²−h²)/(2h) = "+n+(d===1n?"":"/"+d)+" units.");return;
          }
          case "hint":message("Square both perpendicular legs, add, and take the positive root.");return;
          case "check":{
            const mode=val("mode"), i=mode==="challenge"?state.challenge:0,x=num("a")+i,y=num("b")+2*i, expected=G.radical(G.addSquares(x,y));
            message(G.equivalent(val("answer"),expected)?"Correct. The exact length is "+expected+".":"Check the sum of the leg squares before taking the root.");return;
          }
        }
        draw();remember();
      }catch(error){message(error.message);}
    });
    if(name==="colours")puzzle(true);
    else if(name==="irrationality"){proofBuilder();message("Select the initial assumption.");}
    else {
      if(name!=="construction"){
        lab.querySelector(".py-controls").append(button("Reset experiment",()=>{
          cancelAnimationFrame(timer);
          for(const k in initial)set(k,initial[k]);
          state.challenge=0;placement.active=false;draw();remember();
        }));
      }
      if(canvas&&typeof ResizeObserver==="function")new ResizeObserver(resize).observe(canvas);
      draw();
    }
  }
})();
