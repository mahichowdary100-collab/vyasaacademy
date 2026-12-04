(() => {
  const chapters = [...document.querySelectorAll("[data-revision-chapter]")];
  const summary = document.querySelector("[data-revision-summary]");
  const next = document.querySelector("[data-revision-next]");
  if (!summary || !next) return;
  let remaining;
  try {
    remaining = chapters.filter(card => localStorage.getItem("vyasa-studied:" + card.dataset.revisionChapter) !== "yes");
  } catch {
    summary.textContent = "Study history is unavailable in this browser.";
    return;
  }
  summary.textContent = (chapters.length - remaining.length) + " of " + chapters.length + " chapters marked as studied in this browser.";
  if (remaining.length) {
    const link = remaining[0].querySelector("h2 a").cloneNode(true);
    next.replaceChildren("Suggested next chapter: ", link);
  } else {
    next.textContent = "All chapters are marked studied. Use the quizzes to choose topics to revisit.";
  }
})();
