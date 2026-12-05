(function () {
  "use strict";
  const DATA_URL = "/cbse-pyq-papers/papers.json";
  const form = document.querySelector("#paper-filters");
  const list = document.querySelector("#paper-list");
  const count = document.querySelector("#paper-count");
  const empty = document.querySelector("#paper-empty");
  const dialog = document.querySelector("#pdf-viewer");
  const frame = document.querySelector("#pdf-frame");
  const search = document.querySelector("#paper-search");
  let papers = [];

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function openPDF(url, title) {
    if (!dialog || typeof dialog.showModal !== "function") {
      window.open(url, "_blank", "noopener");
      return;
    }
    frame.src = url;
    frame.title = title;
    document.querySelector("#viewer-open-new").href = url;
    dialog.showModal();
  }

  function paperCard(paper) {
    const isPdf = paper.format === "PDF";
    const source = paper.year === 2021 ? "CBSE Academic" : "CBSE question-paper repository";
    const actions = isPdf
      ? `<button class="pyq-button pyq-button-primary" type="button" data-view="${escapeHTML(paper.url)}" data-title="${escapeHTML(paper.subject + " " + paper.exam)}">View PDF</button><a class="pyq-button" href="${escapeHTML(paper.url)}" download>Download PDF</a>`
      : `<a class="pyq-button pyq-button-primary" href="${escapeHTML(paper.url)}" target="_blank" rel="noopener">Open CBSE archive</a><a class="pyq-button" href="${escapeHTML(paper.url)}" download>Download ZIP</a>`;
    const marking = paper.markingScheme
      ? `<a class="pyq-marking" href="${escapeHTML(paper.markingScheme)}" target="_blank" rel="noopener">Official marking scheme</a>`
      : `<a class="pyq-marking" href="${paper.year === 2021 ? "https://cbseacademic.nic.in/sqp_classx_2021-22.html" : "https://www.cbse.gov.in/cbsenew/marking-scheme.html"}" target="_blank" rel="noopener">Check official marking schemes</a>`;
    const detail = isPdf
      ? `${escapeHTML(paper.pages)} pages · PDF`
      : `${escapeHTML(paper.size || "Size listed by CBSE")} · CBSE archive ZIP`;
    const code = paper.paperCode ? `Paper code ${escapeHTML(paper.paperCode)}` : "Paper codes and sets are inside the official file";
    return `<article class="pyq-card" data-subject="${escapeHTML(paper.subject)}" data-year="${paper.year}" data-exam="${escapeHTML(paper.exam)}">
      <div class="pyq-card-top"><span class="pyq-badge ${isPdf ? "sample" : "board"}">${escapeHTML(paper.kind)}</span><span class="pyq-year">${paper.year}</span></div>
      <h3>${escapeHTML(paper.subject)}</h3><p class="pyq-exam">${escapeHTML(paper.exam)} · Subject code ${escapeHTML(paper.code)}</p>
      <dl class="pyq-details"><div><dt>Paper identification</dt><dd>${code}</dd></div><div><dt>File details</dt><dd>${detail}</dd></div><div><dt>Official source</dt><dd>${source}</dd></div></dl>
      <div class="pyq-actions">${actions}</div><div class="pyq-marking-wrap">${marking}</div>
    </article>`;
  }

  function render() {
    const values = new FormData(form);
    const term = (search.value || "").trim().toLowerCase();
    const filtered = papers.filter((paper) => {
      const searchable = [paper.year, paper.exam, paper.subject, paper.code, paper.kind, paper.paperCode].join(" ").toLowerCase();
      const exam = values.get("exam");
      const examMatches = !exam || (exam === "main"
        ? paper.exam.toLowerCase().includes("board examination") && !paper.exam.toLowerCase().includes("second board")
        : paper.exam.toLowerCase().includes(exam.toLowerCase()));
      return (!values.get("subject") || paper.subject === values.get("subject"))
        && (!values.get("year") || String(paper.year) === values.get("year"))
        && examMatches
        && (!term || searchable.includes(term));
    });
    list.innerHTML = filtered.map(paperCard).join("");
    count.textContent = `${filtered.length} ${filtered.length === 1 ? "resource" : "resources"}`;
    empty.hidden = filtered.length > 0;
  }

  function syncSubjectShortcuts() {
    const selected = form.elements.namedItem("subject").value;
    document.querySelectorAll("[data-subject-filter]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.subjectFilter === selected));
    });
  }

  form.addEventListener("change", () => {
    syncSubjectShortcuts();
    render();
  });
  search.addEventListener("input", render);
  document.querySelector(".pyq-subject-shortcuts").addEventListener("click", (event) => {
    const button = event.target.closest("[data-subject-filter]");
    if (!button) return;
    const subject = form.elements.namedItem("subject");
    subject.value = subject.value === button.dataset.subjectFilter ? "" : button.dataset.subjectFilter;
    syncSubjectShortcuts();
    render();
    document.querySelector(".pyq-results-heading").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-view]");
    if (button) openPDF(button.dataset.view, button.dataset.title);
  });
  document.querySelector("#viewer-close").addEventListener("click", () => {
    dialog.close();
  });
  dialog.addEventListener("close", () => { frame.src = "about:blank"; });
  fetch(DATA_URL).then((response) => {
    if (!response.ok) throw new Error("Paper list could not be loaded");
    return response.json();
  }).then((data) => {
    papers = data.papers || [];
    render();
  }).catch(() => {
    count.textContent = "Paper list unavailable";
    empty.hidden = false;
    empty.textContent = "The official paper list is temporarily unavailable. Visit the CBSE source directly.";
  });
}());
