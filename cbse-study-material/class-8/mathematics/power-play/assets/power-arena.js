(() => {
  "use strict";
  const M=window.VyasaPowerMath, host=document.querySelector("#power-arena");
  if(!host||!M)return;
  const get=query=>host.querySelector(query), mode=get("#arena-mode"), level=get("#arena-level"), timed=get("#arena-timer");
  const board=get("[data-arena-round]"), details=get("[data-arena-round-info]"), story=get("[data-arena-story]");
  const clock=get("[data-countdown]"), question=get("[data-arena-question]"), options=get("[data-arena-options]");
  const feedback=get("[data-arena-feedback]"), hintText=get("[data-arena-hint-text]"), hintButton=get("[data-arena-hint]");
  const next=get("[data-arena-next]"), summary=get("[data-arena-summary]"), badges=get("[data-arena-badges]");
  const key="vyasa:class8:power-play:arena";
  const names={builder:"Power Builder",battle:"Law of Powers Master",escape:"Negative Power Detective",
    space:"Scientific Notation Champion",tycoon:"Growth Scientist",pond:"Pond Model Master",champion:"Power Play Grand Master"};
  const stories={
    builder:"Build an expression from its repeated factors.",
    battle:"Answer quickly or work carefully. The rule-based rival earns points on a predictable pattern.",
    escape:"Find the reciprocal or identity value to unlock the next door.",
    space:"Use standard form to complete a simulated measurement transmission.",
    tycoon:"Manage fictional production by calculating one growth scenario at a time.",
    pond:"Read the ideal doubling model backwards or forwards.",
    champion:"Rotate through multiple topics in a mixed round."
  };
  let stats={xp:0,best:{},badges:[]}, run=null, timer=null, expires=0;
  try {
    const stored=JSON.parse(localStorage.getItem(key));
    if(stored&&Number.isFinite(stored.xp)&&stored.best&&Array.isArray(stored.badges))stats=stored;
  } catch { /* Browser storage is optional. */ }
  function profile(){
    const best=stats.best[mode.value+":"+level.value]||0;
    summary.textContent="Experience: "+stats.xp+" XP. Best for this mode and level: "+best+" / 50.";
    badges.textContent=stats.badges.length?"Unlocked: "+stats.badges.join(" · "):"Earn badges by answering at least four questions in a run.";
  }
  function optionSet(answer,alternatives){
    const correct=String(answer);
    const result=[correct,...[...new Set(alternatives.map(String))].filter(value=>value!==correct).slice(0,3)];
    for(let i=result.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }
  function generate(i){
    const wanted=run.mode==="champion"?["builder","battle","escape","space","tycoon","pond"][(i+run.offset)%6]:run.mode;
    const d=run.difficulty,a=2+(i+run.offset)%(d+4),n=i+d+2,m=d+Math.floor(i/2)+1;
    if(wanted==="builder"){
      const factors=Array(n).fill(a).join(" × ");
      return {prompt:"Which power represents "+factors+"?",answer:a+"^"+n,
        wrong:[n+"^"+a,a+"^"+(n+1),String(a*n),a+"^"+(n-1)],
        hint:"The repeated number is the base. Count how many copies it has.",explain:"The base is "+a+" and it appears "+n+" times."};
    }
    if(wanted==="battle"){
      const operation=i%2 ? "nested" : "product";
      const answer=operation==="nested"?m*n:m+n;
      return {prompt:"Find the exponent of "+a+" in "+(operation==="nested"?"("+a+"^"+m+")^"+n:a+"^"+m+" × "+a+"^"+n)+".",
        answer,wrong:[operation==="nested"?m+n:m*n,answer-1,answer+1],
        hint:operation==="nested"?"Multiply the exponents.":"Add the exponents.",
        explain:operation==="nested"?"A power of a power has "+n+" groups of "+m+" factors.":"The product joins "+m+" and "+n+" equal factors."};
    }
    if(wanted==="escape"){
      const p=i===0?0:-(i+d);
      const answer=M.show(M.power(M.fraction(BigInt(a)),p));
      return {prompt:"Evaluate "+a+" raised to the exponent "+p+".",answer,
        wrong:p===0?["0",String(a),String(-a)]:[String(a**(-p)),"-"+a**(-p),"1/"+a**(1-p)],
        hint:p===0?"A nonzero base to the power 0 is 1.":"Write a reciprocal of the positive power.",
        explain:a+"^"+p+" = "+answer+". Zero is never the base in these doors."};
    }
    if(wanted==="space"){
      const exponent=i%2?-(n+1):n+3, coeff=String(a)+"."+String((i+3*d)%9+1);
      const result=M.scientific(coeff+"e"+exponent);
      return {prompt:"Transmit "+result.ordinary+" in normalized scientific notation.",answer:result.coefficient+" × 10^"+result.exponent,
        wrong:[coeff+" × 10^"+(exponent+1),coeff+" × 10^"+(exponent-1),a+" × 10^"+exponent],
        hint:"Place the decimal point after the first nonzero digit and adjust the power of ten.",
        explain:"The coefficient is "+result.coefficient+" and the power is "+result.exponent+"."};
    }
    if(wanted==="tycoon"){
      const factor=d+1, stages=i+2, answer=a*factor**stages;
      return {prompt:"Fictional production starts with "+a+" units and multiplies by "+factor+" per period. Find the output at period "+stages+".",answer,
        wrong:[answer/factor,answer*factor,a+factor*stages],hint:"Multiply once for every period.",explain:"The model is "+a+" × "+factor+"^"+stages+" = "+answer+"."};
    }
    const day=10+3*d+i*2, steps=i%3+1;
    return {prompt:"The ideal pond is full on day "+day+". On what day was it "+(steps===1?"half":steps===2?"one quarter":"one eighth")+" full?",
      answer:day-steps,wrong:[day+steps,day-steps-1,day-steps+1],hint:"Reverse one daily doubling for each factor of 2 in the denominator.",
      explain:"Go back "+steps+" day"+(steps===1?"":"s")+" to day "+(day-steps)+"."};
  }
  function stop(){clearInterval(timer);timer=null;}
  function finish(){
    stop();
    const score=run.points, bestKey=run.mode+":"+run.difficulty;
    stats.xp+=score;
    stats.best[bestKey]=Math.max(stats.best[bestKey]||0,score);
    if(run.correct>=4&&!stats.badges.includes(names[run.mode]))stats.badges.push(names[run.mode]);
    if(stats.xp>=100&&!stats.badges.includes("Exponent Explorer"))stats.badges.push("Exponent Explorer");
    if(stats.badges.filter(name=>Object.values(names).includes(name)).length===7&&!stats.badges.includes("Arena Champion"))stats.badges.push("Arena Champion");
    try{localStorage.setItem(key,JSON.stringify(stats));}catch{/* Current run still completes. */}
    board.hidden=true;
    summary.textContent="Run complete. "+run.correct+" / 5 correct, "+score+" / 50 points, "+stats.xp+" XP total. "+
      (run.mode==="battle"?"Rival: "+run.bot+" points. "+(score>run.bot?"You won.":score===run.bot?"Draw.":"The rival won."):"");
    badges.textContent=stats.badges.length?"Unlocked: "+stats.badges.join(" · "):"Try at least four correct answers for a badge.";
    get("[data-start]").disabled=false;
    get("[data-start]").focus();
    run=null;
  }
  function answer(value,expired=false){
    if(!run||run.locked)return;
    stop();run.locked=true;
    const correct=String(value)===String(run.question.answer),points=correct?(run.hinted?6:10):0;
    run.points+=points;
    run.correct+=correct?1:0;
    if(run.mode==="battle"&&(run.index+run.difficulty)%3!==0)run.bot+=8;
    for(const button of options.querySelectorAll("button"))button.disabled=true;
    hintButton.disabled=true;
    feedback.textContent=(expired?"Time expired. ":correct?"Correct. ":"Try the rule on the next round. ")+run.question.explain+
      (points?" +"+points+" points.":"");
    next.hidden=false;next.textContent=run.index===4?"Finish run":"Next round";
    next.focus();
  }
  function showRound(){
    const index=run.index;
    run.question=generate(index);run.hinted=false;run.locked=false;
    const q=run.question;
    details.textContent="Round "+(index+1)+" of 5 · "+run.points+" points"+
      (run.mode==="battle"?" · Rival "+run.bot:"")+(run.mode==="escape"?" · "+run.correct+" doors unlocked":"");
    story.textContent=stories[run.mode];
    feedback.textContent="";hintText.hidden=true;hintButton.disabled=false;next.hidden=true;
    question.textContent=q.prompt;
    options.replaceChildren(...optionSet(q.answer,q.wrong).map(value=>{
      const button=document.createElement("button");button.type="button";button.textContent=value;
      button.addEventListener("click",()=>answer(value));return button;
    }));
    board.hidden=false;question.focus();stop();
    if(run.timed){
      const seconds={1:35,2:25,3:15}[run.difficulty];
      expires=Date.now()+seconds*1000;
      const update=()=>{
        const remaining=Math.max(0,Math.ceil((expires-Date.now())/1000));
        clock.textContent=remaining+" seconds left";
        if(!remaining)answer(null,true);
      };
      update();timer=setInterval(update,150);
    }else{
      clock.textContent="Untimed practice";
    }
  }
  get("[data-start]").addEventListener("click",()=>{
    run={mode:mode.value,difficulty:Number(level.value),timed:timed.checked,index:0,points:0,bot:0,correct:0,offset:Math.floor(Math.random()*12)};
    get("[data-start]").disabled=true;summary.textContent="";
    showRound();
  });
  next.addEventListener("click",()=>{if(run.index===4)finish();else{run.index++;showRound();}});
  hintButton.addEventListener("click",()=>{
    if(!run||run.locked)return;
    run.hinted=true;hintText.hidden=false;hintText.textContent=run.question.hint;
  });
  get("[data-arena-abandon]").addEventListener("click",()=>{
    stop();run=null;board.hidden=true;get("[data-start]").disabled=false;profile();get("[data-start]").focus();
  });
  mode.addEventListener("change",()=>{if(!run)profile();});
  level.addEventListener("change",()=>{if(!run)profile();});
  document.querySelector("[data-compare-expressions]")?.addEventListener("submit",event=>{
    event.preventDefault();
    const form=event.currentTarget, out=form.querySelector("[role=status]");
    try{
      const a=M.expression(form.elements.a.value),b=M.expression(form.elements.b.value);
      const difference=a.n*b.d-b.n*a.d;
      const short=value=>{ const s=M.show(value); return s.length>100?s.slice(0,92)+"…":s; };
      out.textContent=(difference===0n?"The expressions are equal.":difference>0n?"Expression A is greater.":"Expression B is greater.")+
        " A = "+short(a)+". B = "+short(b)+".";
    }catch(error){out.textContent=error.message;}
  });
  profile();
})();
