(() => {
  'use strict';
  const result=document.getElementById('resultView');
  const summary=document.querySelector('[data-pythagoras-quiz-diagnostic]');
  const config=window.VyasaChapterQuiz;
  if (!result || !summary || !config) return;

  function update() {
    if (!result.classList.contains('is-active')) return;
    const missed=new Map();
    for (const q of config.questions) {
      const picked=document.getElementById(q.id)?.querySelector('input:checked');
      if (picked?.value===q.correct) continue;
      for (const subtopic of q.subtopicIds) {
        missed.set(subtopic,(missed.get(subtopic) || 0)+1);
      }
    }
    const targets=[...missed].sort((a,b)=>b[1]-a[1]).slice(0,6)
      .map(([id])=>config.subtopics[id]).filter(Boolean);
    summary.textContent=targets.length?
      'Subtopics to revisit: '+targets.join(', ')+'.':
      'You answered all questions correctly across the assessed subtopics.';
  }

  new MutationObserver(update).observe(result,{attributes:true,attributeFilter:['class']});
  update();
})();
