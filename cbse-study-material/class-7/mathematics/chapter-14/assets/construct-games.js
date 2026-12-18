(() => {
  "use strict";
  const root = document.querySelector("[data-construct-games]");
  if (!root || !window.TilesMath) return;
  const M = window.TilesMath;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-construct-stage]");
  const summary = root.querySelector("[data-construct-summary]");
  const notebook = "vyasa:class7:construct-games";
  const titles = {
    compass: "Compass Workshop", arches: "Arch Architect", honey: "Honeycomb Builder",
    tangram: "Tangram Studio", domino: "Domino Detective", bot: "Beat the Geometry Bot"
  };
  let records = {};
  try { records = JSON.parse(localStorage.getItem(notebook)) || {}; } catch {}
  let clock;
  const node = (tag, text = "", props = {}) => Object.assign(document.createElement(tag), {textContent: text, ...props});
  function action(label, activate) {
    const button = node("button", label, {type:"button"});
    button.addEventListener("click", activate);
    return button;
  }
  function update() {
    const count = Object.keys(records).length;
    summary.textContent = count + " / 60 missions complete";
    for (const card of gallery.querySelectorAll("[data-world]")) {
      const count = Object.keys(records).filter(id => id.startsWith(card.dataset.world + "-")).length;
      card.querySelector("[data-world-progress]").textContent = count + " / 10 missions";
    }
  }
  function library() {
    clearInterval(clock);
    stage.hidden = true;
    stage.replaceChildren();
    gallery.hidden = false;
    update();
  }
  function play(world, index = 0) {
    clearInterval(clock);
    stage.replaceChildren();
    stage.hidden = false;
    gallery.hidden = true;
    const id = world + "-" + index;
    const header = node("h2", titles[world] + " · Mission " + (index + 1));
    const chooser = node("select");
    for (let i=0; i<10; i++) chooser.add(new Option("Mission " + (i+1), i, false, i===index));
    chooser.addEventListener("change", () => play(world, Number(chooser.value)));
    const label = node("label", "Select mission ");
    label.append(chooser);
    const canvas = node("canvas", "", {width:720,height:360});
    canvas.setAttribute("role","img");
    const ctx = canvas.getContext("2d");
    const prompt = node("p");
    const work = node("div", "", {className:"construct-game-work"});
    const status = node("p", records[id] ? "Mission previously completed. Replay any time." : "");
    status.setAttribute("role","status");
    const next = action(index===9 ? "Return to games" : "Next mission", () => index===9 ? library() : play(world,index+1));
    next.disabled = !records[id];
    const retry = action("Restart mission", () => play(world,index));
    const setup = node("div", "", {className:"integer-controls"});
    setup.append(action("All games",library),label,retry,next);
    stage.append(header,setup,prompt,canvas,work,status);
    function complete(message) {
      status.textContent = message;
      clearInterval(clock);
      records[id] = true;
      try { localStorage.setItem(notebook,JSON.stringify(records)); } catch {}
      next.disabled = false;
      update();
    }
    function describe(text) {
      canvas.setAttribute("aria-label",text);
    }
    function clear() {
      ctx.fillStyle = "#eff5fc";
      ctx.fillRect(0,0,720,360);
    }
    function line(a,b,color="#23486a",width=3) {
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.stroke();
    }
    function polygon(points,fill,color="#245c84") {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const p of points.slice(1)) ctx.lineTo(...p);
      ctx.closePath();
      ctx.fillStyle=fill;
      ctx.fill();
      ctx.strokeStyle=color;
      ctx.lineWidth=3;
      ctx.stroke();
    }
    function disk(point,r,filled=false,color="#426ba3") {
      ctx.beginPath();
      ctx.arc(...point,r,0,2*Math.PI);
      if (filled) { ctx.fillStyle=color;ctx.fill(); }
      else { ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke(); }
    }
    function caption(text,point) {
      ctx.fillStyle="#233f5f";
      ctx.font="600 20px system-ui";
      ctx.textAlign="center";
      ctx.fillText(text,...point,690);
    }
    function choices(values, check) {
      const row=node("div","",{className:"integer-controls"});
      for (const value of values) row.append(action(String(value),()=>check(value)));
      work.append(row);
    }
    if (world==="compass") {
      const half=3+index, factor=144/half;
      let radius=half, crossed=false;
      const a=[216,179], b=[504,179];
      prompt.textContent="Set the smallest whole-unit radius that makes two crossings for a "+(half*2)+"-unit segment. Then draw its perpendicular bisector.";
      function render() {
        clear();
        line(a,b);
        disk(a,radius*factor);disk(b,radius*factor);
        disk(a,5,true);disk(b,5,true);
        const intersections=M.circles(a,radius*factor,b,radius*factor);
        for (const point of intersections) disk(point,6,true,"#b7522f");
        if (crossed && intersections.length===2) line(intersections[0],intersections[1],"#0a7762",5);
        caption("Opening "+radius+" units",[360,335]);
        describe("Equal arcs on a "+(half*2)+"-unit segment with radius "+radius+" and "+intersections.length+" crossings.");
      }
      choices([half-1,half,half+1,half+2],r=>{radius=r;crossed=false;render();});
      work.append(action("Draw bisector",()=>{
        if(radius!==half+1){status.textContent="Find the first whole opening greater than half the segment.";return;}
        crossed=true;render();complete("The two intersections are equally far from both endpoints.");
      }));
      render();
    } else if (world==="arches") {
      const left=[252-index*5,208-index*3];
      const right=[720-left[0],left[1]], apex=[360,54];
      let selected;
      prompt.textContent="Place the other arc centre by reflecting the marked centre across the x = 360 symmetry line. The left centre is ("+left.join(", ")+").";
      function render() {
        clear();
        line([360,34],[360,312],"#829bb2");
        disk(left,6,true);
        caption("Fixed centre",[left[0],left[1]+32]);
        if(selected){
          disk(selected,7,true,"#0a7762");
          const r=M.distance(left,apex);
          for(const [center,reverse] of [[left,1],[selected,-1]]){
            const start=Math.atan2(apex[1]-center[1],apex[0]-center[0]);
            ctx.beginPath();ctx.arc(...center,r,start,start+reverse*.78,reverse<0);
            ctx.strokeStyle="#265678";ctx.lineWidth=5;ctx.stroke();
          }
        }
        describe("A vertical mirror axis at x 360 and a fixed centre "+left.join(", ")+(selected?" with the matching point "+selected.join(", "):"."));
      }
      const pts=[[right[0],right[1]-20],right,[left[0],right[1]],[right[0]+12,right[1]]];
      choices(pts.map(v=>v.join(", ")),answer=>{
        if(answer!==right.join(", ")){status.textContent="Keep the height and move the same distance to the opposite side.";return;}
        selected=right;render();complete("The two centres have reflected positions and equal distances from the apex.");
      });
      render();
    } else if (world==="honey") {
      const r=4+index;
      let steps=0;
      const centre=[360,175], points=M.hexWalk(centre,124,-Math.PI/2+index/12);
      prompt.textContent="The circle radius is "+r+" units. Choose the compass opening used to step out one edge of a regular hexagon. Make all six steps.";
      function render(){
        clear();disk(centre,124);disk(centre,5,true);
        for(let i=0;i<=steps;i++) disk(points[i%6],6,true);
        for(let i=1;i<=steps;i++)line(points[i-1],points[i%6],"#0a7762",5);
        caption(steps+" of 6 equal chords",[360,341]);
        describe("Circle with "+steps+" equal chords placed around its edge.");
      }
      choices([r-1,r,r+1,r+2],opening=>{
        if(opening!==r){status.textContent="The two radii and the chord must form an equilateral triangle.";return;}
        if(steps<6)steps++;
        render();
        if(steps===6)complete("Six 60° steps make a full turn and close the hexagon.");
        else status.textContent="One more equal edge placed.";
      });
      render();
    } else if (world==="tangram") {
      const expected=(index+2)%8, mirror=index%2===0;
      let angle=0, flipped=false;
      const points=M.tangram[6];
      const center=M.mul(points.reduce(M.add,[0,0]),1/points.length);
      function shape(origin,turn,flip){
        return points.map(p=>{
          let [x,y]=M.mul(M.sub(p,center),53);
          if(flip)x=-x;
          const theta=M.rad(turn*45);
          return M.add(origin,[x*Math.cos(theta)-y*Math.sin(theta),x*Math.sin(theta)+y*Math.cos(theta)]);
        });
      }
      const target=shape([540,174],expected,mirror);
      const area = M.area(points);
      const lex = poly => poly.map(p=>M.sub(p,poly.reduce(M.add,[0,0]).map(v=>v/poly.length)).map(v=>Math.round(v*100)/100).join(",")).sort().join("|");
      prompt.textContent="Match the target outline by rotating 45° at a time and reflecting when needed. Target setting: "+(expected*45)+"° and "+(mirror?"reflected.":"unreflected.");
      function render(){
        clear();polygon(shape([180,174],angle,flipped),"#82bfd1");
        polygon(target,"#dee6f4");
        caption("Your piece",[180,320]);caption("Target",[540,320]);
        describe("Your piece is turned "+(angle*45)+" degrees and "+(flipped?"reflected":"unreflected")+". Target "+(expected*45)+" degrees and "+(mirror?"reflected.":"unreflected."));
      }
      work.append(action("Rotate 45°",()=>{angle=(angle+1)%8;render();}),
        action("Reflect",()=>{flipped=!flipped;render();}),action("Fit piece",()=>{
          const candidate=shape([540,174],angle,flipped);
          if(lex(candidate)!==lex(target)){status.textContent="Compare the long edges and orientation. The area should stay constant.";return;}
          complete("The outline fits. The rigid piece retains its "+area+" grid-unit area.");
        }));
      render();
    } else if (world==="domino") {
      const rows=2+index%3,cols=3+Math.floor(index/3);
      const holes=[];
      if(rows%2===1&&cols%2===1)holes.push("0,0");
      const used=new Set(holes);
      let wide=true;
      const grid=node("div","",{className:"construct-game-board"});
      grid.style.setProperty("--board-cols",cols);
      prompt.textContent="Cover the "+rows+" × "+cols+" board with dominoes. Choose an orientation and the upper or left starting square. A crossed-out square is unavailable.";
      function render(){
        clear();const s=54, x=(720-s*cols)/2,y=(360-s*rows)/2;
        grid.replaceChildren();
        for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
          const key=M.cell(row,col);
          ctx.fillStyle=holes.includes(key)?"#cf6680":used.has(key)?"#44a88b":(row+col)%2?"#cfdfef":"#597a9c";
          ctx.fillRect(x+s*col,y+s*row,s-2,s-2);
          const button=action(holes.includes(key)?"×":used.has(key)?"✓":(row+1)+","+(col+1),()=>{
            const rr=row+(wide?0:1),cc=col+(wide?1:0),other=M.cell(rr,cc);
            if(rr>=rows||cc>=cols||used.has(other)){status.textContent="This placement crosses an edge or an unavailable cell.";return;}
            used.add(key);used.add(other);render();
            if(used.size===rows*cols)complete("Every available square belongs to exactly one domino.");
            else status.textContent="Placed one "+(wide?"horizontal":"vertical")+" domino.";
            grid.querySelector("button:not(:disabled)")?.focus();
          });
          button.setAttribute("aria-label","Row "+(row+1)+", column "+(col+1)+(used.has(key)?", unavailable":""));
          button.disabled=used.has(key);grid.append(button);
        }
        describe(rows+" rows, "+cols+" columns. "+(used.size-holes.length)+" cells covered.");
      }
      const orientation=node("p","Orientation: horizontal");
      work.append(orientation,action("Horizontal",()=>{wide=true;orientation.textContent="Orientation: horizontal";}),
        action("Vertical",()=>{wide=false;orientation.textContent="Orientation: vertical";}),grid);
      render();
    } else {
      const examples = [
        [90,2,45],[60,4,15],[360,6,60],[180,2,90],[120,2,60],
        [360,4,90],[240,4,60],[72,2,36],[30,2,15],[360,3,120]
      ];
      const [angle, groups, answer]=examples[index];
      prompt.textContent="The bot splits "+angle+"° into "+groups+" equal sections. Choose the number of degrees in one section.";
      const time=node("p","Timer off");
      const sayTimer=node("label","Timed challenge ");
      const toggle=node("input","",{type:"checkbox"});
      sayTimer.append(toggle);
      toggle.addEventListener("change",()=>{
        clearInterval(clock);
        if(!toggle.checked){time.textContent="Timer off";return;}
        const end=Date.now()+30000;
        time.textContent="30 seconds";
        clock=setInterval(()=>{
          const left=Math.max(0,Math.ceil((end-Date.now())/1000));
          time.textContent=left+" seconds";
          if(!left){clearInterval(clock);status.textContent="The bot finished. Restart to try again.";}
        },200);
      });
      clear();
      for(let i=0;i<=groups;i++){
        const theta=M.rad(i*answer-90);
        line([360,178],M.add([360,178],M.polar(118,theta)));
      }
      caption(angle+"° ÷ "+groups,[360,335]);
      describe(angle+" degrees divided into "+groups+" equal sectors.");
      work.append(sayTimer,time);
      choices([answer-5,answer,answer+5,answer+15],selected=>{
        if(toggle.checked&&time.textContent==="0 seconds")return;
        if(selected===answer)complete(angle+"° ÷ "+groups+" = "+answer+"°.");
        else status.textContent="Divide the starting angle by the number of equal sections.";
      });
    }
    header.tabIndex=-1;
    header.focus();
  }
  for (const card of gallery.querySelectorAll("[data-world]"))
    card.querySelector("button").addEventListener("click",()=>play(card.dataset.world));
  root.querySelector("[data-construct-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
