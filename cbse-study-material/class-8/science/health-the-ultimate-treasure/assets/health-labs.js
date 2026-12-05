(() => {
  "use strict";
  const model = window.VyasaHealth;
  const storage = "vyasa:class8:health:lab-observations";
  const status = document.querySelector("[data-health-notebook-status]");
  const notebook = document.querySelector("[data-health-notebook]");
  if (!model || !status || !notebook) return;
  let stored = [];
  try {
    const saved = JSON.parse(localStorage.getItem(storage) || "[]");
    if (Array.isArray(saved)) stored = saved.filter(row => Array.isArray(row) && row.length === 3 && row.every(value => typeof value === "string"));
  } catch {}
  const make = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  function renderNotebook() {
    notebook.replaceChildren(...stored.map(([title, record, text], i) => {
      const line = make("li", title + " · " + record + " · " + text + " ");
      const button = make("button", "Remove");
      button.type = "button";
      button.setAttribute("aria-label", "Remove observation " + (i + 1));
      button.onclick = () => {
        stored.splice(i, 1);
        persist("Observation removed.");
        notebook.querySelectorAll("button")[i]?.focus();
      };
      line.append(button);
      return line;
    }));
    document.querySelector("[data-health-export]").disabled = !stored.length;
    document.querySelector("[data-health-clear]").disabled = !stored.length;
  }
  function persist(message) {
    try {
      localStorage.setItem(storage, JSON.stringify(stored));
      status.textContent = message;
    } catch {
      status.textContent = message + " Local storage is unavailable; export to keep a copy.";
    }
    renderNotebook();
  }
  document.querySelector("[data-health-clear]").onclick = () => {
    if (!window.confirm("Clear the fictional observations saved on this browser?")) return;
    stored = [];
    persist("Notebook cleared.");
  };
  document.querySelector("[data-health-export]").onclick = () => {
    const csv = [["Laboratory", "Record", "Observation"], ...stored].map(row =>
      row.map(cell => '"' + cell.replaceAll('"','""') + '"').join(",")).join("\r\n");
    const href = URL.createObjectURL(new Blob([csv], {type:"text/csv;charset=utf-8"}));
    const a = document.createElement("a");
    a.download = "vyasa-health-observations.csv";
    a.href = href;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  };
  renderNotebook();
  const formats = {
    transmission(values) {
      const step = values("stage"), protect = values("protection") === 1;
      const data = model.contactRecord(values("scenario"), protect, values("trace"), step);
      return {
        text: data.contacts + " of " + data.population + " tokens have an illustrated route contact by this step. This is a fixed fictional file, not an estimate of infection. Compare both records: " + data.protection + ".",
        labels: ["Recorded contact", "No recorded contact"],
        data: [data.contacts, data.remaining],
        network: data, note: "Token contacts per step: " + data.counts.join(" → ") + ". Each token is counted once."
      };
    },
    vectors(values) {
      const item = model.vectorRecord(values("scenario"), values("condition") === 1, values("protection") === 1);
      return {
        text: item.disease + " uses separate roles. The " + item.pathogen + " is the pathogen, a " + item.vector + " is the vector, and a " + item.host + " is the host. " + (item.canTransfer ? "A transfer is possible in this teaching scenario." : "The possible link is interrupted in this model."),
        labels: ["Pathogen role", "Vector role", "Host role", "Possible transfer"],
        data: [1,1,1,Number(item.canTransfer)]
      };
    },
    immunity(values) {
      const [station, text, data] = model.immuneStation(values("scenario"));
      return {text: station + ". " + text, labels: ["Barrier", "Recognition", "Engulfment", "Antibody", "Memory"], data,
        station: values("scenario"), note: "Display bars highlight model stations. They are not measurements."};
    },
    vaccination(values) {
      const n = values("scenario");
      return {
        text: n === 0 ? "The first illustrated response rises gradually." : "The response rises earlier after recognition of the same target. Compare with the first encounter.",
        labels: ["Start", "Stage 1", "Stage 2", "Stage 3", "Stage 4"], data: model.responseRecord(n),
        compare: n === 2 ? model.responseRecord(0) : null, note: "Illustrative units only. Relative timing is conceptual."
      };
    },
    resistance(values) {
      const a = model.selectionRecord(values("scenario") === 0);
      return {text: "The resistant counters stay at 2. The resistant share changes from " + a.percentage[0] + "% to " + a.percentage[1] + "% because the total can change.",
        labels: ["Before", "After"], data: a.percentage, note: "Values are percentages in a fictional counter model. No organisms or drugs are used."};
    },
    research(values) {
      const cases = [
        ["Protected source", "School size"],
        ["Airflow improvement", "Room occupancy"],
        ["Container management", "Survey interval"]
      ];
      const factors = cases[values("scenario")].map(label => [label, "Same", "Changed"]);
      const changed = values("sample") === 0 ? [1,0] : [1,1];
      const decision = window.VyasaInquiry.fair([0,0], changed, 0, factors);
      return {
        text: factors[0][0] + ". " + (decision.fair ? "One planned factor changed. Use the records to form a careful comparison." : "Two factors changed. The effect of one cannot be isolated from this comparison."),
        labels: factors.map(([label])=>label), data: changed,
        note: "Changed factors: " + decision.changed.join(", ") + ". An appropriate comparison is necessary for attributing a difference."
      };
    }
  };
  function renderTable(target, {labels, data, compare, note}) {
    const table = document.createElement("table");
    const head = table.createTHead().insertRow();
    for (const text of ["Observation", compare ? "Prepared response" : "Illustrative value", ...(compare ? ["First response"] : [])]) {
      const th = make("th", text);
      th.scope = "col";
      head.append(th);
    }
    const body = table.createTBody();
    labels.forEach((label, index) => {
      const row = body.insertRow();
      for (const value of [label, data[index], ...(compare ? [compare[index]] : [])]) row.append(make("td",value));
    });
    target.replaceChildren(table);
    if (note) target.append(make("p",note));
  }
  function drawChart(canvas, {labels, data, compare}) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const {width,height}=canvas, bottom=height-48;
    const max = Math.max(1, ...data, ...(compare || []));
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle="#edf8f7";
    ctx.fillRect(0,0,width,height);
    ctx.font="17px system-ui";
    ctx.textAlign="center";
    const dx = (width-60)/labels.length;
    labels.forEach((label,i) => {
      const x = 30+dx*(i+.5);
      for (const [value, colour, offset] of compare ? [[data[i],"#167d6c",-14],[compare[i],"#aa5923",14]] : [[data[i],"#167d6c",0]]) {
        const h = (bottom-40) * value/max;
        ctx.fillStyle=colour;
        ctx.fillRect(x-13+offset,bottom-h,26,h);
        ctx.fillStyle="#12354f";
        ctx.fillText(String(value),x+offset,bottom-h-7);
      }
      ctx.fillStyle="#12354f";
      ctx.fillText(label.length>18?label.slice(0,16)+"…":label,x,bottom+25,dx-8);
    });
  }
  function drawScene(canvas, observation) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const {width,height} = canvas;
    ctx.fillStyle="#eaf5f5";
    ctx.fillRect(0,0,width,height);
    ctx.textBaseline="middle";
    if (observation.network) {
      const {population,contactsSeen} = observation.network;
      const positions = Array.from({length:population},(_,i) => [75+(i%5)*120,51+Math.floor(i/5)*65]);
      ctx.strokeStyle="#8e6d53";
      ctx.lineWidth=2;
      for (let i=1;i<contactsSeen.length;i++) {
        ctx.beginPath();
        ctx.moveTo(...positions[contactsSeen[i-1]]);
        ctx.lineTo(...positions[contactsSeen[i]]);
        ctx.stroke();
      }
      positions.forEach(([x,y],i)=>{
        const marked=contactsSeen.includes(i);
        ctx.fillStyle=marked?"#ad571e":"#166b67";
        ctx.beginPath();
        ctx.arc(x,y,19,0,Math.PI*2);
        ctx.fill();
        ctx.font="16px system-ui";
        ctx.textAlign="center";
        ctx.fillStyle="white";
        ctx.fillText(String(i+1),x,y);
      });
      ctx.fillStyle="#17354e";
      ctx.font="17px system-ui";
      ctx.fillText("Numbered tokens · highlighted contact record",width/2,height-17);
      return;
    }
    const station=observation.station;
    const outline=ctx.createLinearGradient(95,40,250,260);
    outline.addColorStop(0,"#70a8ae");
    outline.addColorStop(1,"#2f6982");
    ctx.fillStyle=outline;
    ctx.beginPath();
    ctx.ellipse(165,56,37,43,0,0,Math.PI*2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(145,87);
    ctx.lineTo(143,102);
    ctx.quadraticCurveTo(92,110,77,139);
    ctx.lineTo(53,233);
    ctx.quadraticCurveTo(52,251,67,246);
    ctx.lineTo(108,181);
    ctx.lineTo(117,274);
    ctx.lineTo(210,274);
    ctx.lineTo(223,181);
    ctx.lineTo(265,246);
    ctx.quadraticCurveTo(280,251,280,232);
    ctx.lineTo(254,140);
    ctx.quadraticCurveTo(244,112,185,102);
    ctx.lineTo(183,87);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle="#badddd";
    for (const x of [144,184]) {
      ctx.beginPath();
      ctx.ellipse(x,164,17,37,0,0,Math.PI*2);
      ctx.fill();
    }
    const [x,y]=[[165,74],[142,143],[127,183],[192,192],[166,214]][station];
    ctx.lineWidth=3;
    ctx.strokeStyle="#ad571e";
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(300,148);
    ctx.stroke();
    ctx.fillStyle="#b35420";
    ctx.beginPath();
    ctx.arc(x,y,7,0,Math.PI*2);
    ctx.fill();
    ctx.fillStyle="#17354e";
    ctx.font="bold 23px system-ui";
    ctx.textAlign="left";
    ctx.fillText(model.immuneStation(station)[0],315,148,300);
    ctx.font="16px system-ui";
    ctx.fillText("Model marker · not a precise location",315,184,300);
    ctx.fillText("Immune responses can occur at many sites.",315,212,300);
  }
  window.VyasaHealthLabs.forEach(lab => {
    const host = document.querySelector('[data-health-lab="'+lab.id+'"]');
    if (!host) return;
    const form = host.querySelector("form");
    const values = name => Number(form.elements[name]?.value || 0);
    let observation;
    function show() {
      if (formats[lab.id]) observation = formats[lab.id](values);
      else {
        const [, text, data] = lab.options[values("scenario")];
        observation = {text, data, labels: lab.labels};
      }
      host.querySelector("[data-health-result]").textContent=observation.text;
      renderTable(host.querySelector("[data-health-table]"),observation);
      drawChart(host.querySelector("[data-health-chart]"),observation);
      const scene=host.querySelector("[data-health-scene]");
      if (scene) drawScene(scene,observation);
    }
    form.addEventListener("submit",event=>{event.preventDefault();show();});
    form.addEventListener("change",show);
    form.addEventListener("reset",()=>setTimeout(show,0));
    host.querySelector("[data-health-save]").addEventListener("click",()=>{
      const record=Array.from(form.querySelectorAll("select"),select=>select.selectedOptions[0].text).join(" / ");
      const row=[lab.title,record,observation.text];
      if (stored.some(item=>item[0]===row[0]&&item[1]===row[1])) {
        status.textContent="This observation is already in the notebook.";
        return;
      }
      stored.push(row);
      if(stored.length>60) stored.shift();
      persist("Observation saved in this browser.");
    });
    show();
  });
})();
