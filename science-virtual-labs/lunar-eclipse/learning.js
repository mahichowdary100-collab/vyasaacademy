(() => {
  "use strict";
  const $=selector=>document.querySelector(selector);
  const el=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
  const button=(label,fn)=>{const b=el("button",label);b.type="button";b.addEventListener("click",fn);return b;};
  const percent=value=>(value*100).toFixed(1)+"%";
  const titleCase=value=>value[0].toUpperCase()+value.slice(1);
  const types=[
    ["normal","Normal Full Moon","The Moon is outside both shadow regions.","A full Moon alone does not guarantee an eclipse."],
    ["penumbral","Penumbral eclipse","Part of the solar disc is blocked from some points on the Moon.","The dimming can be subtle. Check that umbra coverage stays at zero."],
    ["partial","Partial eclipse","Part of the Moon enters the umbra, making a much darker curved edge.","Describe partial umbra coverage, not just reduced brightness."],
    ["total","Total eclipse","The whole lunar disc enters the umbra, where filtered light may give it a copper tint.","Total describes geometric coverage. The colour varies."]
  ];
  const lessons=[
    ["Sun, Earth and Moon","A lunar eclipse requires Earth to stand between the Sun and Moon. Compare this arrangement with a normal full Moon.","normal","Move the Sun until the Moon is on the Sun-facing side of Earth.",s=>s.x<0,"A foreground Moon cannot enter Earth’s backward shadow."],
    ["Formation of the shadow","The finite Sun makes a narrowing umbra and a widening penumbra.","central","Turn on the shadow and switch to Side view.",s=>s.shadow&&s.view==="side","The side view shows where the shadow extends beyond Earth."],
    ["Umbra and penumbra","Earth blocks all direct sunlight in the umbra and some in the penumbra.","penumbral","Find a state with positive penumbra coverage and zero umbra.",s=>s.inPenumbra>0&&s.inUmbra===0,"Only the outer shadow touches the Moon."],
    ["Formation of a lunar eclipse","When the Moon crosses the shadow near full phase, its disc becomes eclipsed.","sequence","Move to any eclipsed position while the Moon is behind Earth.",s=>s.type!=="none"&&s.x>0,"Earth is between the Sun and Moon in the model."],
    ["Penumbral eclipse","A penumbral eclipse can be difficult to see because the Sun remains partly visible from the Moon.","normal","Create a penumbral eclipse.",s=>s.type==="penumbral","The Moon is touched by the penumbra only."],
    ["Partial eclipse","A partial lunar eclipse begins when the Moon enters the umbra without fitting entirely within it.","penumbral","Create a partial eclipse and inspect the coverage.",s=>s.type==="partial","The coverage is above 0% and below 100%."],
    ["Total eclipse and copper colour","Sunlight filtered and refracted through Earth’s atmosphere can make lunar totality red.","partial","Create totality and observe it from Earth.",s=>s.type==="total"&&s.view==="observer","The entire disc is in the umbra. The simulated colour is illustrative."],
    ["Why eclipses are uncommon","The orbit is inclined. A full Moon far from a crossing node usually misses the shadow.","central","At an inclination of 5° or more, show a full Moon with no eclipse.",s=>s.incline>=5&&s.phase==="Full Moon"&&s.x>0&&s.type==="none","Full phase and orbital alignment are different conditions."]
  ];
  const missions=[
    ["Shadow Hunter","Find a penumbral eclipse with no umbral coverage.","Move just inside P1 or just before P4.",s=>s.type==="penumbral"],
    ["Perfect Alignment","Make a central total eclipse with the centre within 100 km of the shadow axis.","Try a near-zero node orientation and a near-zero Moon position.",s=>s.type==="total"&&s.offset<=100],
    ["Partial Shadow","Create a partial lunar eclipse.","Between U1 and U2, some of the Moon overlaps the umbra.",s=>s.type==="partial"],
    ["Blood Moon","Use the Earth observer view in totality with the clear-atmosphere model. Which process brings reddish light into the shadow?","Earth’s atmosphere bends and filters sunlight.",s=>s.type==="total"&&s.view==="observer"&&s.air===0,["Refraction and scattering in Earth’s atmosphere","Light produced by lunar rock","Reflection from Mars"]],
    ["Orbital Mystery","Show a full Moon above or below the shadow. Why does this happen?","Choose a node angle well away from conjunction and keep nonzero inclination.",s=>s.phase==="Full Moon"&&s.incline>=5&&s.type==="none",["The orbit is inclined, and the full Moon is away from a node","The Moon stops rotating","Earth does not cast a shadow every month"]],
    ["Master Astronomer","Solve the final alignment task.","Use the coverage and distance measurements to verify the result.",()=>false]
  ];
  const questions=[
    ["Which object lies between the other two in a lunar eclipse?","Earth","Moon","Sun","Earth intercepts direct sunlight that would reach the Moon."],
    ["At which phase can a lunar eclipse occur?","Full Moon","New Moon","First quarter","The Moon must lie on the side of Earth away from the Sun."],
    ["What is the umbra?","The region where direct sunlight is fully blocked","The brightest part of the Moon","A lunar crater","The whole solar disc is hidden from a point in the umbra."],
    ["What is the penumbra?","The region where only part of the Sun is hidden","The full shadow","The edge of the Moon’s orbit","A point in the penumbra still receives some direct sunlight."],
    ["What defines totality?","The entire Moon is inside the umbra","The Moon looks orange","The Moon is at the farthest point of its orbit","Totality is defined by geometric coverage."],
    ["Which lunar eclipse can be hardest to see?","Penumbral","Total","Partial","Only a portion of the Sun is obscured from the affected surface."],
    ["How is a lunar eclipse normally observed safely?","Look at the Moon with unaided eyes","Look straight at the Sun","Use an unfiltered telescope aimed at the Sun","The eclipsed Moon is safe to look at. Solar viewing has different requirements."],
    ["Which body supplies the light normally seen from the Moon?","Sun","Earth’s core","Jupiter","The Moon reflects sunlight."],
    ["What causes normal Moon phases?","Our changing view of the sunlit hemisphere","Earth’s shadow every week","Changes in the Moon’s physical size","Ordinary phases concern illumination and viewpoint."],
    ["Which term describes the height of the Moon’s orbit relative to Earth’s orbital plane?","Inclination describes the angle between the planes","Phase describes that angle","Umbra describes that angle","Inclination is an angle; the resulting height changes with orbital position."],
    ["In the alignment drawing, which object creates the shadow that reaches the Moon?","Earth","Moon","Sun","Earth lies between the extended Sun and Moon.","eclipse-fallback.png"],
    ["Which term describes the narrower inner region in the drawing?","Umbra","Penumbra","Node","Sunlight is fully blocked within the narrower inner shadow.","eclipse-fallback.png"],
    ["What region causes the nearly circular dark bite in this model view?","Umbra","A lunar sea","The Moon’s unlit phase side","The dark bite is where Earth blocks direct sunlight.","partial.webp"],
    ["What can we conclude from this dimmed view and a model result of zero umbra coverage?","Only the penumbra reaches the visible lunar disc","The Moon is entirely in the umbra","The Moon is between Earth and the Sun","A penumbral eclipse has only partial obstruction of direct sunlight.","penumbral.webp"],
    ["Which atmosphere phenomenon explains the copper tint in this model?","Sunlight bends through Earth’s atmosphere and is filtered","The Moon emits visible red light","The Sun switches to emitting red light only","Some longer-wavelength light reaches the Moon through Earth’s atmosphere.","total.webp"],
    ["Why does a typical full Moon miss Earth’s shadow?","The Moon’s orbit is inclined and the Moon is often away from a node","Earth is too small to cast a shadow","The Sun’s light goes out","Position relative to a node matters at full phase."],
    ["Why can observers far apart both see a lunar eclipse?","Both can see the same Moon above their local horizon","Earth moves its shadow to both countries","Both must stand in the Moon’s solar-eclipse path","The lunar disc itself changes appearance."],
    ["Why does a penumbral eclipse leave the Moon relatively bright?","The Moon still receives some direct sunlight","Earth’s atmosphere amplifies all sunlight","The Moon emits light","Earth conceals part of the Sun rather than all of it."],
    ["Why might two total lunar eclipses have different colours?","Earth’s atmosphere can contain different amounts of dust and haze","The Moon becomes a different kind of rock","The Sun changes position around the Moon","Atmospheric conditions can alter how much filtered sunlight reaches the Moon."],
    ["Does synchronous rotation cause eclipses?","No. Eclipse alignment comes from position and shadow intersection","Yes. It blocks the Moon’s view of the Sun","Yes. It makes one hemisphere permanently dark","Synchronous rotation explains the familiar near side."],
    ["An observation shows 0% umbra and 32% penumbra-only. What is the classification?","Penumbral","Total","No eclipse","Some of the disc is in the outer shadow, and none is in the inner one."],
    ["An observation shows 40% umbra coverage. What has happened?","The eclipse is partial","The event is total","It is a normal full Moon","More than zero but less than 100% is partial umbral coverage."],
    ["What does P1 mark for an incoming trajectory?","The first external contact with the penumbra","The first moment of totality","The closest approach to the shadow axis","A tangential contact is the boundary where geometric overlap begins."],
    ["A timeline shows P1, U1, greatest, U4 and P4. Which kind of eclipse reaches greatest?","Partial","Total","Only penumbral","U2 and U3 are absent, so the eclipse does not become total."],
    ["Which measurement describes the fraction of the lunar disc in the umbra?","Geometric area coverage","The lighting index","Orbital inclination","Coverage measures area. Brightness is a different quantity."]
  ];
  const liveQuestions=[
    ["Use the model to create a penumbral eclipse with zero umbra coverage.",s=>s.type==="penumbral","Adjust toward the boundary of Earth’s outer shadow."],
    ["Arrange a partial eclipse with the Moon partly inside Earth’s umbra.",s=>s.type==="partial","Look for nonzero umbral coverage below 100%."],
    ["Create totality and set the view to Earth observer.",s=>s.type==="total"&&s.view==="observer","The observer view should report 100% umbral coverage."],
    ["Create an uneclipsed full Moon while keeping the orbit inclined at least 5°.",s=>s.type==="none"&&s.phase==="Full Moon"&&s.incline>=5,"Move the node away from opposition so the disc misses the shadow."],
    ["Create totality with the Moon’s centre within 100 km of the axis.",s=>s.type==="total"&&s.offset<=100,"Centre the trajectory close to the shadow axis."]
  ];
  const storage="vyasa-lunar-lab-v1";
  function load(){
    try{const saved=JSON.parse(localStorage.getItem(storage));if(saved&&["lessons","missions","quiz","records"].every(k=>Array.isArray(saved[k])))return saved;}catch{/* Fresh progress. */}
    return {lessons:[],missions:[],quiz:[],records:[]};
  }
  window.installLunarLearning=({get,apply,download})=>{
    const state=load();
    const save=()=>{try{localStorage.setItem(storage,JSON.stringify(state));return true;}catch{return false;}};
    const add=(kind,value)=>{if(!state[kind].includes(value))state[kind].push(value);save();scores();};
    const jump=()=>$("#experiment").scrollIntoView();
    function scores(){
      $("#lesson-count").textContent=state.lessons.length+" / 8 lessons";
      $("#score").textContent=state.missions.length+" / 6 missions";
      $("#quiz-score").textContent=state.quiz.length+" / 30 correct";
      $("#certificate").disabled=state.missions.length!==6;
      $("#badges").textContent=[
        [state.lessons.length>0,"Young Astronomer"],[state.missions.includes(0),"Penumbra Explorer"],
        [state.lessons.includes(1),"Shadow Scientist"],[state.missions.includes(1),"Umbra Master"],
        [state.missions.includes(2),"Eclipse Detective"],[state.missions.includes(3),"Blood Moon Scientist"],
        [state.missions.includes(4),"Orbital Mechanics Explorer"],[state.missions.length===6,"Eclipse Commander"]
      ].filter(([has])=>has).map(([,name])=>name).join(" · ");
    }
    types.forEach(([file,heading,description,tip])=>{
      const article=el("article"), image=el("img");
      image.src="assets/"+file+".webp";image.alt=heading+" simulated from NASA lunar terrain";image.loading="lazy";image.width=480;image.height=480;
      const zoom=button("Enlarge "+heading,()=>{
        const large=$("#image-dialog img");large.src=image.src;large.alt=image.alt;
        if($("#image-dialog").showModal)$("#image-dialog").showModal();
      });
      zoom.replaceChildren(image);zoom.setAttribute("aria-label","Enlarge "+heading);
      article.append(zoom,el("h4",heading),el("p",description),el("small",tip));$("#gallery").append(article);
    });
    $("#close-image").addEventListener("click",()=>$("#image-dialog").close());
    lessons.forEach(([name,explanation,preset,task,check,feedback],index)=>{
      const panel=el("details");panel.className="panel";
      const result=el("p");result.setAttribute("role","status");
      const open=button("Load experiment",()=>{apply(preset);jump();});
      const verify=button("Check observation",()=>{
        if(check(get())){result.textContent="Correct. "+feedback;add("lessons",index);}
        else result.textContent="This setup has not reached the requested condition. Check the observation panel and try again.";
      });
      panel.append(el("summary",(index+1)+". "+name),el("p",explanation),el("p",task),open,verify,result);$("#lessons").append(panel);
    });
    const choice=$("#mission"), reasoning=$("#mission-reason"), missionStatus=$("#mission-status");
    missions.forEach(([name],i)=>choice.add(new Option((i+1)+". "+name,i)));
    let master=0;
    function updateMission(){
      const i=Number(choice.value), data=missions[i];
      if(i===5)master=Math.floor(Math.random()*liveQuestions.length);
      $("#mission-text").textContent=i===5?liveQuestions[master][0]:data[1];
      reasoning.replaceChildren();
      reasoning.hidden=!data[4];
      if(data[4]){
        const label=el("label","Scientific explanation"), select=el("select");
        select.add(new Option("Choose an explanation",""));
        [1,2,0].forEach(n=>select.add(new Option(data[4][n],n)));
        label.append(select);reasoning.append(label);
      }
      missionStatus.textContent=state.missions.includes(i)?"Mission completed. Try it again with different settings.":"";
    }
    choice.addEventListener("change",updateMission);
    $("#mission-hint").addEventListener("click",()=>{
      const i=Number(choice.value);missionStatus.textContent=i===5?liveQuestions[master][2]:missions[i][2];
    });
    $("#mission-check").addEventListener("click",()=>{
      const i=Number(choice.value),data=missions[i],valid=i===5?liveQuestions[master][1]:data[3];
      if(valid(get())&&(!data[4]||reasoning.querySelector("select").value==="0")){
        add("missions",i);missionStatus.textContent="Mission complete. Your measured setup and explanation meet the objective.";
      }else missionStatus.textContent="Keep experimenting. The current setup or explanation does not meet this mission’s objective.";
    });
    $("#certificate").addEventListener("click",()=>{
      const canvas=el("canvas");canvas.width=1300;canvas.height=760;
      const ctx=canvas.getContext("2d");
      ctx.fillStyle="#101c35";ctx.fillRect(0,0,1300,760);
      ctx.strokeStyle="#f0c17b";ctx.lineWidth=5;ctx.strokeRect(32,32,1236,696);
      ctx.fillStyle="#f0c17b";ctx.textAlign="center";ctx.font="700 34px system-ui";ctx.fillText("VYASA ACADEMY",650,174);
      ctx.fillStyle="#fff";ctx.font="700 79px Georgia";ctx.fillText("Eclipse Commander",650,346);
      ctx.font="32px system-ui";ctx.fillText("Completed all six Virtual Lunar Eclipse Laboratory missions",650,490);
      canvas.toBlob(blob=>{if(blob)download("vyasa-eclipse-commander.png",blob);});
    });
    let questionIndex=0;
    function renderQuestion(){
      const root=$("#question");root.replaceChildren();
      const index=questionIndex, q=questions[index], live=liveQuestions[index-25];
      const type=index<10?"Basic":index<15?"Diagram":index<20?"Reasoning":index<25?"Competency":"Simulation";
      root.append(el("p",(index+1)+" / 30 · "+type+" · "+(index<10?"Foundation":index<25?"Standard":"Challenge")),el("h3",q?q[0]:live[0]));
      if(q?.[5]){const image=el("img");image.src="assets/"+q[5];image.alt=q[5]==="eclipse-fallback.png"?"Sun, Earth and Moon with the shadow extending from the middle body":"Simulated lunar disc";image.width=230;root.append(image);}
      let choices;
      if(q){
        choices=el("fieldset");choices.className="quiz-options";choices.append(el("legend","Choose one answer"));
        const offset=index%3;
        for(let i=0;i<3;i++){
          const n=(i+offset)%3, label=el("label"), radio=el("input");
          radio.type="radio";radio.name="quiz-answer";radio.value=n;
          label.append(radio,document.createTextNode(" "+q[n+1]));choices.append(label);
        }
        root.append(choices);
      }
      const feedback=el("p");feedback.className="quiz-feedback";feedback.setAttribute("role","status");
      const actions=el("div");actions.className="actions";
      const evaluate=button("Check answer",()=>{
        const selected=choices?.querySelector("input:checked");
        if(q&&!selected){feedback.textContent="Choose an answer first.";return;}
        const correct=q?selected.value==="0":live[1](get());
        if(correct){add("quiz",index);feedback.textContent="Correct. "+(q?q[4]:live[2]);}
        else feedback.textContent="Try again. "+(q?q[4]:live[2]);
      });
      const back=button("Previous",()=>{questionIndex--;renderQuestion();});
      const next=button("Next question",()=>{questionIndex++;renderQuestion();});
      back.disabled=index===0;next.disabled=index===29;
      if(live)actions.append(button("Go to controls",jump));
      actions.append(evaluate,back,next);root.append(actions,feedback);
    }
    const form=$("#observations"), notice=$("#notebook-status");
    let editing=null;
    function currentSnapshot(){
      const s=get();
      return {type:s.type,travel:s.travel,incline:s.incline,umbra:s.inUmbra,penumbra:s.inPenumbra,node:s.node,bearing:s.bearing,solarDistance:s.solarDistance,lunarDistance:s.lunarDistance};
    }
    function description(record){
      const s=record.snapshot;
      return record.title+"\nPredicted: "+record.prediction+"\nObserved: "+titleCase(s.type)+
        "\nPosition: "+Math.round(s.travel)+" · Inclination: "+s.incline+"° · Node: "+s.node+"° · Sun direction: "+s.bearing+"°"+
        "\nUmbra: "+percent(s.umbra)+" · Penumbra only: "+percent(s.penumbra)+"\nExplanation: "+record.reason+"\nConclusion: "+record.conclusion;
    }
    function clear(){editing=null;form.reset();$("#capture-label").textContent="Saving records the current simulation settings and coverage.";}
    function renderRecords(){
      const list=$("#records");list.replaceChildren();
      for(const record of state.records){
        const li=el("li",record.title+" · "+titleCase(record.snapshot.type)+" · "+percent(record.snapshot.umbra)+" umbra");
        li.append(button("Edit",()=>{
          editing=record.id;
          for(const name of ["title","prediction","reason","conclusion"])form.elements.namedItem(name).value=record[name];
          $("#capture-label").textContent="Editing text. The saved simulation measurement will stay attached.";
          form.elements.namedItem("title").focus();
        }),button("Delete",()=>{
          state.records=state.records.filter(row=>row.id!==record.id);if(editing===record.id)clear();save();renderRecords();
        }));
        list.append(li);
      }
    }
    form.addEventListener("submit",event=>{
      event.preventDefault();
      const data=Object.fromEntries(new FormData(form));
      if(!data.title.trim()){notice.textContent="Enter an experiment name.";return;}
      if(editing===null&&state.records.length>=50){notice.textContent="The notebook has 50 records. Export or delete one before adding more.";return;}
      const previous=state.records.find(row=>row.id===editing);
      const record={...data,id:editing??String(Date.now()),snapshot:previous?.snapshot??currentSnapshot()};
      if(previous)state.records=state.records.map(row=>row.id===editing?record:row);else state.records.push(record);
      notice.textContent=save()?"Observation saved on this browser.":"Saved for this session. Export a copy before leaving.";
      clear();renderRecords();
    });
    $("#new-record").addEventListener("click",clear);
    $("#export-records").addEventListener("click",()=>download("lunar-eclipse-observations.txt",new Blob([state.records.map(description).join("\n\n")],{type:"text/plain"})));
    $("#print-records").addEventListener("click",()=>{
      const print=el("pre","Vyasa Academy · Lunar Eclipse Observations\n\n"+state.records.map(description).join("\n\n"));print.id="printed";
      document.body.classList.add("print-records");document.body.append(print);
      try{window.print();}finally{print.remove();document.body.classList.remove("print-records");}
    });
    $("#reset-records").addEventListener("click",()=>{
      if(state.records.length&&!window.confirm("Delete all saved lunar eclipse observations on this browser?"))return;
      state.records=[];save();clear();renderRecords();notice.textContent="Notebook cleared.";
    });
    updateMission();renderQuestion();renderRecords();scores();
  };
})();
