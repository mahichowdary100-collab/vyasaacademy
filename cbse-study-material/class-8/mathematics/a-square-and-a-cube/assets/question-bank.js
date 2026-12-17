(() => {
  "use strict";
  const host=document.querySelector("#question-bank-app");
  const config=window.VyasaChapterQuestionBank;
  const questions=config?.questions ?? window.SquareCubeQuestionBank;
  if (!host || !Array.isArray(questions)) return;
  const key=config?.key || "vyasa:class8:square-cube:bank";
  let state={};
  try { state=JSON.parse(localStorage.getItem(key)) || {}; } catch { /* Optional browser storage. */ }
  const list=host.querySelector("[data-bank-list]");
  const filters=[...host.querySelectorAll("[data-filter]")];
  const search=host.querySelector("[data-bank-search]");
  const advice=host.querySelector("[data-bank-advice]");
  const missed=host.querySelector("[data-only-missed]"), bookmarked=host.querySelector("[data-only-bookmarked]");
  const prior=host.querySelector("[data-bank-back]"), next=host.querySelector("[data-bank-next]");
  const pageSize=8;
  let page=0;
  function make(tag,text) {
    const element=document.createElement(tag);
    if (text) element.textContent=text;
    return element;
  }
  function button(text,action) {
    const item=make("button",text);
    item.type="button";
    item.addEventListener("click",action);
    return item;
  }
  function store(id,updates) {
    state[id]={...state[id],...updates};
    try { localStorage.setItem(key,JSON.stringify(state)); }
    catch { /* This session still retains progress. */ }
  }
  function matches() {
    const term=search?.value.trim().toLowerCase();
    return questions.filter(q => filters.every(filter=>!filter.value ||
      [q[filter.dataset.filter]].flat().map(String).includes(filter.value)) &&
      (!term || (q.prompt+" "+q.topic+" "+(q.objective ?? "")).toLowerCase().includes(term)) &&
      (!missed.checked || state[q.id]?.result==="incorrect") && (!bookmarked.checked || state[q.id]?.bookmarked));
  }
  function readWholeNumber(text) {
    const value=text.trim().replace(/^−/,"-");
    const integer=/^[+-]?(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+|[0-9]{1,2}(?:,[0-9]{2})+,[0-9]{3})(?:\.0+)?$/;
    return integer.test(value)?Number(value.replace(/,/g,"")):NaN;
  }
  function recordResult(q,correct,feedback,answer) {
    const result=correct?"correct":"incorrect";
    store(q.id,answer===undefined?{result}:{result,answer});
    feedback.textContent=correct?"Correct.":"Try using the hint or reveal the solution.";
    count(matches());
  }
  function question(q) {
    const card=make("article"); card.className="square-note";
    card.dataset.question=q.id;
    const prompt=make("h3",q.prompt);
    prompt.tabIndex=-1;
    const detail=make("p",q.kind+" · "+q.topic+" · "+q.level+" · "+q.marks+(q.marks===1?" mark":" marks"));
    const hint=make("p",q.hint), solution=make("p",q.answer);
    hint.hidden=solution.hidden=true;
    const feedback=make("p");
    feedback.setAttribute("role","status");
    const actions=make("div"); actions.className="square-actions";
    const bookmark=button(state[q.id]?.bookmarked ? "Bookmarked" : "Bookmark", () => {
      const saved=!state[q.id]?.bookmarked;
      store(q.id,{bookmarked:saved});
      bookmark.textContent=saved?"Bookmarked":"Bookmark";
      bookmark.setAttribute("aria-pressed",String(saved));
    });
    bookmark.setAttribute("aria-pressed",String(!!state[q.id]?.bookmarked));
    const hintToggle=button("Show hint", () => {
      hint.hidden=!hint.hidden;
      hintToggle.textContent=hint.hidden ? "Show hint" : "Hide hint";
      hintToggle.setAttribute("aria-expanded",String(!hint.hidden));
    });
    hintToggle.setAttribute("aria-expanded","false");
    const answerToggle=button("Reveal solution", () => {
      solution.hidden=!solution.hidden;
      if (selfCheck) selfCheck.hidden=solution.hidden;
      answerToggle.textContent=solution.hidden ? "Reveal solution" : "Hide solution";
      answerToggle.setAttribute("aria-expanded",String(!solution.hidden));
    });
    answerToggle.setAttribute("aria-expanded","false");
    let selfCheck=null;
    actions.append(hintToggle,answerToggle,bookmark);
    card.append(detail,prompt);
    if (config?.showTextModels && q.visual) {
      const model=make("pre",q.visual);
      model.className="bank-text-model";
      model.setAttribute("aria-label","Problem data");
      card.append(model);
    }
    if (q.image?.src && q.image.alt) {
      const image=make("img");
      image.src=q.image.src;
      image.alt=q.image.alt;
      image.width=45;
      image.height=38;
      image.loading="lazy";
      card.append(image);
    }
    if (q.options) {
      const fieldset=make("fieldset");
      fieldset.append(make("legend","Choose one answer"));
      q.options.forEach((option,index) => {
        const label=make("label"), radio=make("input");
        radio.type="radio"; radio.name=q.id; radio.value=index;
        label.append(radio,make("span",option));
        fieldset.append(label);
      });
      card.append(fieldset);
      actions.prepend(button("Check answer", () => {
        const checked=fieldset.querySelector("input:checked");
        if (!checked) { feedback.textContent="Choose an answer first."; return; }
        recordResult(q,Number(checked.value)===q.correct,feedback);
      }));
    } else if (q.kind==="Fill in the blank" && (Number.isSafeInteger(q.blankAnswer) ||
        (typeof config?.compareBlank === "function" && typeof q.blankAnswer === "string"))) {
      const form=make("form");
      form.className="bank-blank-form";
      const label=make("label","Your answer"), input=make("input");
      const submit=make("button","Check answer");
      input.type="text";
      input.inputMode=config?.compareBlank ? "text" : "numeric";
      input.autocomplete="off";
      input.maxLength=config?.compareBlank ? 52 : 24;
      input.value=state[q.id]?.answer ?? "";
      prompt.id="bank-prompt-"+q.id;
      input.setAttribute("aria-describedby",prompt.id);
      label.append(input);
      form.append(label,submit);
      form.addEventListener("submit",event => {
        event.preventDefault();
        const answer=input.value.trim();
        if (!answer) {
          feedback.textContent="Enter your answer first.";
          input.focus();
          return;
        }
        if (config?.compareBlank) {
          try { recordResult(q,config.compareBlank(answer,q.blankAnswer),feedback,answer); }
          catch (error) { feedback.textContent=error.message; input.focus(); }
          return;
        }
        const number=readWholeNumber(answer);
        if (!Number.isSafeInteger(number)) {
          feedback.textContent="Enter a whole number, such as 1,024.";
          input.focus();
          return;
        }
        recordResult(q,number===q.blankAnswer,feedback,answer);
      });
      card.append(form);
    } else {
      selfCheck=make("div"); selfCheck.className="square-actions"; selfCheck.hidden=true;
      for(const [result,label] of [["correct","I got it"],["incorrect","Practise this again"]]) {
        selfCheck.append(button(label, () => {
          store(q.id,{result});
          feedback.textContent=result==="correct"?"Marked correct.":"Saved under incorrect questions.";
          count(matches());
        }));
      }
    }
    card.append(actions,hint,solution);
    if (selfCheck) card.append(selfCheck);
    card.append(feedback);
    return card;
  }
  function count(items) {
    const attempted=questions.filter(q=>state[q.id]?.result).length;
    host.querySelector("[data-bank-count]").textContent=items.length+" matches · "+attempted+" of "+questions.length+" attempted";
    if (!advice || !config?.recommendations) return;
    const wrong=new Map();
    for (const q of questions) {
      if (state[q.id]?.result==="incorrect") wrong.set(q.topicId,(wrong.get(q.topicId) ?? 0)+1);
    }
    const weakest=[...wrong].sort((a,b)=>b[1]-a[1])[0];
    const nextTopic=weakest && config.recommendations[weakest[0]];
    advice.replaceChildren();
    if (!nextTopic) {
      advice.append(make("p","Check a few answers to get revision suggestions."));
      return;
    }
    advice.append(make("p","Review "+nextTopic.title+" · "+weakest[1]+" question"+(weakest[1]===1?"":"s")+" to retry."));
    const links=make("div");
    links.className="square-actions";
    for (const [label,url] of Object.entries(nextTopic.links)) {
      const link=make("a",label);
      link.href=url;
      links.append(link);
    }
    links.append(button("Practise this topic",()=>{
      filters.forEach(filter=>{filter.value=filter.dataset.filter==="topic"?nextTopic.title:"";});
      if (search) search.value="";
      missed.checked=bookmarked.checked=false;
      page=0;
      draw();
    }));
    advice.append(links);
  }
  function draw(only=null) {
    const items=matches();
    const total=Math.max(1,Math.ceil(items.length/pageSize));
    page=Math.min(page,total-1);
    const visible=only?[only]:items.slice(page*pageSize,(page+1)*pageSize);
    list.replaceChildren(...visible.map(question));
    if (!visible.length) list.append(make("p","No matching questions."));
    prior.disabled=page===0;
    next.disabled=page>=total-1;
    host.querySelector("[data-bank-nav] output").textContent=only?"Random selection":(page+1)+" / "+total;
    count(items);
  }
  for (const filter of filters) {
    const values=[...new Set(questions.flatMap(q=>q[filter.dataset.filter] ?? []))];
    const labels=config?.filterLabels?.[filter.dataset.filter] ?? {};
    for (const value of values) filter.add(new Option(labels[value] ?? value,value));
  }
  for (const filter of [...filters,bookmarked,missed]) filter.addEventListener("change",()=>{ page=0; draw(); });
  search?.addEventListener("input",()=>{ page=0; draw(); });
  prior.addEventListener("click",()=>{ page--; draw(); });
  next.addEventListener("click",()=>{ page++; draw(); });
  host.querySelector("[data-random]").addEventListener("click",()=>{
    const items=matches();
    if(items.length) { draw(items[Math.floor(Math.random()*items.length)]); list.querySelector("h3")?.focus(); }
  });
  host.querySelector("[data-clear]").addEventListener("click",()=>{
    filters.forEach(filter=>{ filter.value=""; });
    if (search) search.value="";
    missed.checked=bookmarked.checked=false;
    page=0;
    draw();
  });
  draw();
})();
