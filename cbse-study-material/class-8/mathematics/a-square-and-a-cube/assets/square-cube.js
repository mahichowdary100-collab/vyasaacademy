(() => {
  "use strict";
  function primeFactors(value) {
    const factors = [];
    for (let prime = 2; prime * prime <= value; prime++) {
      while (value % prime === 0) {
        factors.push(prime);
        value /= prime;
      }
    }
    if (value > 1) factors.push(value);
    return factors;
  }
  function groupedRoot(value, size) {
    const factors = primeFactors(Math.abs(value));
    const groups = [];
    for (let i = 0; i < factors.length;) {
      const same = factors.slice(i, i + size);
      const group = same.filter(p => p === same[0]);
      groups.push(group);
      i += group.length;
    }
    const exact = groups.every(group => group.length === size);
    const sign = value < 0 ? -1 : 1;
    return { groups, exact, root: !value ? 0 : sign * groups.reduce((n, group) => group.length === size ? n * group[0] : n, 1) };
  }
  function divisors(number) {
    return Array.from({length:number}, (_, i) => i + 1).filter(value => number % value === 0);
  }
  function taxicab(limit) {
    const sums = new Map();
    for (let a = 1; a <= limit; a++) {
      for (let b = a; b <= limit; b++) {
        const sum = a ** 3 + b ** 3;
        if (!sums.has(sum)) sums.set(sum, []);
        sums.get(sum).push([a,b]);
      }
    }
    return [...sums].filter(([, pairs]) => pairs.length > 1).sort((a,b) => a[0] - b[0]);
  }
  function differences(power) {
    const rows = [Array.from({length:7}, (_, i) => (i+1) ** power)];
    for (let i=0; i<power; i++) {
      const prior = rows.at(-1);
      rows.push(prior.slice(1).map((next, j) => next - prior[j]));
    }
    return rows;
  }
  if (typeof module === "object" && module.exports) {
    module.exports = { primeFactors, groupedRoot, divisors, taxicab, differences };
    return;
  }

  window.VyasaChapterFactorTools = Object.freeze({ primeFactors });

  document.querySelectorAll("[data-print]").forEach(button => button.addEventListener("click", () => window.print()));
  document.querySelectorAll("[data-print-target]").forEach(button => button.addEventListener("click", () => {
    const sheet = button.closest(".square-paper");
    if (!sheet) return;
    sheet.classList.add("active-sheet");
    document.body.dataset.squarePrint = button.dataset.printTarget;
    window.print();
    delete document.body.dataset.squarePrint;
    sheet.classList.remove("active-sheet");
  }));
  let printDetails = [];
  window.addEventListener("beforeprint", () => {
    if (printDetails.length) return;
    printDetails = [...document.querySelectorAll(".square-note details")].map(item => [item,item.open,item.hidden]);
    for (const [item] of printDetails) {
      item.hidden = false;
      item.open = true;
    }
  });
  window.addEventListener("afterprint", () => {
    for (const [item,open,hidden] of printDetails) {
      item.open = open;
      item.hidden = hidden;
    }
    printDetails = [];
  });
  const finder = document.querySelector("#square-find");
  const noteSections = [...document.querySelectorAll("[data-note]")];
  if (finder) {
    const output = document.querySelector("#square-find-count");
    finder.addEventListener("input", () => {
      const terms = finder.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let hits = 0;
      for (const section of noteSections) {
        section.hidden = !terms.every(term => section.textContent.toLowerCase().includes(term));
        if (!section.hidden) hits++;
      }
      output.textContent = terms.length ? hits + (hits === 1 ? " matching section" : " matching sections") : "";
    });
    document.querySelectorAll(".square-toc a").forEach(link => link.addEventListener("click", () => {
      if (!finder.value) return;
      finder.value = "";
      finder.dispatchEvent(new Event("input"));
    }));
  }

  document.querySelectorAll("[data-locker]").forEach(tool => {
    const board = tool.querySelector(".square-lockers");
    const controls = {
      step:tool.querySelector("[data-step]"), play:tool.querySelector("[data-play]"),
      reset:tool.querySelector("[data-reset]"), speed:tool.querySelector("[data-speed]"),
      pass:tool.querySelector("[data-pass]"), inspect:tool.querySelector("[data-inspect]")
    };
    let pass = 0, timer = null, inspected = 0;
    const opened = Array(101).fill(false);
    const buttons = [null];
    function describe() {
      if (!inspected) return;
      const factors = divisors(inspected);
      const count = factors.filter(factor => factor <= pass).length;
      controls.inspect.textContent = "Locker " + inspected + " is " + (opened[inspected] ? "open" : "closed") +
        ". Factors: " + factors.join(", ") + ". Toggled " + count + " of " + factors.length + " times.";
    }
    for (let number=1; number<=100; number++) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = number;
      button.setAttribute("aria-label", "Locker " + number + ", closed");
      button.addEventListener("click", () => { inspected = number; describe(); });
      buttons.push(button);
      board.append(button);
    }
    function paint(number) {
      buttons[number].classList.toggle("is-open",opened[number]);
      buttons[number].setAttribute("aria-label","Locker " + number + ", " + (opened[number] ? "open" : "closed"));
    }
    function stop() {
      clearInterval(timer);
      timer = null;
      controls.play.textContent = "Play";
    }
    function step() {
      if (pass === 100) return;
      pass++;
      for (let number=pass; number<=100; number += pass) {
        opened[number] = !opened[number];
        paint(number);
      }
      controls.pass.textContent = pass === 100
        ? "Finished. Open: " + opened.flatMap((open, number) => open ? [number] : []).join(", ") + "."
        : "Participant " + pass + " toggled the multiples of " + pass + ".";
      describe();
      controls.step.disabled = controls.play.disabled = pass === 100;
      if (pass === 100) stop();
    }
    controls.step.addEventListener("click",step);
    controls.play.addEventListener("click", () => {
      if (timer) { stop(); return; }
      controls.play.textContent = "Pause";
      timer = setInterval(step, Number(controls.speed.value));
    });
    controls.speed.addEventListener("change", () => {
      if (!timer) return;
      clearInterval(timer);
      timer = setInterval(step, Number(controls.speed.value));
    });
    controls.reset.addEventListener("click", () => {
      stop();
      pass = 0;
      opened.fill(false);
      for (let number=1; number<=100; number++) paint(number);
      controls.step.disabled = controls.play.disabled = false;
      controls.pass.textContent = "All lockers are closed.";
      describe();
    });
  });


  document.querySelectorAll("[data-model]").forEach(tool => {
    const canvas=tool.querySelector("canvas"), range=tool.querySelector("input"), caption=tool.querySelector("output");
    const layers=tool.querySelector("[data-layers]");
    const rotation=tool.querySelector("[data-yaw]");
    const zoom=tool.querySelector("[data-zoom]");
    const triangleToggle=tool.querySelector("[data-triangle-toggle]");
    let triangleShift=0, separated=false, frame=0;
    function animateTriangles(target) {
      cancelAnimationFrame(frame);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        triangleShift=target;
        draw();
        return;
      }
      const initial=triangleShift,start=performance.now();
      function animate(now) {
        const portion=Math.min(1,(now-start)/340);
        triangleShift=initial+(target-initial)*portion;
        draw();
        if(portion<1) frame=requestAnimationFrame(animate);
      }
      frame=requestAnimationFrame(animate);
    }
    triangleToggle?.addEventListener("click", () => {
      separated=!separated;
      triangleToggle.setAttribute("aria-pressed",String(separated));
      triangleToggle.textContent=separated?"Combine into a square":"Separate the triangles";
      animateTriangles(separated?1:0);
    });
    const ctx=canvas.getContext("2d");
    if (!ctx) return;
    const shades=["#5476d0","#e3b663","#329a93","#946dbc","#b86f65"];
    function polygon(points, color) {
      ctx.beginPath();
      points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath();
      ctx.fillStyle=color;
      ctx.fill();
      ctx.strokeStyle="#233656";
      ctx.lineWidth=.8;
      ctx.stroke();
    }
    function draw() {
      const n=Number(range.value), mode=tool.dataset.model;
      const w=Math.round(canvas.clientWidth), h=Math.round(canvas.clientHeight);
      if (w < 1 || h < 1) return;
      const ratio=Math.min(2,window.devicePixelRatio || 1);
      canvas.width=Math.round(w*ratio);
      canvas.height=Math.round(h*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
      if (mode === "cube") {
        if (layers) layers.max=n;
        const level=Math.min(n,Number(layers?.value || n));
        const angle=Number(rotation?.value || 45)*Math.PI/180;
        const sine=Math.sin(angle), cosine=Math.cos(angle);
        const unit=Math.min(w*.52/n,h*.38/n)*Number(zoom?.value || 100)/100;
        const project=(x,y,z) => {
          const ox=x-n/2,oy=y-n/2;
          return [w/2+(ox*cosine-oy*sine)*unit,h*.64+(ox*sine+oy*cosine)*unit*.47-z*unit*.8];
        };
        const face=(points,color) => polygon(points.map(p=>project(...p)),color);
        const xFace=sine>=0?n:0, yFace=cosine>=0?n:0;
        for (let x=0;x<n;x++) for (let z=0;z<level;z++) {
          face([[x,yFace,z],[x+1,yFace,z],[x+1,yFace,z+1],[x,yFace,z+1]], shades[z%shades.length]);
        }
        for (let y=0;y<n;y++) for (let z=0;z<level;z++) {
          face([[xFace,y,z],[xFace,y+1,z],[xFace,y+1,z+1],[xFace,y,z+1]], ["#37569f","#a97a34","#23716a","#663b8d","#934940"][z%shades.length]);
        }
        for (let x=0;x<n;x++) for (let y=0;y<n;y++) {
          face([[x,y,level],[x+1,y,level],[x+1,y+1,level],[x,y+1,level]], ["#84a2ee","#ffd486","#68c8be","#bd9dde","#ed9e93"][(level-1)%shades.length]);
        }
        caption.textContent=level+" layers × "+n*n+" cubes per layer = "+level*n*n+" unit cubes";
        return;
      }
      const size=Math.min(w*(triangleToggle ? .75 : .88),h*.86), tile=size/n, left=(w-size)/2, top=(h-size)/2;
      for (let row=0;row<n;row++) for (let col=0;col<n;col++) {
        const x=left+col*tile+(row<=col ? 1 : -1)*triangleShift*w*.09,y=top+row*tile;
        const index=mode==="odd" ? Math.max(row,col)%shades.length : mode==="triangles" ? (row<=col?0:1) : 0;
        const grad=ctx.createLinearGradient(x,y,x+tile,y+tile);
        grad.addColorStop(0,shades[index]);
        grad.addColorStop(1,["#35549a","#a2702d","#1b706b","#61378c","#90463f"][index]);
        ctx.fillStyle=grad;
        ctx.fillRect(x+1,y+1,tile-2,tile-2);
        ctx.strokeStyle="#fff8";
        ctx.strokeRect(x+1.5,y+1.5,tile-3,tile-3);
      }
      if (mode==="triangles") caption.textContent=n*(n-1)/2+" + "+n*(n+1)/2+" = "+n*n+" tiles";
      else if (mode==="odd") caption.textContent=Array.from({length:n},(_,i)=>2*i+1).join(" + ")+" = "+n*n;
      else caption.textContent=n+" rows × "+n+" columns = "+n*n+" square units";
    }
    range.addEventListener("input", () => {
      if (layers) {
        layers.max=range.value;
        layers.value=range.value;
      }
      draw();
    });
    for (const control of [layers,rotation,zoom]) if (control) control.addEventListener("input",draw);
    tool.addEventListener("square-reset", () => {
      cancelAnimationFrame(frame);
      triangleShift=0;
      separated=false;
      if(triangleToggle) {
        triangleToggle.setAttribute("aria-pressed","false");
        triangleToggle.textContent="Separate the triangles";
      }
      draw();
    });
    if ("ResizeObserver" in window) new ResizeObserver(draw).observe(canvas);
    draw();
  });

  document.querySelectorAll("[data-factor]").forEach(tool => {
    const input=tool.querySelector("input"), status=tool.querySelector("[role=status]");
    const size=Number(tool.dataset.factor);
    tool.querySelector("button").addEventListener("click", () => {
      const n=input.valueAsNumber;
      if (!Number.isInteger(n) || n<Number(input.min) || n>Number(input.max)) {
        status.textContent="Enter a whole number from "+input.min+" to "+input.max+".";
        return;
      }
      const result=groupedRoot(n,size);
      const left=result.groups.map(group=>"("+group.join(" × ")+")").join(" × ");
      status.textContent=(left ? "Factor groups of "+Math.abs(n)+": "+left+". " : "")+
        (result.exact ? "The "+(size===2?"square":"cube")+" root is "+result.root+"." : "An incomplete group remains. The root is not an integer.");
    });
  });
  document.querySelectorAll("[data-taxi]").forEach(tool => {
    const input=tool.querySelector("input"), report=tool.querySelector("[role=status]");
    tool.querySelector("button").addEventListener("click", () => {
      const limit=input.valueAsNumber;
      if (!Number.isInteger(limit) || limit<2 || limit>40) {
        report.textContent="Enter a whole number from 2 to 40.";
        return;
      }
      const matches=taxicab(limit);
      report.textContent=matches.length ? matches.slice(0,6).map(([sum, pairs]) =>
        sum+" = "+pairs.map(([a,b])=>a+"³ + "+b+"³").join(" = ")).join(". ")+"."
        : "No two unordered pairs have the same sum in this range.";
    });
  });
  document.querySelectorAll("[data-diff]").forEach(tool => {
    const select=tool.querySelector("select"), host=tool.querySelector(".square-table");
    const reveal=tool.querySelector("[data-reveal-diff]");
    const restart=tool.querySelector("[data-restart-diff]");
    let steps=reveal?0:3;
    reveal?.addEventListener("click", () => { steps++; draw(); });
    restart?.addEventListener("click", () => { steps=0; draw(); });
    function draw() {
      const table=document.createElement("table");
      const power=Number(select.value);
      if (reveal) reveal.disabled=steps>=power;
      differences(power).slice(0,steps+1).forEach((row,i) => {
        const tr=table.insertRow();
        const th=document.createElement("th");
        th.scope="row";
        th.textContent=i ? "Difference "+i : "Starting values";
        tr.append(th);
        row.forEach(n => { tr.insertCell().textContent=n; });
      });
      host.replaceChildren(table);
    }
    select.addEventListener("change", () => { if(reveal) steps=0; draw(); });
    draw();
  });
  document.querySelectorAll("[data-flash]").forEach(root => {
    const cards=[...root.querySelectorAll("details")];
    const controls=root.querySelector("[data-controls]");
    let index=0;
    function show() {
      cards.forEach((card,i) => { card.hidden=i!==index; card.open=false; });
      controls.querySelector("output").textContent=(index+1)+" / "+cards.length;
    }
    controls.querySelector("[data-prev]").addEventListener("click",() => { index=(index+cards.length-1)%cards.length; show(); });
    controls.querySelector("[data-next]").addEventListener("click",() => { index=(index+1)%cards.length; show(); });
    controls.hidden=false;
    show();
  });
  if (matchMedia("(min-width: 721px)").matches) document.querySelector(".square-toc details")?.setAttribute("open","");
})();
