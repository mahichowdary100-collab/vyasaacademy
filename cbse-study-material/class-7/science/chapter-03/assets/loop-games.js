(() => {
  "use strict";
  const root = document.querySelector("[data-loop-games]");
  const M = window.ElectricCircuit;
  if (!root || !window.LoopGameData || !M) return;
  const data = window.LoopGameData;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-loop-stage]");
  const summary = root.querySelector("[data-loop-summary]");
  const notebook = "vyasa:class7:loop-games";
  const titles = {
    torch:"Torch Rescue", switches:"Switch Control Room", led:"LED Polarity Lab",
    schematic:"Circuit Blueprint Studio", materials:"Materials Detective", bot:"Beat the Electricity Bot"
  };
  let records = {};
  try { records = JSON.parse(localStorage.getItem(notebook)) || {}; } catch {}
  let clock;
  const node = (tag, text = "", props = {}) => Object.assign(document.createElement(tag), {textContent: text, ...props});
  function action(label, activate) {
    const button = node("button", label, {type:"button"});
    button.addEventListener("click", activate);
    return button;
  }
  function update() {
    const count = Object.keys(records).length;
    summary.textContent = count + " / 60 missions complete";
    for (const card of gallery.querySelectorAll("[data-world]")) {
      const count = Object.keys(records).filter(id => id.startsWith(card.dataset.world + "-")).length;
      card.querySelector("[data-world-progress]").textContent = count + " / 10 missions";
    }
  }
  function library() {
    clearInterval(clock);
    stage.hidden = true;
    stage.replaceChildren();
    gallery.hidden = false;
    update();
  }
  function play(world, index = 0) {
    clearInterval(clock);
    stage.replaceChildren();
    stage.hidden = false;
    gallery.hidden = true;
    const id = world + "-" + index;
    const header = node("h2", titles[world] + " · Mission " + (index + 1));
    const chooser = node("select");
    for (let i=0; i<10; i++) chooser.add(new Option("Mission " + (i+1), i, false, i===index));
    chooser.addEventListener("change", () => play(world, Number(chooser.value)));
    const label = node("label", "Select mission ");
    label.append(chooser);
    const canvas = node("canvas", "", {width:720,height:360});
    canvas.setAttribute("role","img");
    const ctx = canvas.getContext("2d");
    const prompt = node("p");
    const work = node("div", "", {className:"loop-game-work"});
    const status = node("p", records[id] ? "Mission previously completed. Replay any time." : "");
    status.setAttribute("role","status");
    const next = action(index===9 ? "Return to games" : "Next mission", () => index===9 ? library() : play(world,index+1));
    next.disabled = !records[id];
    const retry = action("Restart mission", () => play(world,index));
    const setup = node("div", "", {className:"integer-controls"});
    setup.append(action("All games",library),label,retry,next);
    stage.append(header,setup,prompt,canvas,work,status);
    function complete(message) {
      status.textContent = message;
      clearInterval(clock);
      records[id] = true;
      try { localStorage.setItem(notebook,JSON.stringify(records)); } catch {}
      next.disabled = false;
      update();
    }
    function describe(text) {
      canvas.setAttribute("aria-label",text);
    }
    function clear() {
      ctx.fillStyle = "#eff5fc";
      ctx.fillRect(0,0,720,360);
    }
    function line(a,b,color="#23486a",width=3) {
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.stroke();
    }
    function caption(text,point) {
      ctx.fillStyle="#233f5f";
      ctx.font="600 20px system-ui";
      ctx.textAlign="center";
      ctx.fillText(text,...point,690);
    }
    function choices(values, check) {
      const row=node("div","",{className:"integer-controls"});
      for (const value of values) row.append(action(String(value),()=>check(value)));
      work.append(row);
    }
    function panel(text,colour,x,y,w,h){
      ctx.fillStyle=colour;ctx.fillRect(x,y,w,h);
      ctx.strokeStyle="#395878";ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
      caption(text,[x+w/2,y+h/2+7]);
    }
    function feedback(copy){status.textContent=copy;}

    const drawCircuit = state => {
      const result = M.analyse(state);
      const screen = key => {
        const [x,y] = M.point(key);
        return [82+x*61,18+y*60];
      };
      clear();
      for (const [a,b] of state.wires) line(screen(a),screen(b),"#265576",4);
      const names = [];
      for (const [partIndex,part] of state.parts.entries()) {
        const [a,b] = M.terminals(part).map(screen);
        const x=(a[0]+b[0])/2, y=(a[1]+b[1])/2;
        const label=M.types[part.kind];
        const source=part.kind==="cell"||part.kind==="battery";
        const load=part.kind==="lamp"||part.kind==="led";
        const lit=result.lit.includes(partIndex);
        const condition=part.kind==="switch"?(part.on?"closed":"open"):load?(lit?"lit":part.on?"dark":"broken"):"";
        for(const [u,v] of [a,b]){
          ctx.fillStyle="#163b58";ctx.beginPath();ctx.arc(u,v,4,0,Math.PI*2);ctx.fill();
        }
        if(part.kind==="switch"){
          line(a,part.on?b:[b[0]-8,b[1]-19],part.on?"#177758":"#a33d37",5);
        }else if(source){
          line(a,[x-4,y]);line([x+5,y],b);
          line([x-4,y-15],[x-4,y+15]);line([x+5,y-8],[x+5,y+8]);
          if(part.kind==="battery"){line([x-13,y-12],[x-13,y+12]);line([x-19,y-6],[x-19,y+6]);}
        }else{
          if(part.kind==="led"){
            const direction=Math.sign(b[0]-a[0]);
            line(a,[x-10*direction,y]);line([x+11*direction,y],b);
            ctx.fillStyle=lit?"#d69218":"#426788";ctx.beginPath();
            ctx.moveTo(x-10*direction,y-13);ctx.lineTo(x-10*direction,y+13);ctx.lineTo(x+10*direction,y);ctx.closePath();ctx.fill();
            line([x+11*direction,y-14],[x+11*direction,y+14]);
            line([x,y-15],[x+10,y-25]);line([x+8,y-12],[x+18,y-22]);
          }else{
            panel(load?(lit?"ON":"OFF"):(part.kind==="metal"?"M":"I"),lit?"#ffd77a":"#d6e5f4",x-24,y-16,48,32);
          }
        }
        caption(label,[x,source||part.kind==="switch"?y+54:y+51]);
        names.push(label+(condition?" "+condition:""));
      }
      const text=result.lit.length?"The load lights.":"The load is dark.";
      caption(text,[360,329]);
      describe(names.join(". ")+". "+text+(state.wires.length<4?" There is a missing return connection.":""));
      return result;
    };
    if(world==="torch"){
      const faults=[
        ["open","Close the switch","An open switch interrupts the complete path."],
        ["gap","Restore the missing connection","The return connection is missing."],
        ["broken","Replace the broken lamp","The broken filament opens the shared path."]
      ];
      const [preset,answer,explanation]=faults[(index*7+Math.floor(index/3))%faults.length];
      prompt.textContent="Torch service ticket "+(index+1)+". Inspect the virtual circuit, then select the repair that restores the loop.";
      drawCircuit(M.preset(preset));
      choices(faults.map(fault=>fault[1]),choice=>{
        if(choice!==answer){feedback("That repair leaves the fault in place. Read the circuit again.");return;}
        if(drawCircuit(M.preset("closed")).lit.length) complete(explanation+" The repaired lamp lights.");
      });
    }else if(world==="switches"){
      const state=M.preset("closed");
      const upper={kind:"switch",at:M.key(6,1),turn:0,on:false};
      const lower=state.parts.find(part=>part.kind==="switch");
      lower.on=false;
      state.parts.push(upper);
      state.wires=state.wires.filter(([a,b])=>a!==M.key(4,1)||b!==M.key(9,1));
      state.wires.push([M.key(4,1),M.key(6,1)],[M.key(7,1),M.key(9,1)]);
      const target=[[true,true],[true,false],[false,true],[false,false]][index%4];
      prompt.textContent="Set the top switch "+(target[0]?"closed":"open")+" and the bottom switch "+(target[1]?"closed":"open")+". Observe whether the lamp lights.";
      for(const [name,part] of [["Top",upper],["Bottom",lower]]){
        const toggle=action(name+" switch: open",()=>{
          part.on=!part.on;
          toggle.textContent=name+" switch: "+(part.on?"closed":"open");
          toggle.setAttribute("aria-pressed",String(part.on));drawCircuit(state);
        });
        toggle.setAttribute("aria-pressed","false");work.append(toggle);
      }
      work.append(action("Check switches",()=>{
        const result=drawCircuit(state);
        if(upper.on!==target[0]||lower.on!==target[1]){feedback("Match both switch settings in the mission.");return;}
        complete(result.lit.length?"Both switches close the same path.":"An open switch breaks the shared path.");
      }));
      drawCircuit(state);
    }else if(world==="led"){
      let forward=index%3===2, power=index%3===1?2:1;
      prompt.textContent="Power the protected LED in this virtual model. It needs the forward orientation and the two-cell supply.";
      function draw(){
        const state=M.preset(forward?"led":"reverse");
        if(power===1)state.parts[0].kind="cell";
        return drawCircuit(state);
      }
      const flip=action("Reverse LED",()=>{forward=!forward;draw();feedback(forward?"LED faces forward.":"LED faces in reverse.");});
      work.append(flip);
      choices(["Use one cell","Use two cells"],selection=>{
        power=selection==="Use two cells"?2:1;
        draw();feedback(selection.slice(4)+" selected.");
      });
      work.append(action("Check LED",()=>{
        if(draw().lit.length)complete("The LED is forward-facing and the protected two-cell model lights it.");
        else feedback("Check the diode direction and the supply together.");
      }));
      draw();
    }else if(world==="schematic"){
      const symbols=[
        ["closed","Which component supplies electrical energy?","Cell", "A cell is the circuit’s energy source."],
        ["open","Which component breaks the path?","Switch","The switch contacts are separated."],
        ["closed","Which component changes energy to light and heat?","Lamp","A working filament lamp turns electrical energy into light and heat."],
        ["led","Which component needs correct orientation?","LED","The LED is directional."],
        ["gap","Which part is missing from the return path?","Wire","The line must connect the return path."],
        ["led","Which source is shown with more than one pair of plates?","Battery","Repeated plate pairs denote a battery."],
        ["metal","What does M represent in this tester?","Conducting sample","The metal completes the test path."],
        ["insulator","What does I represent in this tester?","Insulating sample","The insulating bridge leaves the tester dark."],
        ["broken","Which component contains the break in this drawing?","Lamp","The broken filament interrupts the path."],
        ["reverse","Which component could you rotate to correct the directional fault?","LED","Reversing the diode restores the forward orientation."]
      ];
      const [preset,question,ordinal,why]=symbols[index];
      const options=["Cell","Switch","Lamp","LED","Wire","Battery","Conducting sample","Insulating sample"];
      const alternatives=options.filter(name=>name!==ordinal);
      prompt.textContent=question;
      drawCircuit(M.preset(preset));
      const choicesForMission=alternatives.slice(index%4,index%4+3);
      choicesForMission.splice(index%4,0,ordinal);
      choices(choicesForMission,choice=>choice===ordinal?complete(why):feedback("Match the symbol and circuit behaviour to the question."));
    }else if(world==="materials"){
      const samples=[["copper strip",true],["dry rubber strip",false],["aluminium strip",true],["dry plastic ruler",false],
        ["uncoated steel clip",true],["dry glass rod",false],["dry ceramic piece",false],["iron strip",true],
        ["dry wooden stick",false],["brass strip",true]];
      const [sample,conducts]=samples[index];
      let reference=false,tested=false,lit=false;
      prompt.textContent="Classify a "+sample+" using a virtual tester. Check its operation with a reference conductor before testing.";
      clear();panel("Tester ready","#d6e5f4",93,113,534,100);describe("Virtual tester ready for reference check.");
      work.append(action("Check reference",()=>{
        reference=!!drawCircuit(M.preset("metal")).lit.length;
        tested=false;
        feedback("A known conductor lights the reference tester.");
      }),action("Test sample",()=>{
        if(!reference){feedback("Use the reference conductor first.");return;}
        lit=!!drawCircuit(M.preset(conducts?"metal":"insulator")).lit.length;
        tested=true;feedback("The sample makes the tester stay "+(lit?"lit.":"dark."));
      }));
      choices(["Conducts","Insulates in this test"],choice=>{
        if(!tested){feedback("Test the sample before classifying.");return;}
        if((choice==="Conducts")===lit)complete(lit?"The sample completes the checked path.":"The checked tester stays dark with this sample.");
        else feedback("Compare the tested sample with the checked reference.");
      });

    }else{
      const item=data.questions[index];
      prompt.textContent=item.prompt;
      const timerLabel=node("label","Use a 30-second clock ");
      const timer=node("input","",{type:"checkbox"});
      const clockDisplay=node("p","Timer off");
      let deadline=0;
      timerLabel.append(timer);work.append(timerLabel,clockDisplay);
      timer.addEventListener("change",()=>{
        clearInterval(clock);
        if(!timer.checked){deadline=0;clockDisplay.textContent="Timer off";return;}
        deadline=Date.now()+30000;
        clockDisplay.textContent="30 seconds";
        clock=setInterval(()=>{
          const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
          clockDisplay.textContent=left+" seconds";
          if(!left)clearInterval(clock);
        },200);
      });
      clear();panel("Think like a scientist","#c7e6f9",93,113,534,100);
      describe("Electricity reasoning mission. Options are listed below.");
      choices(item.options,value=>{
        if(deadline&&Date.now()>deadline){feedback("Time is up. Restart the mission or turn off the clock.");return;}
        if(value===item.result)complete("Correct. The bot explains: "+item.answer);
        else feedback("Read the conditions and use the evidence before choosing.");
      });
    }
    header.tabIndex=-1;
    header.focus();
  }
  for (const card of gallery.querySelectorAll("[data-world]"))
    card.querySelector("button").addEventListener("click",()=>play(card.dataset.world));
  root.querySelector("[data-loop-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
