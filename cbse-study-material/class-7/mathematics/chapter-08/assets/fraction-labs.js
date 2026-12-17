(function () {
  'use strict';

  const Q=window.VyasaFractionChapter, {F,format,parse,one,zero,add,sub,mul,div,reciprocal,compare}=Q;
  const labs=[
    ['Fraction Discovery Museum','Compare equivalent marks in circles and strips, including more than one whole.','museum'],
    ['Fraction of a Quantity Studio','Split a quantity into equal parts and select the required number.','quantity'],
    ['Repeated Addition and Number-Line Laboratory','Change the jump length and count on a shared number line.','jumps'],
    ['Unit Square Fraction Multiplication Studio','Highlight columns and rows to measure their overlap.','overlap'],
    ['Rectangle Area Engineering Laboratory','Change fractional dimensions and calculate area in square units.','area'],
    ['Fraction Simplification Machine','Choose a cancellation factor and distinguish partial reduction from simplest form.','simplify'],
    ['Mixed Fraction Conversion Studio','Convert between improper fractions and mixed numbers using several reference wholes.','mixed'],
    ['Product Size Investigation Centre','Compare the product with both positive factors.','product'],
    ['Reciprocal Discovery Laboratory','Find the multiplicative inverse, check its product, and investigate zero.','reciprocal'],
    ['Fraction Division Measurement Studio','Count whole portions and the leftover in one set of units.','measure'],
    ['Equal Sharing Laboratory','Share a total among a whole number of equal recipients.','sharing'],
    ['Brahmagupta’s Fraction Division Machine','Invert only the divisor, multiply and verify.','brahmagupta'],
    ['Quotient Size Investigation Centre','Compare the quotient with the dividend and the divisor.','quotient'],
    ['Fractional Relationships and Historical Mathematics Laboratory','Trace related quantities and try a historical coin or fountain model.','history'],
    ['Master Fraction Research Centre','Choose an operation, make a prediction, and record your reasoning and exact result.','master']
  ];
  const settings={
    museum:[['a','Fraction or mixed number','7/4'],['b','Comparison fraction','1 3/4'],['model','Visual model',['Circles','Strips']]],
    quantity:[['a','Quantity','12'],['b','Part to take','3/4']],
    jumps:[['a','Length of one jump','1/4'],['b','Jump count','5']],
    overlap:[['a','Selected columns','2/3'],['b','Selected rows','3/5']],
    area:[['a','Length in metres','3/4'],['b','Width in metres','2/3']],
    simplify:[['a','Written numerator','12'],['b','Written denominator','18'],['c','Common factor to divide by','3']],
    mixed:[['a','Fraction or mixed number','2 3/5']],
    product:[['a','First positive factor','2/3'],['b','Second positive factor','3/2']],
    reciprocal:[['a','Number','3/4']],
    measure:[['a','Supply in litres','7/2'],['b','Size per bottle in litres','3/4']],
    sharing:[['a','Total in kilograms','5/6'],['b','Number of recipients','4']],
    brahmagupta:[['a','Dividend','2/3'],['b','Divisor','3/5']],
    quotient:[['a','Positive dividend','3/4'],['b','Positive divisor','3/2']],
    history:[['model','Historical or relationship model',['Nested area','Coin exchange','Cistern rates']],['a','First factor, coin rate or fill time','1/4'],['b','Second factor, coin rate or fill time','1/2'],['c','Final factor or optional third fill time','3/4']],
    master:[['model','Operation',['Multiply','Divide','Add','Subtract']],['a','First value','5/6'],['b','Second value','2/3'],['prediction','Your prediction','']]
  };
  const item=(label,value)=>({label,value});
  const bar=(...items)=>({kind:'bars',items});
  const tanks=(...items)=>({kind:'tank',items});
  const relationship=(a,b)=>['less than','equal to','greater than'][compare(a,b)+1];
  function nonnegative(value){
    if(compare(value,zero)<0)throw new Error('Use non-negative values in this model.');
    return value;
  }
  function positive(value){
    if(compare(value,zero)<=0)throw new Error('Use a positive value in this model.');
    return value;
  }
  function count(value,limit=24){
    if(value.d!==1n || value.n<1n || value.n>BigInt(limit))throw new Error('Enter a whole number from 1 to '+limit+'.');
    return Number(value.n);
  }
  function evaluate(mode,input){
    const a=parse(input.a), fs=format;
    let b=input.b!==undefined?parse(input.b):null, c=input.c!==undefined?parse(input.c):null;
    let result, model, steps;
    if(mode==='museum'){
      nonnegative(a);nonnegative(b);
      result=fs(a)+' is '+relationship(a,b)+' '+fs(b)+'.';
      steps=['Use the same-sized whole in both representations.','A proper part repeats every whole. Growing past one means starting another reference whole.'];
      model=input.model==='Circles'?{kind:'circle',value:a}:bar(item('First value',a),item('Second value',b));
    }else if(mode==='quantity'||mode==='overlap'||mode==='area'||mode==='product'){
      nonnegative(a);nonnegative(b);
      const product=mul(a,b);
      result=fs(product)+(mode==='area'?' square metres':mode==='product'?' · '+relationship(product,a)+' the first factor and '+relationship(product,b)+' the second.':'');
      steps=mode==='quantity'?['Divide the original quantity into '+b.d+' equal shares.','Take '+b.n+' copies of one share.']:
        [Q.explain(a,b,'multiply'),mode==='area'?'The product uses square metres.':mode==='product'?'A positive multiplier below one reduces a positive amount. A multiplier of one leaves it unchanged.':'The overlap is the common selected part of both sets.'];
      model=['overlap','area'].includes(mode)&&compare(a,one)<=0&&compare(b,one)<=0?{kind:'grid',a,b}:bar(item('First factor',a),item('Second factor',b),item('Product',product));
    }else if(mode==='jumps'){
      nonnegative(a);
      const n=count(b,16), end=mul(a,b);
      result='Endpoint '+fs(end);
      steps=['Start at zero and add '+fs(a)+' on every jump.',n+' equal jumps give '+fs(a)+' × '+n+' = '+fs(end)+'.'];
      model={kind:'line',jump:a,count:n};
    }else if(mode==='simplify'){
      const top=count(a,1000000),bottom=count(b,1000000), factor=count(c,1000000);
      if(top%factor!==0||bottom%factor!==0)throw new Error('Choose a factor that divides both written terms.');
      const next=top/factor+'/'+bottom/factor;
      const value=F(BigInt(top),BigInt(bottom));
      result=next+' · '+(F(BigInt(top/factor),BigInt(bottom/factor)).d===BigInt(bottom/factor)?'simplest form':'can still be reduced');
      steps=['Divide both terms by '+factor+'.','The exact value is unchanged: '+fs(value)+'.'];
      model=bar(item('Original fraction',value),item('After cancellation',value));
    }else if(mode==='mixed'){
      nonnegative(a);
      result=fs(a)+' = '+Q.mixed(a);
      steps=['Each whole contains '+a.d+' pieces of size 1/'+a.d+'.','Divide the numerator by the denominator to find the whole part and the remaining pieces.'];
      model={kind:'circle',value:a};
    }else if(mode==='reciprocal'){
      if(a.n===0n)throw new Error('Zero has no reciprocal because no product of zero can equal one.');
      const flip=reciprocal(a);
      result='Reciprocal '+fs(flip);
      steps=['Interchange the numerator and denominator of a nonzero value.',fs(a)+' × '+fs(flip)+' = 1.'];
      model=bar(item('Number',a),item('Reciprocal',flip),item('Verification',one));
    }else if(mode==='measure'){
      const measurement=Q.packages(a,b);
      result=measurement.complete+' complete bottles; '+fs(measurement.remainder)+' L left.';
      steps=[Q.explain(a,b,'divide'),'Keep the whole-number part for the number of full bottles.',
        'Subtract the volume in complete bottles to find the leftover supply.'];
      model=tanks(item('Original supply',a),item('One bottle',b),item('Left over',measurement.remainder));
    }else if(mode==='sharing'){
      count(b);
      nonnegative(a);
      const share=div(a,b);
      result=fs(share)+' kg per recipient';
      steps=[Q.explain(a,b,'divide'),fs(share)+' × '+fs(b)+' = '+fs(a)+', matching the original quantity.'];
      model={kind:'branch',rows:count(b)<=5?Array.from({length:count(b)},(_,i)=>item('Person '+(i+1),share)):[item('One person out of '+fs(b),share)]};
    }else if(mode==='brahmagupta'||mode==='quotient'){
      if(mode==='quotient'){positive(a);positive(b);}
      const answer=div(a,b);
      result=fs(answer)+(mode==='quotient'?' · '+relationship(answer,a)+' the dividend and '+relationship(answer,b)+' the divisor.':'');
      steps=['Keep the dividend unchanged and invert the divisor to obtain '+fs(reciprocal(b))+'.',
        Q.explain(a,b,'divide'),fs(answer)+' × '+fs(b)+' = '+fs(a)+'.'];
      model=bar(item('Dividend',a),item('Divisor',b),item('Quotient',answer));
    }else if(mode==='history'){
      if(input.model==='Coin exchange'){
        positive(a);positive(b);
        const value=div(one,mul(a,b));
        result='One shell is '+fs(value)+' of the large coin.';
        steps=[fs(a)+' shells per small coin × '+fs(b)+' small coins per large coin makes '+fs(mul(a,b))+' shells per large coin.','Compare one shell to that whole.'];
        model={kind:'branch',rows:[item('One shell',value),item('One small coin',reciprocal(b))]};
      }else if(input.model==='Cistern rates'){
        positive(a);positive(b);positive(c);
        const rate=add(add(reciprocal(a),reciprocal(b)),reciprocal(c)),time=reciprocal(rate);
        result=fs(rate)+' tanks per day; one tank takes '+fs(time)+' day.';
        steps=['Invert each fill time to find its rate.','Add rates to combine independent flows, then divide the target by the combined rate.'];
        model=tanks(item('Rate of tap A',reciprocal(a)),item('Rate of tap B',reciprocal(b)),item('Rate of tap C',reciprocal(c)));
      }else{
        const inner=mul(a,b), answer=mul(inner,c);
        result='Selected part: '+fs(answer)+' of the full area.';
        steps=['Track the first part of the whole as '+fs(a)+'.','Apply the next share to get '+fs(inner)+'.','Apply the last share to get '+fs(answer)+'.'];
        model=bar(item('First part',a),item('Part of that part',inner),item('Final selection',answer));
      }
    }else{
      const op=input.model, resultFor={Multiply:mul,Divide:div,Add:add,Subtract:sub};
      const answer=resultFor[op](a,b);
      result=fs(answer)+(input.prediction?' · '+(Q.equal(input.prediction,answer,{decimal:true})?'Your prediction is equivalent.':'Recheck your prediction.'):'');
      steps=op==='Multiply'||op==='Divide'?[Q.explain(a,b,op.toLowerCase())]:
        ['Rename the two amounts in equal-sized parts with a common denominator.',fs(a)+(op==='Add'?' + ':' − ')+fs(b)+' = '+fs(answer)+'.'];
      model=bar(item('First value',a),item('Second value',b),item('Result',answer));
    }
    return {result,steps,model};
  }
  function mount(host,mode,options={}){
    const controls=settings[mode];
    const initials=Object.fromEntries(controls.map(([k,_,d])=>[k,Array.isArray(d)?d[0]:d]));
    host.innerHTML='<form class="fraction-controls">'+controls.map(([k,label,value])=>{
      const input=Array.isArray(value)?'<select name="'+k+'">'+value.map(v=>'<option>'+v+'</option>').join('')+'</select>':
        '<input name="'+k+'" value="'+value+'" maxlength="100" autocomplete="off">';
      return '<label>'+label+input+'</label>';
    }).join('')+'<button type="submit">Update model</button><button type="reset">Reset</button></form>'+
      '<canvas width="720" height="340" aria-label="Fraction model with measurements described below">See the exact results below.</canvas>'+
      '<p class="fraction-result" role="status"></p><ol class="fraction-working"></ol>';
    const form=host.querySelector('form'),canvas=host.querySelector('canvas'), result=host.querySelector('.fraction-result'), list=host.querySelector('.fraction-working');
    const data=()=>Object.fromEntries(new FormData(form));
    let current=null;
    function refresh(){
      try{
        current=evaluate(mode,data());
        window.VyasaFractionModels.draw(canvas,current.model);
        result.textContent=current.result;
        list.replaceChildren(...current.steps.map(text=>{const el=document.createElement('li');el.textContent=text;return el;}));
      }catch(err){
        current=null;
        canvas.getContext('2d')?.clearRect(0,0,canvas.width,canvas.height);
        result.textContent=err.message;list.replaceChildren();
      }
      options.onChange?.(current);
    }
    form.addEventListener('submit',e=>{e.preventDefault();refresh();});
    form.addEventListener('change',e=>{
      if(mode==='history'&&e.target.name==='model'){
        const values=e.target.value==='Coin exchange'?['30','48','1']:e.target.value==='Cistern rates'?['1','1/2','1/4']:['1/4','1/2','3/4'];
        for(const [i,key] of Array.from('abc').entries())form.elements[key].value=values[i];
      }
      refresh();
    });
    form.addEventListener('reset',()=>queueMicrotask(refresh));
    Object.entries({...initials,...options.values}).forEach(([name,value])=>{if(form.elements[name])form.elements[name].value=value;});
    refresh();
    return {canvas,data,get current(){return current;}};
  }
  const key='vyasa:class7:fractions:experiments';
  function notebook(root,workspace){
    const list=root.querySelector('[data-notebook-entries]');
    let entries;
    try { entries=JSON.parse(localStorage.getItem(key))||[];if(!Array.isArray(entries))entries=[]; }
    catch (_) { entries=[]; }
    function save(){
      try{localStorage.setItem(key,JSON.stringify(entries));}catch(_){}
      list.replaceChildren(...entries.map(record=>{
        const li=document.createElement('li');
        li.textContent=record.expression+' = '+record.result;
        return li;
      }));
    }
    save();
    root.querySelector('[data-save-experiment]').addEventListener('click',()=>{
      if(!workspace.current)return;
      const {a,b,model}=workspace.data();
      entries=[...entries.slice(-19),{expression:model+' '+a+' and '+b,result:workspace.current.result}];
      save();
    });
    root.querySelector('[data-clear-experiments]').addEventListener('click',()=>{if(confirm('Clear the experiments saved on this device?')){entries=[];save();}});
    root.querySelector('[data-export-experiments]').addEventListener('click',()=>{
      const destination=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(entries,null,2)],{type:'application/json'}));
      destination.href=url;destination.download='vyasa-fraction-experiments.json';destination.click();
      setTimeout(()=>URL.revokeObjectURL(url),5000);
    });
  }
  for(const el of document.querySelectorAll('[data-fraction-lab]')){
    const i=+el.dataset.fractionLab,root=el.closest('details'), spec=labs[i];
    if(!spec)continue;
    let workspace;
    function display(){
      if(!root.open || workspace)return;
      workspace=mount(el,spec[2]);
      root.querySelector('[data-download-model]').addEventListener('click',()=>{
        if(!workspace.current)return;
        const link=document.createElement('a');link.href=workspace.canvas.toDataURL('image/png');link.download='vyasa-fraction-lab-'+(i+1)+'.png';link.click();
      });
      if(spec[2]==='master')notebook(root,workspace);
      const play=root.querySelector('[data-play-steps]');
      if(play){
        let step=0, timer;
        const draw=window.VyasaFractionModels.draw;
        function show(){
          const current=workspace.current;
          if(!current)return;
          if(step>=3){draw(workspace.canvas,current.model);return;}
          const input=workspace.data(), a=parse(input.a), b=parse(input.b);
          const first=item(spec[2]==='overlap'?'Selected columns':'Dividend',a);
          const second=spec[2]==='overlap'?item('Selected rows',b):item('Reciprocal of divisor',reciprocal(b));
          draw(workspace.canvas,step<2?bar(first):bar(first,second));
          el.querySelector('.fraction-result').textContent=(step<2?first:second).label+' · '+format((step<2?first:second).value);
        }
        function final(){
          clearInterval(timer);
          step=3;show();
          if(workspace.current)el.querySelector('.fraction-result').textContent=workspace.current.result;
        }
        root.querySelector('[data-step]').addEventListener('click',()=>{
          clearInterval(timer);step=step%3+1;
          if(step===3)final();else show();
        });
        root.querySelector('[data-show-all]').addEventListener('click',final);
        play.addEventListener('click',()=>{
          clearInterval(timer);step=1;show();
          if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
          timer=setInterval(()=>{step++;if(step===3)final();else show();},950);
        });
        root.addEventListener('toggle',()=>{if(!root.open)clearInterval(timer);});
        el.querySelector('form').addEventListener('change',()=>{clearInterval(timer);step=0;});
        el.querySelector('form').addEventListener('submit',()=>{clearInterval(timer);step=0;});
      }
    }
    function follow(){if(location.hash==='#'+root.id)root.open=true;display();}
    root.addEventListener('toggle',display);
    window.addEventListener('hashchange',follow);
    follow();
  }
  window.VyasaFractionLabs={labs,evaluate,mount};
})();
