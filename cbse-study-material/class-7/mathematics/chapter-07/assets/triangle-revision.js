(function () {
  'use strict';
  for (const section of document.querySelectorAll('[data-triangle-revision]')) {
    const key='vyasa:class7:triangle:revision:'+section.dataset.triangleRevision;
    let learned;
    try { learned=new Set(JSON.parse(localStorage.getItem(key)||'[]')); }
    catch (_) { learned=new Set(); }
    const cards=Array.from(section.querySelectorAll('[data-review-card]'));
    const controls=document.createElement('label');
    const filter=document.createElement('input');
    filter.type='checkbox';
    controls.append(filter,' Hide learned cards');
    section.prepend(controls);
    function refresh() {
      for(const card of cards){
        const flagged=learned.has(card.dataset.reviewCard);
        const button=card.querySelector('[data-review-mark]');
        button.textContent=flagged?'Review again':'Mark learned';
        button.setAttribute('aria-pressed',String(flagged));
        card.hidden=filter.checked&&flagged;
      }
      section.querySelector('[data-revision-count]').textContent=learned.size+' of '+cards.length+' learned on this device.';
    }
    filter.addEventListener('change',refresh);
    section.addEventListener('click',event=>{
      const button=event.target.closest('[data-review-mark]');
      if(!button)return;
      const id=button.closest('[data-review-card]').dataset.reviewCard;
      if(learned.has(id))learned.delete(id);else learned.add(id);
      try { localStorage.setItem(key,JSON.stringify([...learned])); } catch (_) {}
      refresh();
      if(filter.checked)filter.focus();
    });
    refresh();
  }
})();
