(() => {
  'use strict';
  const search=document.getElementById('np-find');
  const progress=document.getElementById('np-read');
  const form=document.querySelector('[data-np-inline-root]');
  document.getElementById('np-find')?.addEventListener('input',()=>{
    const term=search.value.toLowerCase().trim();
    document.querySelectorAll('[data-np-note]').forEach(section=>{section.hidden=Boolean(term)&&!section.textContent.toLowerCase().includes(term);});
  });
  function read(){
    if(!progress)return;
    const distance=document.documentElement.scrollHeight-innerHeight;
    progress.value=distance>0?Math.max(0,Math.min(100,scrollY*100/distance)):100;
  }
  window.addEventListener('scroll',read,{passive:true});
  read();
  form?.addEventListener('submit',event=>{
    event.preventDefault();
    const output=document.querySelector('[data-root-result]');
    try {
      const chain=window.VyasaNumberPlay.digitChain(form.elements.value.value);
      output.textContent=chain.join(' → ')+'. Digital root: '+chain.at(-1)+'.';
    } catch(error){output.textContent=error.message;}
  });
})();
