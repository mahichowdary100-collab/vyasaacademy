(() => {
  "use strict";
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const fmt = (value, digits = 3) => Number(value.toFixed(digits)).toLocaleString("en-IN");
  const ink = "#152a4b", teal = "#08756e", gold = "#936019", blue = "#285bb0";
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const period = length => 2 * Math.PI * Math.sqrt(length / 9.81);
  const timeOfDay = clock => {
    const [h, m] = clock.split(":").map(Number);
    return h * 60 + m;
  };
  function segmentDistance(stages, elapsed) {
    let distance = 0;
    for (const [duration, length] of stages) {
      if (duration > 0) distance += length * Math.max(0, Math.min(1, elapsed / duration));
      elapsed -= duration;
    }
    return distance;
  }

  const article = $(".ground-notes");
  const dialog = $(".ground-dialog");
  article.addEventListener("click", event => {
    const imageLink = event.target.closest(".ground-figure a");
    if (imageLink && dialog.showModal && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      const image = new Image();
      image.src = imageLink.href;
      image.alt = $("img", imageLink).alt;
      $(".ground-dialog-content").replaceChildren(image);
      dialog.showModal();
    }
    const link = event.target.closest("[data-open-answer]");
    if (link) {
      $(link.hash).open = true;
      complete("questions", link.dataset.practice);
    }
    const button = event.target.closest("button[data-correct]");
    if (button) {
      const question = button.closest(".ground-question");
      $$("button[data-correct]", question).forEach(choice => choice.setAttribute("aria-pressed", String(choice === button)));
      const correct = button.dataset.correct === "true";
      $(".ground-feedback", question).textContent = correct ? "Correct. " + $("template", question).content.textContent : "Try another answer or open the hint.";
      if (correct) complete("questions", question.id.replace("practice-", ""));
    }
  });
  $(".ground-close").addEventListener("click", () => dialog.close());
  $$(".ground-hero-links [data-open-tool]").forEach(link => link.addEventListener("click", () => { $(link.hash).open = true; }));
  if (location.hash.startsWith("#tool-")) document.getElementById(location.hash.slice(1))?.setAttribute("open", "");
  $$(".ground-navigation a").forEach(link => link.addEventListener("click", () => { $(".ground-navigation details").open = false; }));

  const navigation = $(".ground-navigation");
  const navigationLinks = $$("a[href^='#']", navigation);
  const sections = navigationLinks.map(link => $(link.hash));
  const search = $("#time-note-search");
  const searchableText = sections.map(section => section.textContent.toLocaleLowerCase());
  $(".time-search").hidden = false;
  search.addEventListener("input", () => {
    const query = search.value.trim().toLocaleLowerCase();
    let found = 0;
    navigationLinks.forEach((link, index) => {
      const matches = !query || searchableText[index].includes(query);
      link.parentElement.hidden = !matches;
      if (matches) found++;
    });
    $("#time-search-status").textContent = query ? found + " matching sections" : "";
  });
  let navigationFrame = 0;
  function highlightSection() {
    let active = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= 185) active = index;
    });
    navigationLinks.forEach((link, index) => {
      if (active === index) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    navigationFrame = 0;
  }
  addEventListener("scroll", () => {
    if (!navigationFrame) navigationFrame = requestAnimationFrame(highlightSection);
  }, { passive: true });
  highlightSection();

  const progressKey = "vyasa-class7-time-progress";
  const boxes = $$("[data-concept]");
  let progress = { concepts: [], questions: [] };
  try {
    const old = JSON.parse(localStorage.getItem(progressKey));
    if (Array.isArray(old?.concepts) && Array.isArray(old?.questions)) progress = old;
  } catch { /* The page works with session progress. */ }
  function updateProgress() {
    boxes.forEach(box => { box.checked = progress.concepts.includes(box.dataset.concept); });
    $("#ground-completed").textContent = progress.concepts.length + " of " + boxes.length + " topics studied";
    $("#ground-practice-progress").textContent = progress.questions.length + " of 67 questions answered correctly or reviewed.";
    $("#ground-read").value = progress.concepts.length * 100 / boxes.length;
  }
  function saveProgress() {
    try { localStorage.setItem(progressKey, JSON.stringify(progress)); } catch { /* Session only. */ }
    updateProgress();
  }
  function complete(kind, id) {
    if (!progress[kind].includes(id)) { progress[kind].push(id); saveProgress(); }
  }
  for (const checkbox of boxes) {
    checkbox.disabled = false;
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) complete("concepts", checkbox.dataset.concept);
      else { progress.concepts = progress.concepts.filter(id => id !== checkbox.dataset.concept); saveProgress(); }
    });
  }
  $(".ground-progress").hidden = false;
  $("#ground-reset").addEventListener("click", () => { progress = { concepts: [], questions: [] }; saveProgress(); });
  updateProgress();

  function drawOn(canvas) {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const width = Math.max(640, Math.round(canvas.clientWidth * dpr));
    const height = Math.round(width * 330 / 640);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(width / 640, 0, 0, height / 330, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 640, 330);
    bg.addColorStop(0, "#eef6fc"); bg.addColorStop(1, "#dff4ef");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 330);
    return {
      line(x, y, a, b, colour = ink, width = 3) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(a, b); ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();
      },
      label(text, x, y, size = 23, colour = ink) {
        ctx.fillStyle = colour; ctx.font = "650 " + size + "px system-ui"; ctx.textAlign = "center"; ctx.fillText(text, x, y, 590);
      },
      dot(x, y, radius, colour) {
        ctx.beginPath(); ctx.arc(x, y, radius, 0, 2 * Math.PI); ctx.fillStyle = colour; ctx.fill();
      },
      box(x, y, w, h, colour, radius = 8) {
        ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fillStyle = colour; ctx.fill();
      }
    };
  }
  function graph(p, points, maxT, maxD) {
    const left = 88, bottom = 250, spanX = 490, spanY = 190;
    const x = t => left + t * spanX / maxT;
    const y = d => bottom - d * spanY / maxD;
    for (let i = 0; i <= 5; i++) {
      const gx = left + i * spanX / 5, gy = bottom - i * spanY / 5;
      p.line(gx, bottom, gx, bottom - spanY, "#b9cddc", 1);
      p.line(left, gy, left + spanX, gy, "#b9cddc", 1);
      p.label(fmt(i * maxT / 5), gx, 277, 16);
      p.label(fmt(i * maxD / 5), left - 28, gy + 6, 16);
    }
    p.line(left, bottom, left + spanX, bottom);
    p.line(left, bottom, left, bottom - spanY);
    p.label("Time (s)", 333, 310);
    p.label("Cumulative distance (m)", 320, 34);
    points.forEach(([t, d], i) => {
      if (i) p.line(x(points[i - 1][0]), y(points[i - 1][1]), x(t), y(d), teal, 4);
      p.dot(x(t), y(d), 5, teal);
    });
  }
  function lanes(p, lanesToDraw) {
    lanesToDraw.forEach(([name, ratio, colour, kind], i) => {
      const y = 116 + i * 110;
      p.label(name, 320, y - 33, 21);
      p.box(70, y, 506, 54, "#263d53");
      p.line(100, y + 27, 546, y + 27, "#d2dee4", 2);
      p.line(532, y, 532, y + 54, "#f2f8fa", 3);
      const x = 100 + 432 * Math.min(1, Math.max(0, ratio));
      if (kind === "runner") {
        p.dot(x, y + 13, 8, colour); p.line(x, y + 20, x - 4, y + 38, colour, 7);
        p.line(x - 4, y + 37, x + 9, y + 48, colour, 5); p.line(x - 4, y + 37, x - 15, y + 48, colour, 5);
      } else {
        const length = kind === "train" ? 56 : 38;
        p.box(x - length / 2, y + 20, length, 18, colour);
        p.box(x - length / 3, y + 11, length / 1.6, 14, colour);
        p.dot(x - 11, y + 39, 6, "#0d1727"); p.dot(x + 11, y + 39, 6, "#0d1727");
      }
    });
  }
  function clock(p, minutes) {
    p.dot(320, 159, 119, ink); p.dot(320, 159, 112, "#fffcf1");
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30;
      const px = r => 320 + r * Math.sin(a), py = r => 159 - r * Math.cos(a);
      p.line(px(103), py(103), px(i % 5 ? 98 : 91), py(i % 5 ? 98 : 91), ink, i % 5 ? 1 : 3);
      if (i % 5 === 0) p.label(i / 5 || 12, px(77), py(77) + 5, 17);
    }
    for (const [angle, length, shade] of [[minutes / 720, 53, ink], [minutes / 60, 84, teal]]) {
      p.line(320, 159, 320 + length * Math.sin(angle * 2 * Math.PI), 159 - length * Math.cos(angle * 2 * Math.PI), shade, 5);
    }
    p.dot(320, 159, 6, gold);
  }
  function download(name, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function init(panel) {
    const id = panel.id.slice(5), form = $("form", panel);
    const canvas = $("canvas", panel), status = $("[role=status]", panel), work = $(".discovery-work", panel);
    const field = name => form.elements.namedItem(name);
    const val = name => field(name).value;
    const n = name => field(name).valueAsNumber;
    const say = message => { status.textContent = message; };
    const publish = (message, diagram, detail = "") => {
      say(message);
      if (work.textContent !== detail) work.textContent = detail;
      render = diagram;
      if (canvas) {
        canvas.parentElement.hidden = !diagram;
        $("[data-action=png]", panel).hidden = !diagram;
      }
      draw();
    };
    let elapsed = 0, accumulated = 0, frame = 0, last = 0, lastRead = 0, render;
    const draw = () => { if (render && canvas && panel.open) render(drawOn(canvas)); };
    if (canvas && "ResizeObserver" in window) new ResizeObserver(draw).observe(canvas);
    const animated = ["pendulum", "race", "train", "dashboard", "flow", "stopwatch", "traffic", "motion", "live", "athletics"].includes(id);
    let limit = Infinity;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; last = 0; };
    const advance = dt => {
      elapsed = Math.min(elapsed + dt, limit);
      if (id === "dashboard") accumulated += n("speed") * dt / 3600;
    };
    function tick(now) {
      if (!last) last = now;
      const seconds = (now - last) / 1000;
      advance((id === "stopwatch" ? seconds : Math.min(seconds, 0.15)) * (id === "train" || id === "traffic" ? 180 : 1));
      last = now;
      if (now - lastRead > 220 || elapsed >= limit) { lastRead = now; refresh(); } else draw();
      if (elapsed < limit) frame = requestAnimationFrame(tick);
      else stop();
    }
    function validation() {
      const target = id === "formula" ? val("target") : "";
      for (const input of ["distance", "seconds", "speed"]) {
        if (id === "formula") field(input).disabled = { distance: "distance", seconds: "time", speed: "speed" }[input] === target;
      }
      return form.checkValidity();
    }
    function journey() {
      const stages = [[n("t1"), n("d1")], [n("stop"), 0], [n("t2"), n("d2")]];
      return { stages, distance: n("d1") + n("d2"), duration: n("t1") + n("stop") + n("t2"), moving: n("t1") + n("t2") };
    }
    const quest = window.TimeMotionQuests[id];
    let level = 0, solved = false;
    function question() {
      const data = quest[1][level];
      const target = $("[data-question]", panel);
      target.replaceChildren();
      if (!data) {
        target.textContent = "All " + quest[1].length + " challenges complete.";
        solved = false; return;
      }
      const label = document.createElement("label"), select = document.createElement("select");
      select.name = "answer";
      label.textContent = data[0] + " ";
      const options = [data[1], data[2], data[3]].map((text, i) => new Option(text, String(i)));
      const rotation = (level + 1) % options.length;
      select.append(new Option("Choose an answer", ""), ...options.slice(rotation), ...options.slice(0, rotation));
      label.append(select); target.append(label);
    }
    function refresh() {
      if (quest || id === "notebook") return;
      if (!validation()) { stop(); publish("Enter valid values in the ranges shown."); return; }
      $$("[data-reading]", form).forEach(output => { output.value = val(output.dataset.reading); });
      switch (id) {
        case "pendulum": {
          const T = period(n("length")), length = n("length"), mass = n("mass");
          limit = T * Number(val("cycles"));
          const count = Math.floor(elapsed / T + 1e-8);
          publish("Model period " + fmt(T) + " s. " + count + " complete swings in " + fmt(elapsed, 2) + " s.", p => {
            const lengthPx = 45 + length * 78, angle = Math.PI / 18 * Math.cos(elapsed * 2 * Math.PI / T);
            const x = 330 + lengthPx * Math.sin(angle), y = 61 + lengthPx * Math.cos(angle);
            p.box(223, 46, 18, 229, ink); p.box(211, 42, 143, 16, ink); p.box(190, 270, 88, 12, ink);
            p.line(330, 61, 330, 61 + lengthPx, "#8596a8", 1); p.line(330, 61, x, y, ink, 3);
            p.dot(330, 61, 6, teal); p.dot(x, y, 11 + Math.sqrt(mass), gold);
            p.label("Length " + fmt(length) + " m", 474, 151);
            p.label("Mass " + mass + " g", 474, 184);
          }, count ? "One period = " + fmt(count * T, 4) + " s ÷ " + count + " = " + fmt(T) + " s. Timing uses complete cycles." : "Advance the simulation to measure a full cycle.");
          break;
        }
        case "formula": {
          const d = n("distance"), t = n("seconds"), v = n("speed");
          const target = val("target");
          if ((target === "speed" && t <= 0) || (target === "time" && v <= 0)) {
            publish("A divisor must be greater than zero."); break;
          }
          const answer = target === "speed" ? fmt(d) + " ÷ " + fmt(t) + " = " + fmt(d / t) + " m/s"
            : target === "time" ? fmt(d) + " ÷ " + fmt(v) + " = " + fmt(d / v) + " s"
              : fmt(v) + " × " + fmt(t) + " = " + fmt(v * t) + " m";
          publish(answer); break;
        }
        case "unit": {
          const [factor, unit, method] = {
            mps: [3.6, "km/h", "× 3.6"], kmh: [5 / 18, "m/s", "× 5/18"],
            hour: [3600, "s", "× 3,600"], minute: [60, "s", "× 60"], second: [1 / 60, "min", "÷ 60"], day: [24, "h", "× 24"]
          }[val("unit")];
          publish(fmt(n("amount")) + " " + method + " = " + fmt(n("amount") * factor) + " " + unit);
          break;
        }
        case "race":
        case "athletics": {
          const distance = id === "race" ? n("length") : Number(val("track"));
          const times = id === "race" ? [distance / n("a"), distance / n("b")] : [n("a"), n("b")];
          limit = Math.max(...times);
          const result = times[0] === times[1] ? "Tie." : times[0] < times[1] ? "A finishes first." : "B finishes first.";
          publish(result + " A " + fmt(times[0]) + " s. B " + fmt(times[1]) + " s.", p => lanes(p, times.map((t, i) =>
            [(i ? "B" : "A") + " · " + fmt(Math.min(distance, elapsed * distance / t)) + " m", elapsed / t, i ? "#ffc86b" : "#7ce2d9", id === "race" ? "car" : "runner"])),
            "Speed A = " + fmt(distance / times[0]) + " m/s. Speed B = " + fmt(distance / times[1]) + " m/s.");
          break;
        }
        case "train": {
          const departure = timeOfDay(val("depart")), arrival = timeOfDay(val("arrive"));
          const minutes = (arrival - departure + 1440) % 1440, distance = n("distance");
          if (!minutes) { stop(); publish("Enter different departure and arrival times."); break; }
          limit = minutes * 60;
          publish(minutes + " min" + (arrival < departure ? " (next day)" : "") + ". Average " + fmt(distance * 60 / minutes) + " km/h.",
            p => lanes(p, [[fmt(distance * elapsed / limit) + " km covered", elapsed / limit, "#7ce2d9", "train"]]),
            fmt(distance) + " km ÷ (" + minutes + "/60) h.");
          break;
        }
        case "dashboard": {
          const speed = n("speed");
          publish("Speedometer " + speed + " km/h. Trip odometer " + fmt(accumulated) + " km.", p => {
            p.box(80, 56, 480, 212, ink, 26);
            p.label(String(speed), 320, 148, 74, "#b6fff0"); p.label("km/h", 320, 183, 22, "#ffffff");
            p.label("TRIP  " + accumulated.toFixed(3) + " km", 320, 232, 24, "#ffc86b");
          }, "Each model second adds speed ÷ 3,600 km.");
          break;
        }
        case "journey":
        case "traffic": {
          const { stages, distance, duration, moving } = journey();
          limit = duration * 60;
          const covered = segmentDistance(stages, elapsed / 60);
          const atStop = stages[1][0] > 0 && elapsed / 60 >= stages[0][0] && elapsed / 60 < stages[0][0] + stages[1][0];
          publish("Whole trip " + fmt(distance * 60 / duration) + " km/h. Moving average " + fmt(distance * 60 / moving) + " km/h.",
            p => lanes(p, [[(atStop ? "Traffic stop · " : "Trip progress · ") + fmt(covered) + " km", distance ? covered / distance : 0, "#ffc86b", "car"]]),
            fmt(distance) + " km over " + fmt(duration) + " min, including " + fmt(stages[1][0]) + " min stopped.");
          break;
        }
        case "graph":
        case "motion":
        case "live": {
          const points = id === "graph" ? [[0, 0], [n("t1"), n("d1")], [n("t2"), n("d2")], [n("t3"), n("d3")]]
            : val("mode") === "uniform" ? [[0, 0], [4, 8], [6, 12], [10, 20]] : [[0, 0], [4, 8], [6, 8], [10, 20]];
          const slopes = [], stages = [];
          for (let i = 1; i < points.length; i++) {
            const dt = points[i][0] - points[i - 1][0], dd = points[i][1] - points[i - 1][1];
            if (dt <= 0 || dd < 0) { publish("Times must strictly increase and cumulative distances must stay the same or increase."); return; }
            stages.push([dt, dd]); slopes.push(fmt(dd / dt) + " m/s");
          }
          const [end, maxDistance] = points.at(-1);
          limit = end;
          publish("Segment speeds " + slopes.join(", ") + ". Overall average " + fmt(maxDistance / end) + " m/s.", p => {
            if (id === "motion") {
              lanes(p, [[fmt(segmentDistance(stages, elapsed)) + " m at " + fmt(elapsed, 1) + " s", segmentDistance(stages, elapsed) / maxDistance, "#7ce2d9", "car"]]);
            } else if (id === "live") {
              const samples = points.filter(([t]) => t < elapsed);
              samples.push([elapsed, segmentDistance(stages, elapsed)]);
              graph(p, samples, 10, 20);
            } else graph(p, points, end, Math.max(1, maxDistance));
          }, "Time, cumulative distance · " + points.map(([t, d]) => fmt(t) + " s, " + fmt(d) + " m").join(" | "));
          break;
        }
        case "stopwatch":
          publish("Elapsed " + elapsed.toFixed(2) + " s.", p => {
            p.box(103, 76, 434, 171, ink, 30); p.label(elapsed.toFixed(2) + " s", 320, 181, 65, "#b6fff0");
          }, "The display steps by 0.01 s. Manual start and stop add reaction delay.");
          break;
        case "sundial": {
          const hour = n("hour"), direction = hour < 12 ? "towards the west" : hour > 12 ? "towards the east" : "very short in this equinox illustration";
          publish("Local solar time " + hour + ":00. Shadow points " + direction + ".", p => {
            p.dot(320, 163, 103, "#f0d4a0"); p.line(210, 163, 430, 163, "#917345", 2);
            p.line(320, 163, 320 + (hour - 12) * 19, 163, ink, 11); p.dot(320, 163, 9, ink);
            p.label("W", 198, 171); p.label("E", 442, 171);
          }, "The illustration assumes an equatorial location at equinox. Real dial layouts depend on latitude and orientation.");
          break;
        }
        case "flow": {
          const water = val("kind") === "water";
          limit = 100 / n("rate");
          const progress = Math.min(1, elapsed / limit);
          const fill = water ? 1 - (1 - progress) ** 2 : progress;
          publish((water ? "Water clock" : "Hourglass") + ". " + fmt(fill * 100, 1) + "% transferred in " + fmt(elapsed, 1) + " s.", p => {
            p.box(227, 32, 186, 105, ink); p.box(233, 38, 174, 93, "#f6fbfe");
            p.box(227, 184, 186, 105, ink); p.box(233, 190, 174, 93, "#f6fbfe");
            const shade = water ? "#358cb3" : "#ae7542";
            if (fill < 1) p.box(238, 127 - 83 * (1 - fill), 164, 83 * (1 - fill), shade, 0);
            if (fill > 0) p.box(238, 278 - 83 * fill, 164, 83 * fill, shade, 0);
            if (fill < 1) p.line(320, 137, 320, 184, shade, 4);
          }, water ? "The illustrative water flow slows as the head falls." : "The illustration assumes a constant rate of sand flow.");
          break;
        }
        case "museum": {
          const clocks = {
            sun: ["Sundial", "A shadow indicates local solar time. Direct sunlight and correct orientation matter."],
            water: ["Water clock", "A changing water level is compared with calibration marks. Hole size and water head matter."],
            sand: ["Hourglass", "Dry sand runs through a narrow opening. A turn measures a fixed interval."],
            pendulum: ["Pendulum clock", "A mechanism counts repeated swings and drives the hands."],
            quartz: ["Quartz clock", "A circuit counts regular quartz vibrations and updates a dial or display."],
            stopwatch: ["Digital stopwatch", "The display counts elapsed time between start and stop."],
            atomic: ["Atomic clock", "An atomic transition supplies a very precise frequency reference."]
          };
          const [name, description] = clocks[val("clock")];
          publish(name + ". " + description, ["pendulum", "quartz"].includes(val("clock")) ? p => clock(p, 504) : null);


          break;
        }
      }
    }
    function notebook(action) {
      const fields = $$("textarea", form);
      const texts = fields.map(entry => entry.value);
      if (!texts.some(entry => entry.trim())) { say("Enter an observation before saving or exporting."); return; }
      const body = fields.map((entry, i) => entry.parentElement.firstChild.textContent.trim() + "\n" + texts[i]).join("\n\n");
      if (action === "save") {
        try { localStorage.setItem("vyasa-time-notebook", JSON.stringify(texts)); say("Saved in this browser."); }
        catch { say("Storage is unavailable. Export a copy."); }
      } else if (action === "export") download("time-and-motion-notebook.txt", new Blob([body], { type: "text/plain" }));
      else if (action === "print") {
        const print = document.createElement("pre"); print.className = "time-print-record"; print.textContent = body;
        document.body.append(print); document.body.classList.add("time-printing");
        try { window.print(); } finally { print.remove(); document.body.classList.remove("time-printing"); }
      }
    }
    function act(action) {
      if (id === "notebook") { notebook(action); return; }
      if (quest) {
        const data = quest[1][level];
        if (action === "reset") { level = 0; solved = false; question(); say("Challenge restarted."); }
        else if (!data) say("All challenges complete.");
        else if (action === "check") {
          solved = val("answer") === "0";
          say(solved ? "Correct. " + data[4] : "Check the hint and try again.");
        } else if (action === "hint") say(data[4]);
        else if (action === "next") {
          if (id === "escape" && !solved) { say("Solve this lock to advance."); return; }
          level++; solved = false; question(); say(" ");
        }
        return;
      }
      if (action === "png") { if (render) canvas.toBlob(blob => { if (blob) download("time-" + id + ".png", blob); }); return; }
      if (action === "reset") {
        stop(); elapsed = 0; accumulated = 0;
        for (const field of form.elements) field.disabled = false;
        form.reset();
      }
      if (!validation()) { form.reportValidity(); publish("Enter valid values in the ranges shown."); return; }
      if (action === "pause") stop();
      if (action === "step") { stop(); advance(id === "train" || id === "traffic" ? 60 : 1); }
      refresh();
      if (action === "start" && animated && !frame && elapsed < limit) {
        if (reducedMotion.matches) { say("Reduced motion is enabled. Use Advance to step through the model."); return; }
        if (id !== "train" || timeOfDay(val("depart")) !== timeOfDay(val("arrive"))) frame = requestAnimationFrame(tick);
      }
    }
    form.addEventListener("submit", event => { event.preventDefault(); act("calculate"); });
    panel.addEventListener("click", event => {
      const button = event.target.closest("button[data-action]");
      if (button) act(button.dataset.action);
    });
    form.addEventListener("input", event => {
      if (quest || id === "notebook") return;
      if (id === "train" && event.target.name === "route") {
        const [depart, arrive, distance] = { local: ["09:10", "09:55", 42], express: ["12:30", "13:10", 60], night: ["23:45", "00:25", 48] }[val("route")];
        field("depart").value = depart; field("arrive").value = arrive; field("distance").value = distance;
      }
      if (id !== "dashboard") { stop(); elapsed = 0; }
      refresh();
    });
    if (quest) question();
    if (id === "notebook") {
      try {
        const previous = JSON.parse(localStorage.getItem("vyasa-time-notebook"));
        if (Array.isArray(previous)) $$("textarea", form).forEach((field, i) => { field.value = previous[i] || ""; });
      } catch { /* The notebook can still export a record. */ }
    }
    const live = $(".ground-live", panel);
    const toggle = () => {
      if (panel.open) {
        live.hidden = false;
        if (canvas) requestAnimationFrame(refresh);
        else refresh();
      } else stop();
    };
    panel.addEventListener("toggle", toggle);
    toggle();
  }
  let printDetails = [];
  addEventListener("beforeprint", () => {
    if (document.body.classList.contains("time-printing")) return;
    printDetails = $$("details.solved-box:not(.ground-tool):not([open]), .ground-question details:not([open])", article);
    printDetails.forEach(details => { details.open = true; });
  });
  addEventListener("afterprint", () => {
    printDetails.forEach(details => { details.open = false; });
    printDetails = [];
  });
  $$(".ground-tool").forEach(init);
})();
