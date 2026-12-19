(() => {
  "use strict";
  const root = document.querySelector("[data-find-games]");
  if (!root || !window.UnknownMath) return;
  const M = window.UnknownMath;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-find-stage]");
  const summary = root.querySelector("[data-find-summary]");
  const notebook = "vyasa:class7:find-games";
  const titles = {
    balance: "Balance Engineer", market: "Market Equation Master", geometry: "Blueprint Builder",
    escape: "Equation Escape", tiles: "Signed Tile Workshop", bot: "Beat the Equation Bot"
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
    const work = node("div", "", {className:"find-game-work"});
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
    const x = 7 + index * 2;
    const a = 2 + index % 5;
    const b = 3 + index;
    function field(labelText, target, act) {
      const form = node("form", "", {className:"integer-controls"});
      const input = node("input", "", {type:"text",autocomplete:"off",required:true});
      input.dataset.answer = target;
      const label = node("label",labelText+" ");
      label.append(input);
      form.append(label,node("button","Check",{type:"submit"}));
      form.addEventListener("submit",event=>{
        event.preventDefault();
        try { act(M.constant(input.value)); }
        catch(error) { status.textContent=error.message; }
      });
      work.append(form);
      return input;
    }
    function checkValue(value,target,message){
      if(M.same(value,M.q(target)))complete(message);
      else status.textContent="That value does not balance the equation. Try again.";
    }
    function diagramPanel(text,colour,x0,y0,width,height){
      ctx.fillStyle=colour;
      ctx.fillRect(x0,y0,width,height);
      ctx.strokeStyle="#3d6585";ctx.lineWidth=2;
      ctx.strokeRect(x0,y0,width,height);
      caption(text,[x0+width/2,y0+height/2+7]);
    }
    if (world==="balance") {
      const original = M.parse(a+"x+"+b+"="+(a*x+b));
      let eq = original;
      prompt.textContent="Keep the pans equal. Apply the same operation to both sides until x is on its own.";
      const menu=node("select");
      for(const [v,caption] of [["sub","Subtract"],["add","Add"],["div","Divide"],["mul","Multiply"]])
        menu.add(new Option(caption,v));
      const choice=node("label","Apply to both sides ");
      choice.append(menu);work.append(choice);
      function render(){
        clear();
        line([112,220],[608,220],"#334c70",8);
        line([360,224],[360,309],"#334c70",9);
        line([295,309],[425,309],"#334c70",7);
        diagramPanel(M.affineText(eq.left,eq.v),"#bed9f6",35,103,278,91);
        diagramPanel(M.affineText(eq.right,eq.v),"#ffe2ab",407,103,278,91);
        caption("Equal pan loads",[360,58]);
        describe("Balanced pans displaying "+M.eqText(eq));
      }
      field("Amount","balance",amount=>{
        eq=M.apply(eq,menu.value,amount);
        render();
        if(M.same(eq.left.a,M.q(1))&&!eq.left.b.n&&!eq.right.a.n){
          complete("x = "+M.write(eq.right.b)+". Each step retained an equivalent equation.");
        }else status.textContent=M.eqText(eq)+". Choose the operation that isolates x.";
      });
      render();
    } else if (world==="market") {
      const rate=10*a,fee=5*b,total=rate*x+fee;
      prompt.textContent="Fill the order ticket. Each item costs \u20b9"+rate+", delivery is \u20b9"+fee+", and the total is \u20b9"+total+".";
      clear();
      diagramPanel("\u20b9"+total,"#bed9f6",107,80,506,72);
      diagramPanel("Delivery \u20b9"+fee,"#ffe2ab",107,164,210,68);
      diagramPanel("\u20b9"+rate+" per item","#bfebd9",333,164,280,68);
      caption("Find the item count",[360,302]);
      describe("Total "+total+" rupees, fixed delivery "+fee+" rupees and unit price "+rate+" rupees.");
      field("Items","market",value=>checkValue(value,x,"The invoice balances: "+x+" × \u20b9"+rate+" + \u20b9"+fee+" = \u20b9"+total+"."));
    } else if (world==="geometry") {
      const long=x+b, perimeter=2*(long+x);
      prompt.textContent="Set the blueprint dimensions for a rectangle of perimeter "+perimeter+" m. Its length is "+b+" m greater than its width.";
      clear();
      diagramPanel("Garden plan","#bed9f6",133,95,454,167);
      caption("x + "+b+" m",[360,70]);caption("x m",[627,183]);
      describe("Rectangular plan. Width x metres, length x plus "+b+" metres, perimeter "+perimeter+" metres.");
      let widthSolved=false;
      const width=field("Width in metres","width",value=>{
        widthSolved=M.same(value,M.q(x));
        status.textContent=widthSolved?"Width matches. Set the length.":"Use 2(x + x + "+b+") = "+perimeter+".";
        if(widthSolved) length.focus();
      });
      width.addEventListener("input",()=>{widthSolved=false;});
      const length=field("Length in metres","length",value=>{
        if(!widthSolved){status.textContent="Confirm the width first.";width.focus();return;}
        checkValue(value,long,"Width "+x+" m and length "+long+" m give a perimeter of "+perimeter+" m.");
      });
    } else if (world==="escape") {
      const constant=a*b, right=a*(x-b);
      const correct=a+"x − "+constant+" = "+right;
      prompt.textContent="Choose the expansion for "+a+"(x − "+b+") = "+right+", then solve the new equation to open the lock.";
      clear();
      for(let i=0;i<3;i++)diagramPanel(i===1?"Locked":"●","#bed9f6",138+i*148,135,140,74);
      describe("Lock closed. First distribute a factor over both bracket terms.");
      let expanded=false;
      choices([a+"x − "+b+" = "+right,correct,a+"x + "+constant+" = "+right],selected=>{
        expanded=selected===correct;
        status.textContent=expanded?"Correct expansion. Enter the lock number.":"Multiply both terms by "+a+" and keep the negative sign.";
      });
      field("Lock number","escape",value=>{
        if(!expanded){status.textContent="Choose the correct expansion before entering a number.";return;}
        if(M.same(value,M.q(x))){
          clear();diagramPanel("Unlocked","#bfebd9",206,130,308,106);
          describe("Lock open.");
        }
        checkValue(value,x,"Lock open. Expanding and isolating x gave "+x+".");
      });
    } else if (world==="tiles") {
      let positive=3+index%4, negative=1+index%3;
      const targets=positive-negative;
      prompt.textContent="Cancel one opposite pair at a time. Then enter the signed constant term left in "+a+"x plus these unit tiles.";
      function render(){
        clear();
        for(let i=0;i<positive;i++)diagramPanel("+1","#bfebd9",72+92*i,107,74,58);
        for(let i=0;i<negative;i++)diagramPanel("−1","#ffd9be",72+92*i,183,74,58);
        caption(a+" variable tiles remain separate",[360,302]);
        describe(positive+" positive one tiles and "+negative+" negative one tiles. "+a+" x tiles are separate.");
      }
      work.append(action("Cancel +1 and −1",()=>{
        if(!positive||!negative){status.textContent="All available zero pairs have already been cancelled.";return;}
        positive--;negative--;render();
        status.textContent="Removed one zero pair. The total is unchanged.";
      }));
      field("Signed constant","tiles",value=>{
        if(positive&&negative){status.textContent="Cancel all zero pairs before counting.";return;}
        checkValue(value,targets,"The simplified expression is "+M.affineText(M.simplify(M.q(a),M.q(targets)),"x")+".");
      });
      render();
    } else {
      const target=index%2?-x:x, eq=M.parse((2*a)+"y+"+b+"="+a+"y+"+(a*target+b));
      prompt.textContent="Solve "+M.eqText(eq)+". You can use the optional 30-second clock.";
      const time=node("p","Timer off");
      const label=node("label","Timed challenge ");
      const timer=node("input","",{type:"checkbox"});
      let deadline=0;
      label.append(timer);work.append(label,time);
      timer.addEventListener("change",()=>{
        clearInterval(clock);
        if(!timer.checked){deadline=0;time.textContent="Timer off";return;}
        deadline=Date.now()+30000;time.textContent="30 seconds";
        clock=setInterval(()=>{
          const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
          time.textContent=left+" seconds";
          if(!left)clearInterval(clock);
        },200);
      });
      clear();
      diagramPanel(M.eqText(eq),"#bed9f6",62,116,596,92);
      describe("Solve "+M.eqText(eq));
      field("Value of y","bot",value=>{
        if(deadline&&Date.now()>deadline){status.textContent="Time is up. Restart the round or turn off the timer.";return;}
        if(M.same(value,M.solve(eq).answer)){
          const trace=M.steps(eq).map(step=>step.equation).join(" → ");
          complete("Correct. The bot’s working: "+trace);
        }else status.textContent="Move the variable terms to one side before dividing.";
      });
    }
    header.tabIndex=-1;
    header.focus();
  }
  for (const card of gallery.querySelectorAll("[data-world]"))
    card.querySelector("button").addEventListener("click",()=>play(card.dataset.world));
  root.querySelector("[data-find-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
