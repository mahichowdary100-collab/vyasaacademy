(() => {
  'use strict';
  const list = document.querySelector('#question-bank-app [data-bank-list]');
  const config = window.VyasaChapterQuestionBank;
  if (!list || !config) return;

  const questions = new Map(config.questions.map(question => [question.id, question]));
  const worlds = ['factory', 'galaxy', 'city', 'factory', 'robot', 'robot', 'escape', 'escape', 'city', 'bot'];

  function addLink(links, text, href) {
    const anchor = document.createElement('a');
    anchor.textContent = text;
    anchor.href = href;
    links.append(anchor);
  }

  function addRelatedPractice() {
    for (const card of list.querySelectorAll('[data-question]')) {
      const question = questions.get(card.dataset.question);
      if (!question || card.querySelector('[data-letter-related]')) continue;
      const nav = document.createElement('div');
      const world = worlds[Number(question.topicId.slice(1)) - 1];
      nav.dataset.letterRelated = '';
      nav.className = 'square-actions';
      addLink(nav, 'Try related lab', '../activities/?lab=' + question.relatedLab);
      addLink(nav, 'Try related game', '../game/?world=' + world);
      card.querySelector('.square-actions')?.after(nav);
    }
  }

  new MutationObserver(addRelatedPractice).observe(list, { childList: true });
  addRelatedPractice();
})();
