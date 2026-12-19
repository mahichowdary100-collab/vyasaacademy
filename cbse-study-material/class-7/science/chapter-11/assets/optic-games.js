(() => {
  "use strict";
  const root = document.querySelector("[data-optic-games]");
  if (!root || !window.OpticGameData) return;
  const data = window.OpticGameData;
  const gallery = root.querySelector("[data-world-gallery]");
  const stage = root.querySelector("[data-optic-stage]");
  const summary = root.querySelector("[data-optic-summary]");
  const notebook = "vyasa:class7:optic-games";
  const titles = {
    alignment:"Straight-Line Light Lab", materials:"Light Transmission Studio", shadow:"Shadow Size Workshop",
    mirror:"Mirror Image Trail", devices:"Optical Instruments Lab", bot:"Beat the Optics Bot"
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
    const work = node("div", "", {className:"optic-game-work"});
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

    const model=window.OpticsGeometry;
    const ray="#a06c00", surface="#1f4c72";
    if(world==="alignment"){
      const shift=index%2 ? -1 : 1;
      const cards=[0,1,2].map((i)=>({x:180+160*i,center:i===index%3 ? shift*(28+index*3) : 0,half:11}));
      prompt.textContent="Move the shifted card so light reaches the screen. The beam travels straight from the source.";
      function draw(){
        const test=model.apertures([70,0],[1,0],cards);
        clear();
        for(const [i,{x,center,half}] of cards.entries()){
          line([x,86],[x,180+center-half],surface,12);
          line([x,180+center+half],[x,264],surface,12);
          caption("Card "+(i+1),[x,304]);
        }
        line([650,108],[650,255],surface,6);
        line([70,180],[test.clear ? 650 : test.blockedAt[0],180],ray,5);
        caption("Lamp",[69,157]);
        caption("Screen",[650,304]);
        describe(cards.map(({center},i)=>"Card "+(i+1)+(center===0?" is aligned":" is shifted "+(center<0?"up":"down"))).join(". ")+". "+(test.clear?"The beam reaches the screen.":"A card blocks the beam."));
        return test.clear;
      }
      for (const [i,card] of cards.entries()){
        work.append(action("Centre card "+(i+1),()=>{
          card.center=0;
          if(draw())complete("The apertures line up, so the straight beam reaches the screen.");
          else feedback("The straight beam is still blocked. Look for the shifted aperture.");
        }));
      }
      draw();
    }else if(world==="materials"){
      const samples=[
        ["Clean window glass",0],["Tracing paper",1],["Thick card",2],["Frosted glass",1],
        ["Clear polycarbonate",0],["Thick wood",2],["Clear water in a glass cell",0],["Wax paper",1],
        ["Dense fabric with no gaps",2],["Clear acrylic",0]
      ];
      const [sample,target]=samples[index];
      const groups=["Transparent","Translucent","Opaque"];
      const observations=["A bright, sharp patch reaches the screen.","A spread-out patch reaches the screen.","There is no transmitted patch on the screen."];
      let tested=false;
      prompt.textContent="Test "+sample.toLowerCase()+" and classify it by what reaches the screen.";
      function draw(){
        clear();
        line([610,75],[610,280],surface,6);
        panel(sample,"#cbdfea",235,130,245,94);
        line([70,177],[230,177],ray,4);
        if(tested && target===0)line([485,177],[610,177],ray,4);
        if(tested && target===1)for(const y of [132,155,177,201,222])line([485,177],[610,y],ray,2);
        caption("Lamp",[80,147]);
        caption("Screen",[610,320]);
        describe(sample+". "+(tested ? observations[target] : "Awaiting test."));
      }
      work.append(action("Switch on lamp",()=>{tested=true;draw();feedback(observations[target]);}));
      choices(groups,answer=>{
        if(!tested)feedback("Switch on the lamp to observe the screen first.");
        else if(answer===groups[target])complete(answer+". "+observations[target]);
        else feedback(observations[target]+" Compare the result with the three material groups.");
      });
      draw();
    }else if(world==="shadow"){
      const screen=600, height=15+index*2, options=[150,300], wantLarge=index%2===0;
      const observed=new Set();
      prompt.textContent="Compare both object positions. Which produces the "+(wantLarge?"larger":"smaller")+" shadow on the fixed screen?";
      function draw(objectX){
        const [top,bottom]=model.shadow(0,objectX,screen,-height/2,height/2);
        const shift=52, mid=174;
        clear();
        panel("","white",shift+screen,60,12,224);
        line([shift,mid],[shift+objectX,mid-height/2],ray,3);
        line([shift,mid],[shift+objectX,mid+height/2],ray,3);
        line([shift+objectX,mid-height/2],[shift+screen,mid+top],ray,2);
        line([shift+objectX,mid+height/2],[shift+screen,mid+bottom],ray,2);
        line([shift+objectX,mid-height/2],[shift+objectX,mid+height/2],surface,10);
        line([shift+screen,mid+top],[shift+screen,mid+bottom],"#152e4a",12);
        const text="Source to object: "+objectX+" units. Shadow height: "+(bottom-top)+" units.";
        caption(text,[360,320]);
        describe(text);
        return text;
      }
      for(const [i,x] of options.entries())work.append(action(i===0?"Test near the source":"Test nearer the screen",()=>{
        observed.add(x);
        feedback(draw(x));
      }));
      choices(["Nearer the source","Nearer the screen"],answer=>{
        if(observed.size!==2)feedback("Test both positions so you can compare the heights.");
        else if(answer===(wantLarge?"Nearer the source":"Nearer the screen"))complete("The closer placement blocks a wider bundle of rays before they reach the screen.");
        else feedback("Compare shadow heights with the position buttons.");
      });
      draw(options[0]);
    }else if(world==="mirror"){
      const distance=8+index*3, [imageDistance]=model.imagePoint([-distance,0],0);
      const across=index%2===1, expected=across?imageDistance+distance:imageDistance;
      prompt.textContent="The object is "+distance+" cm in front of a plane mirror. Find the "+(across?"distance from the object to its image":"distance from the mirror to its image")+".";
      clear();
      line([360,65],[360,270],surface,8);
      panel("Object","#f9de97",90,132,110,77);
      caption("Mirror",[360,308]);
      caption(distance+" cm",[265,185]);
      line([430,170],[610,170],"#7b91a7",2);
      caption("Virtual image side",[555,145]);
      describe("The object is "+distance+" centimetres in front of the mirror. The image appears behind it.");
      choices([distance,2*distance,3*distance].map(n=>n+" cm"),answer=>{
        if(answer===expected+" cm"){
          panel("Image","#d9eaf8",520,135,110,75);
          describe("The object and virtual image are each "+distance+" centimetres from the mirror.");
          complete("Each is "+distance+" cm from the mirror. "+(across?"The two distances add to "+expected+" cm.":"The image appears "+imageDistance+" cm behind it."));
        }else feedback("The mirror bisects the distance between the object and its virtual image.");
      });
    }else if(world==="devices" && index<5){
      const side=index%2===0 ? -1 : 1;
      prompt.textContent="Choose the lower mirror tilt to direct light to the viewer on the "+(side<0?"left":"right")+".";
      function draw(angle){
        clear();
        const toCanvas=([x,y])=>[360+x*100,74+y*52];
        line([360,46],[360,321],"#b7cee5",50);
        line([333,48],[387,100],surface,7);
        caption("Light enters",[145,45]);
        caption("Viewer",[side<0?163:555,334]);
        line([side<0?146:574,263],[side<0?146:574,303],surface,5);
        if(angle===null){describe("Light enters at the upper left. The viewer is on the "+(side<0?"left":"right")+" at the bottom.");return;}
        line([333,282-angle/2],[387,282+angle/2],surface,7);
        const {points,reached}=model.periscope(45,angle,side);
        for(let i=1;i<points.length;i++)line(toCanvas(points[i-1]),toCanvas(points[i]),ray,4);
        if(!reached)line([360,282],[360-side*200,282],ray,3);
        describe(reached?"Two reflections bring the beam to the viewer.":"The bottom mirror sends the beam away from the viewer.");
        if(reached)complete("The beam reaches the viewer after two reflections.");
        else feedback("The second mirror sends the beam to the other side. Reverse its slope.");
      }
      choices(["Same slope","Opposite slope"],answer=>draw(answer==="Same slope"?45:-45));
      draw(null);
    }else if(world==="devices"){
      const h=6+2*(index-5), objectDistance=20, screenDistance=(index%2===0?20:10);
      const image=model.pinhole(h,objectDistance,screenDistance);
      const size=Math.abs(image);
      prompt.textContent="A "+h+" cm object is "+objectDistance+" cm in front of the pinhole. The screen is "+screenDistance+" cm behind it. Which image appears on the screen?";
      clear();
      const hole=[285,181], x=hole[0]+205*screenDistance/objectDistance, amplitude=66;
      line([80,181],[80,181-amplitude],surface,8);
      line([285,55],[285,170],surface,7);
      line([285,193],[285,287],surface,7);
      line([x,62],[x,298],surface,5);
      line([80,181-amplitude],hole,ray,3);
      caption("Object",[80,325]);
      caption("Pinhole",[285,325]);
      caption("Screen",[x,325]);
      describe(prompt.textContent+" The top ray enters a pinhole on the centreline.");
      const expected="Inverted, "+size+" cm";
      choices([expected,"Upright, "+size+" cm","Inverted, "+(size+2)+" cm"],answer=>{
        if(answer!==expected){feedback("Follow the top ray through the hole and use the screen distance divided by object distance.");return;}
        const y=181-amplitude*image/h;
        line(hole,[x,y],ray,3);
        line([x,181],[x,y],"#247266",7);
        describe("The top ray arrives below the centreline. The inverted image is "+size+" centimetres high.");
        complete("The top ray reaches the lower screen. Image height = "+h+" × "+screenDistance+" ÷ "+objectDistance+" = "+size+" cm.");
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
      describe("Optics reasoning mission. Options are listed below.");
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
  root.querySelector("[data-optic-reset]").addEventListener("click",()=>{
    if(!window.confirm("Clear the saved progress for these games?"))return;
    records={};
    try {localStorage.removeItem(notebook);} catch {}
    library();
  });
  update();
  const requested=new URLSearchParams(location.search).get("world");
  if(Object.hasOwn(titles,requested))play(requested);
})();
