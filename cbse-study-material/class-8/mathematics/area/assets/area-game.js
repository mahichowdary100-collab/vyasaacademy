(() => {
  "use strict";
  const host=document.querySelector("[data-area-game]"), missions=window.VyasaAreaMissions;
  if(!host||!missions?.length)return;
  const el=s=>host.querySelector("[data-"+s+"]");
  const labs=missions.map(mission=>mission.lab);
  const storeKey="vyasa:class8:area:game";
  let medals={}, bestBot=0;
  try{medals=JSON.parse(localStorage.getItem(storeKey))??{};bestBot=Number(localStorage.getItem(storeKey+":bot")||0);}catch{}
  let index=0,turn=0,correct=0,bot=0,botMode=false,answered=false,items=missions[0].items,startTime=0,clock=0,hints=0,remainingBudget=0;
  const seconds=()=>({easy:45,standard:30,challenge:20})[el("difficulty").value];
  const make=(text,click)=>{
    const b=document.createElement("button");b.type="button";b.textContent=text;b.addEventListener("click",click);return b;
  };
  function score(){
    const completed=Object.keys(medals).length;
    const xp=completed*30+bestBot*10;
    const budget=el("budget");
    budget.hidden=botMode;
    budget.textContent=remainingBudget.toLocaleString("en-IN")+" rupees left in this mission’s project budget.";
    const badge=completed===10?"Master Architect":completed>=5?"Design Lead":completed>=1?"Apprentice Surveyor":"No badge yet";
    el("score").textContent=completed+" of 10 missions mastered · "+badge+" · "+xp+" XP · Round score "+correct+"/"+items.length+(botMode?" · Bot score "+bot+"/"+items.length:"");
  }
  function show(focus=false){
    const q=items[turn];
    answered=false;hints=0;clearInterval(clock);
    el("title").textContent=botMode?"Area Bot":missions[index].title;
    el("goal").textContent=botMode?"Beat the bot over five questions. A correct answer within "+seconds()+" seconds earns the point before the bot.":missions[index].goal;
    el("lab-link").hash=botMode?"":labs[index];
    el("prompt").textContent="Question "+(turn+1)+" of "+items.length+" · "+q.prompt;
    el("choices").replaceChildren(...q.options.map((option,j)=>make(option,()=>{
      if(answered)return;
      answered=true;clearInterval(clock);
      if(j===q.correct)correct++;
      if(!botMode) remainingBudget-=q.expense+(j===q.correct?0:Math.ceil(q.expense/10));
      if(botMode&&(performance.now()-startTime>seconds()*1000||j!==q.correct))bot++;
      el("feedback").textContent=(j===q.correct?"Correct. ":"Try the worked approach. ")+q.answer;
      for(const b of el("choices").querySelectorAll("button"))b.disabled=true;
      el("next").disabled=false;el("next").focus();score();
    })));
    startTime=performance.now();
    el("time").textContent="";
    if(el("timer").checked){
      const tick=()=>{
        const remaining=Math.max(0,Math.ceil(seconds()-(performance.now()-startTime)/1000));
        el("time").textContent=remaining+" seconds";
        if(!remaining){
          answered=true;clearInterval(clock);
          if(botMode)bot++;
          else remainingBudget-=q.expense+Math.ceil(q.expense/10);
          el("feedback").textContent="Time is up. "+q.answer;
          for(const b of el("choices").querySelectorAll("button"))b.disabled=true;
          el("next").disabled=false;el("next").focus();score();
        }
      };
      clock=setInterval(tick,250);tick();
    }
    el("feedback").textContent="";
    el("next").disabled=true;
    el("next").textContent=turn+1===items.length?"Finish round":"Next question";
    el("hint").disabled=false;
    if(focus)el("title").focus();score();
  }
  function begin(i,botRound=false,focus=true){
    index=i;turn=0;correct=0;bot=0;botMode=botRound;remainingBudget=missions[i].budget;
    items=botRound?Array.from({length:5},(_,n)=>missions[(n*3+Math.floor(Date.now()/1000))%missions.length].items[n%3]):missions[index].items;
    if(!botRound&&el("difficulty").value==="easy")items=items.slice(0,2);
    if(!botRound&&el("difficulty").value==="challenge")items=[...items,missions[index].advanced];
    Array.from(el("mission-nav").children).forEach((b,j)=>b.setAttribute("aria-pressed",String(!botMode&&j===i)));
    el("bot").setAttribute("aria-pressed",String(botMode));
    show(focus);
  }
  missions.forEach((mission,i)=>el("mission-nav").append(make((i+1)+". "+mission.title,()=>begin(i))));
  el("next").addEventListener("click",()=>{
    if(!answered)return;
    if(turn+1<items.length){turn++;show(true);return;}
    if(!botMode&&correct===items.length&&remainingBudget>=0){
      medals[index]=true;
      try{localStorage.setItem(storeKey,JSON.stringify(medals));}catch{}
    }
    if(botMode&&correct>bestBot){
      bestBot=correct;
      try{localStorage.setItem(storeKey+":bot",String(bestBot));}catch{}
    }
    el("choices").replaceChildren();
    el("next").disabled=true;el("hint").disabled=true;
    el("feedback").textContent=botMode?(correct>bot?"You beat the bot.":correct===bot?"The round is tied.":"The bot won this round."):((correct===items.length&&remainingBudget>=0)?"Mission mastered. Pick the next mission.":"Review the worked answers and retry to master this mission.");
    el("title").focus();score();
  });
  el("hint").addEventListener("click",()=>{
    if(answered)return;
    const limit=items[turn].steps.length;
    hints=Math.min(hints+1,limit);
    el("feedback").textContent=items[turn].steps.slice(0,hints).join(" ");
  });
  el("reset").addEventListener("click",()=>begin(index,botMode));
  el("bot").addEventListener("click",()=>begin(index,true));
  el("difficulty").addEventListener("change",()=>begin(index,botMode,false));
  el("timer").addEventListener("change",()=>begin(index,botMode,false));
  el("results").addEventListener("click",()=>{
    el("certificate").textContent=Object.keys(medals).length+" of 10 missions mastered. Best Bot round "+bestBot+" of 5.";
    document.body.dataset.printCertificate="";
    try{window.print();}finally{delete document.body.dataset.printCertificate;}
  });
  begin(0,false,false);
})();
