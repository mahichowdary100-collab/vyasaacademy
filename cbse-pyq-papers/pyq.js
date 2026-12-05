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

  function initClass12() {
    const grid = document.querySelector("#class12-subject-grid");
    const list12 = document.querySelector("#class12-list");
    if (!grid || !list12) return;
    const subjectSelect = document.querySelector("#class12-subject");
    const yearSelect = document.querySelector("#class12-year");
    const examSelect = document.querySelector("#class12-exam");
    const search12 = document.querySelector("#class12-search");
    const count12 = document.querySelector("#class12-count");
    const empty12 = document.querySelector("#class12-empty");
    const params = new URLSearchParams(window.location.search);
    let records = [];
    let subjects12 = [];

    function render12() {
      const filtered = records.filter((paper) =>
        (!subjectSelect.value || paper.subject === subjectSelect.value)
        && (!yearSelect.value || String(paper.year) === yearSelect.value)
        && (!examSelect.value || (examSelect.value === "Sample paper" ? paper.kind === "Sample paper" : paper.exam.includes(examSelect.value)))
        && (!search12.value.trim() || [paper.year, paper.subject, paper.code, paper.paperCode, paper.exam].join(" ").toLowerCase().includes(search12.value.trim().toLowerCase()))
      );
      list12.innerHTML = filtered.map((paper) => {
        const isPdf = paper.format === "PDF";
        const label = paper.kind === "Sample paper" ? "Official sample paper" : (isPdf ? "Official question paper PDF" : "Official CBSE paper archive");
        const actions = isPdf
          ? `<button class="pyq-button pyq-button-primary" type="button" data-view="${escapeHTML(paper.url)}" data-title="Class 12 ${escapeHTML(paper.subject)} ${paper.year}">View PDF</button><a class="pyq-button" href="${escapeHTML(paper.url)}" download>Download PDF</a>`
          : `<a class="pyq-button pyq-button-primary" href="${escapeHTML(paper.url)}" target="_blank" rel="noopener">Open official archive</a><a class="pyq-button" href="${escapeHTML(paper.url)}" download>Download ZIP</a>`;
        const markingInfo = paper.markingSchemeUrl
          ? "Official CBSE subject archive is available; confirm the paper code within the archive."
          : (paper.markingSchemeStatus || "Scheme availability has not been individually confirmed.");
        const markingLink = paper.markingSchemeUrl
          ? `<a class="pyq-marking" href="${escapeHTML(paper.markingSchemeUrl)}" target="_blank" rel="noopener">${paper.markingSchemeUrl.toLowerCase().endsWith(".pdf") ? "View official marking scheme PDF" : "Open official marking scheme archive"} <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a>`
          : `<a class="pyq-marking" href="https://www.cbse.gov.in/cbsenew/marking-scheme.html" target="_blank" rel="noopener">Check CBSE marking scheme repository <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a>`;
        const fileDetails = `${escapeHTML(paper.format)} · ${escapeHTML(paper.size || "Size not listed")}${paper.pages ? ` · ${escapeHTML(paper.pages)} pages` : (isPdf ? "" : " · individual PDFs list page counts")}`;
        return `<article class="pyq-card pyq12-card" data-subject="${escapeHTML(paper.subject)}"><div class="pyq-card-top"><span class="pyq-badge board">${label}</span><span class="pyq-year">${paper.year}</span></div><h3>${escapeHTML(paper.subject)}</h3><p class="pyq-exam">CBSE Class 12 · Subject code ${escapeHTML(paper.code)} · ${escapeHTML(paper.exam)}</p><dl class="pyq-details"><div><dt>Paper code</dt><dd>${paper.paperCode ? escapeHTML(paper.paperCode) : "Set codes are listed inside the official archive"}</dd></div><div><dt>File details</dt><dd>${fileDetails}</dd></div><div><dt>Marking scheme</dt><dd>${escapeHTML(markingInfo)}</dd></div></dl><div class="pyq-actions">${actions}</div><div class="pyq-marking-wrap">${markingLink}</div></article>`;
      }).join("");
      count12.textContent = `${filtered.length} ${filtered.length === 1 ? "resource" : "resources"}`;
      empty12.hidden = filtered.length > 0;
      empty12.textContent = "No resources match these filters. Try another subject, year or examination.";
    }

    fetch("/cbse-pyq-papers/class-12/papers.json").then((response) => {
      if (!response.ok) throw new Error("Class 12 collection unavailable");
      return response.json();
    }).then((data) => {
      records = data.papers || [];
      subjects12 = data.subjects || [];
      subjects12.forEach((subject) => {
        const option = document.createElement("option");
        option.value = subject.name;
        option.textContent = `${subject.name} (${subject.code})`;
        subjectSelect.append(option);
      });
      [...new Set(records.map((paper) => paper.year))].sort((a, b) => b - a).forEach((year) => {
        const option = document.createElement("option");
        option.value = year;
        option.textContent = year;
        yearSelect.append(option);
      });
      grid.innerHTML = subjects12.map((subject) => {
        const subjectRecords = records.filter((paper) => paper.subject === subject.name);
        const years = [...new Set(subjectRecords.map((paper) => paper.year))].sort((a, b) => b - a);
        const schemeCount = subjectRecords.filter((paper) => Boolean(paper.markingSchemeUrl)).length;
        const boardArchives = subjectRecords.filter((paper) => paper.kind !== "Sample paper").length;
        const samplePapers = subjectRecords.filter((paper) => paper.kind === "Sample paper").length;
        return `<button class="pyq12-subject-card ${escapeHTML(subject.theme)}" type="button" data-class12-subject="${escapeHTML(subject.name)}"><span class="pyq12-icon"><i class="fas ${escapeHTML(subject.icon)}" aria-hidden="true"></i></span><span class="pyq12-title">${escapeHTML(subject.name)}</span><span class="pyq12-code">Subject ${escapeHTML(subject.code)}</span><span class="pyq12-stats"><b>${boardArchives}</b> board archives · <b>${samplePapers}</b> term samples<br><b>${schemeCount}</b> linked official schemes</span><span class="pyq12-years">${years.join(" · ")}</span><span class="pyq12-explore">Explore papers <i class="fas fa-arrow-right" aria-hidden="true"></i></span></button>`;
      }).join("");
      const requestedSubject = params.get("subject");
      if (requestedSubject && subjects12.some((subject) => subject.name === requestedSubject)) subjectSelect.value = requestedSubject;
      if (params.get("year") && Array.from(yearSelect.options).some((option) => option.value === params.get("year"))) yearSelect.value = params.get("year");
      [subjectSelect, yearSelect, examSelect].forEach((control) => control.addEventListener("change", render12));
      search12.addEventListener("input", render12);
      grid.addEventListener("click", (event) => {
        const card = event.target.closest("[data-class12-subject]");
        if (!card) return;
        subjectSelect.value = card.dataset.class12Subject;
        render12();
        document.querySelector("#class12-list").scrollIntoView({ behavior: "smooth", block: "start" });
      });
      list12.addEventListener("click", (event) => {
        const button = event.target.closest("[data-view]");
        if (button) openPDF(button.dataset.view, button.dataset.title);
      });
      render12();
      if (params.get("class") === "12" || requestedSubject) {
        window.setTimeout(() => document.querySelector("#class12-papers").scrollIntoView({ block: "start" }), 0);
      }
    }).catch(() => {
      count12.textContent = "Class 12 collection unavailable";
      empty12.hidden = false;
      empty12.textContent = "The Class 12 archive list could not load. Visit the CBSE question paper repository directly.";
    });
  }

  initClass12();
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
