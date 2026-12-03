(function () {
  "use strict";
  const sections = Array.from(document.querySelectorAll('section[id^="a0"],section[id^="a1"]'));
  const field = document.querySelector("[data-alg-note-search]");
  const announce = document.querySelector("[data-alg-note-count]");
  const reading = document.querySelector("[data-alg-reading]");

  field.addEventListener("input", () => {
    const text = field.value.trim().toLowerCase();
    let shown = 0;
    for (const section of sections) {
      section.hidden = text !== "" && !section.textContent.toLowerCase().includes(text);
      if (!section.hidden) shown++;
    }
    announce.textContent = text ? shown + " matching topics." : "";
  });

  for (const [index, section] of sections.entries()) {
    const nav = document.createElement("nav");
    nav.className = "square-actions alg-topic-nav";
    nav.setAttribute("aria-label", "Neighbouring topics");
    for (const [difference, label] of [[-1, "Previous topic"], [1, "Next topic"]]) {
      const sibling = sections[index + difference];
      if (!sibling) continue;
      const link = document.createElement("a");
      link.href = "#" + sibling.id;
      link.textContent = label + " · " + sibling.querySelector("h2").textContent;
      nav.append(link);
    }
    section.append(nav);
  }

  function progress() {
    const start = sections[0].getBoundingClientRect().top + scrollY;
    const end = sections.at(-1).getBoundingClientRect().bottom + scrollY;
    reading.value = end > start ? Math.max(0, Math.min(100, Math.round((scrollY + innerHeight - start) / (end - start) * 100))) : 0;
  }
  document.addEventListener("scroll", progress, {passive:true});
  window.addEventListener("resize", progress);
  window.addEventListener("beforeprint", () => sections.forEach(section => { section.hidden = false; }));
  window.addEventListener("afterprint", () => field.dispatchEvent(new Event("input")));
  progress();
})();
