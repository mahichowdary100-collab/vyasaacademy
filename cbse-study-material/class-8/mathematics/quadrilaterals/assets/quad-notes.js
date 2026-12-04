(() => {
  'use strict';
  const input=document.getElementById('quad-find');
  const progress=document.getElementById('quad-read');
  const sections=[...document.querySelectorAll('[data-quad-note]')];
  if (!input || !progress) return;
  input.addEventListener('input',() => {
    const term=input.value.trim().toLowerCase();
    sections.forEach(section => {section.hidden=term && !section.textContent.toLowerCase().includes(term);});
  });
  let pending=false;
  function update() {
    pending=false;
    const distance=document.documentElement.scrollHeight-innerHeight;
    progress.value=distance>0?Math.max(0,Math.min(100,100*scrollY/distance)):100;
  }
  window.addEventListener('scroll',() => {
    if(pending) return;
    pending=true;window.requestAnimationFrame(update);
  },{passive:true});
  update();
})();
