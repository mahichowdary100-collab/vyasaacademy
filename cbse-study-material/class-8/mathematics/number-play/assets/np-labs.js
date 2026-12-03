(() => {
  'use strict';
  const n=window.VyasaNumberPlay;
  const workerURL=new URL('np-cryptarithm-worker.js',document.currentScript.src);
  const saved='vyasa:class8:number-play:labs';
  let completed;
  try { completed=new Set(JSON.parse(localStorage.getItem(saved)||'[]')); }
  catch { completed=new Set(); }
  const parity=x=>n.mod(x,2)===0n?'even':'odd';
  const value=(data,key='value')=>n.integer(data.get(key));
  const math=(op,a,b)=>op==='add'?a+b:op==='sub'?a-b:a*b;

  function append(target,tag,text) {
    const node=document.createElement(tag);
    node.textContent=text;
    target.append(node);
    return node;
  }

  function table(target,headers,rows) {
    const wrapper=append(target,'div','');
    wrapper.className='np-scroll';
    const grid=append(wrapper,'table','');
    const header=grid.createTHead().insertRow();
    headers.forEach(text=>{ const cell=append(header,'th',text); cell.scope='col'; });
    const body=grid.createTBody();
    for(const row of rows){
      const line=body.insertRow();
      row.forEach((text,i)=>{
        const cell=append(line,i===0?'th':'td',String(text));
        if(i===0)cell.scope='row';
      });
    }
  }

  const explanation={
    2:'Last digit even',3:'Digit sum modulo 3',4:'Last two digits',5:'Last digit 0 or 5',
    6:'Tests for 2 and 3',8:'Last three digits',9:'Digit sum modulo 9',10:'Last digit 0',
    11:'Alternating digit sum from the units',24:'Tests for 3 and 8'
  };
  const experiments={
    consecutive(data,out){
      const start=value(data), count=Number(value(data,'other'));
      const row=n.consecutive(start,count);
      const sum=row.reduce((a,b)=>a+b,0n);
      append(out,'p','Terms · '+row.join(', '));
      append(out,'p','Sum = '+count+' × ('+row[0]+' + '+row.at(-1)+') ÷ 2 = '+sum+'.');
    },
    parity(data,out){
      const a=value(data),b=value(data,'other'),op=data.get('op');
      const result=math(op,a,b);
      append(out,'p',a+' is '+parity(a)+', and '+b+' is '+parity(b)+'.');
      append(out,'p','Result: '+result+' ('+parity(result)+').');
    },
    signs(data,out){
      const start=value(data);
      const key=[1,2,3].map(i=>data.get('sign'+i)==='minus'?'1':'0').join('');
      const patterns=n.signPatterns(start);
      const chosen=patterns[parseInt(key,2)];
      append(out,'p',chosen.expression+' = '+chosen.result+' ('+parity(chosen.result)+'). Changing a sign changes the total by twice a term.');
      table(out,['Expression','Value','Parity'],patterns.map(row=>[row.expression,row.result,parity(row.result)]));
    },
    breaking(data,out){
      const x=value(data),y=value(data,'other');
      const values={factor:4n*x+2n*y,odd:3n*x+5n*y,square:x*x+2n,diff:6n*x-3n*y};
      const rules={factor:'This factors as 2(2x+y) and is always even.',odd:'Only the parity of x+y matters.',
        square:'Parity agrees with x.',diff:'The even first term leaves the parity of y.'};
      const op=data.get('op');
      append(out,'p','Result: '+values[op]+' ('+parity(values[op])+'). '+rules[op]);
    },
    fours(data,out){
      const a=value(data),b=value(data,'other');
      const r1=n.mod(a,4),r2=n.mod(b,4),total=n.mod(r1+r2,4);
      append(out,'p',a+' leaves '+r1+' and '+b+' leaves '+r2+'. Together they leave '+total+'.');
      const tokens=append(out,'p','Loose counters: '+('● '.repeat(Number(r1))||'none')+' + '+('● '.repeat(Number(r2))||'none'));
      tokens.className='np-counters';
      append(out,'p',total?'A remainder stays outside the complete bundles.':'All counters can be grouped in fours.');
    },
    logic(data,out){
      const rules={
        difference:['always','8a−8b=8(a−b) for all integers a and b.'],
        parts:['sometimes','8+8 has two divisible parts; 7+9 does not. Both sums are 16.'],
        odd:['never','Odd plus even is odd. All multiples of six are even.']
      };
      const [test,proof]=rules[data.get('claim')];
      append(out,'p',(test===data.get('guess')?'Correct. ':'Compare your prediction. ')+'Classification: '+test+'. '+proof);
    },
    multiples(data,out){
      const a=value(data),d=value(data,'divisor'),result=n.divide(a,d);
      append(out,'p',a+' = '+d+' × ('+result.quotient+') + '+result.remainder+'.');
      append(out,'p',result.remainder?'The remainder is between zero and one less than the divisor.':'The number is divisible by '+d+'.');
    },
    combine(data,out){
      const a=value(data),b=value(data,'other'),d=value(data,'divisor'),op=data.get('op');
      const ra=n.mod(a,d),rb=n.mod(b,d),raw=math(op,ra,rb);
      append(out,'p','Input residues: '+ra+' and '+rb+'. Combine them to get '+raw+'. Normalise to '+n.mod(raw,d)+'.');
      append(out,'p','Direct check: '+math(op,a,b)+' leaves '+n.mod(math(op,a,b),d)+'.');
    },
    divisibility(data,out){
      const result=n.divisibility(value(data));
      table(out,['Divisor','Shortcut','Remainder','Divisible'],result.map(x=>[x.divisor,explanation[x.divisor],x.remainder,x.remainder?'No':'Yes']));
    },
    proof(data,out){
      const a=value(data),d=value(data,'divisor');
      const digits=[...String(a<0n?-a:a)].reverse();
      const rows=digits.map((digit,i)=>{
        const weight=10n**BigInt(i), residue=n.mod(weight,d);
        const signed=a<0n?-BigInt(digit):BigInt(digit);
        return [i,weight,digit,residue,n.mod(signed*residue,d)];
      });
      table(out,['Position from units','Place weight','Digit','Weight residue','Term residue'],rows);
      append(out,'p','Regroup the term residues. Final remainder: '+n.mod(a,d)+'. '+explanation[d]+'.');
    },
    combined(data,out){
      const a=value(data),p=value(data,'left'),q=value(data,'right'),d=value(data,'divisor');
      const rp=n.mod(a,p),rq=n.mod(a,q),rd=n.mod(a,d),L=n.lcm(p,q);
      append(out,'p','Remainders modulo '+p+' and '+q+' are '+rp+' and '+rq+'.');
      append(out,'p','LCM = '+L+'. Passing both tests '+(n.mod(L,d)?'does not imply':'implies')+' divisibility by '+d+'.');
      append(out,'p','Actual remainder modulo '+d+': '+rd+'.');
    },
    roots(data,out){
      const a=value(data),chain=n.digitChain(a);
      append(out,'p','Digit sums · '+chain.join(' → ')+'.');
      append(out,'p','Modulo 9 remainder: '+n.mod(a,9)+'. A digital root of 9 represents remainder zero.');
      table(out,['Integer','Digital root'],Array.from({length:12},(_,i)=>[a+BigInt(i),n.digitalRoot(a+BigInt(i))]));
    },
    check(data,out){
      const a=value(data),b=value(data,'other'),proposed=value(data,'proposed');
      const actual=math(data.get('op'),a,b);
      const match=n.mod(actual,9)===n.mod(proposed,9);
      append(out,'p','Exact result: '+actual+'. Proposed result: '+proposed+'.');
      append(out,'p',match?'Both residues agree. '+(actual===proposed?'The exact results also agree.':'The exact results differ by a multiple of nine.'):
        'The residues differ, which proves there is an arithmetic error.');
    },
    digits(data,out){
      const d=value(data,'divisor'),e=value(data,'other');
      const entries=n.missingDigits(data.get('pattern'),d,e);
      const accepted=entries.filter(r=>r.first===0n&&r.second===0n);
      table(out,['Digit','Numeral','Remainder modulo '+d,'Remainder modulo '+e],
        entries.map(r=>[r.digit,r.numeral,r.first ?? 'Leading zero',r.second ?? 'Leading zero']));
      append(out,'p',accepted.length?'Valid digits: '+accepted.map(r=>r.digit).join(', ')+'.':'There is no valid digit for both conditions.');
    }
  };

  function showCryptarithm(records,out) {
    append(out,'p',records.length?records.length+' valid assignment'+(records.length===1?'':'s')+'.':'There is no valid assignment for these conditions.');
    if(!records.length) return;
    const pageSize=12;
    let offset=0;
    const working=append(out,'div',''), controls=append(out,'div','');
    controls.className='square-actions';
    const prev=append(controls,'button','Previous assignments'), next=append(controls,'button','Next assignments');
    function render(){
      working.replaceChildren();
      const end=Math.min(offset+pageSize,records.length);
      table(working,['Assignment','Substitution'],records.slice(offset,end).map(row=>[
        Object.entries(row.digits).sort().map(([letter,digit])=>letter+'='+digit).join(', '),
        row.left.join(row.operation==='*'?' × ':' + ')+' = '+row.right
      ]));
      prev.disabled=offset===0; next.disabled=end===records.length;
    }
    prev.type=next.type='button';
    prev.addEventListener('click',()=>{offset-=pageSize;render();});
    next.addEventListener('click',()=>{offset+=pageSize;render();});
    controls.hidden=records.length<=pageSize;
    render();
  }

  document.querySelectorAll('[data-np-lab]').forEach(lab=>{
    const form=lab.querySelector('[data-experiment]'), mode=lab.querySelector('[data-mode]');
    const out=lab.querySelector('[data-output]'), task=lab.querySelector('[data-challenge]');
    const feedback=lab.querySelector('[data-feedback]'), progress=lab.querySelector('[data-progress]');
    let worker;
    function refresh(){progress.textContent=completed.has(lab.id)?'Challenge completed':'';}
    function stop(){if(worker){worker.terminate();worker=undefined;}}
    function clear(){stop();out.replaceChildren();}
    mode.addEventListener('change',()=>{
      lab.querySelector('[data-guided]').hidden=mode.value!=='guided';
      task.hidden=mode.value!=='challenge';
      feedback.textContent='';
    });
    form.addEventListener('reset',clear);
    lab.querySelectorAll('[data-sample]').forEach(button=>button.addEventListener('click',()=>{
      form.elements.value.value=button.dataset.sample;
      form.requestSubmit();
    }));
    form.addEventListener('submit',event=>{
      event.preventDefault();
      clear();
      const data=new FormData(form);
      try {
        if(lab.id!=='cryptarithm') return experiments[lab.id](data,out);
        const expression=data.get('expression');
        const spec=n.puzzle(expression);
        function limitedFallback(){
          if(spec.letters.length>6) throw new RangeError('This larger puzzle needs a browser that supports background workers.');
          showCryptarithm(n.solve(expression),out);
        }
        if(typeof Worker==='undefined') return limitedFallback();
        worker=new Worker(workerURL);
        out.textContent='Checking digit assignments…';
        worker.addEventListener('message',({data:result})=>{
          clear();
          if(result.error) append(out,'p',result.error);
          else showCryptarithm(result.solutions,out);
        });
        worker.addEventListener('error',()=>{
          clear();
          try { limitedFallback(); }
          catch(error){append(out,'p',error.message);}
        });
        worker.postMessage(expression);
      } catch(error){append(out,'p',error.message);}
    });
    task.addEventListener('submit',event=>{
      event.preventDefault();
      const guess=new FormData(task).get('answer').trim().toLowerCase().replace(/^−/,'-');
      if(guess!==lab.dataset.answer){
        feedback.textContent='Try again. Use the hint and compare with the laboratory result.';
        return;
      }
      completed.add(lab.id);
      try {localStorage.setItem(saved,JSON.stringify([...completed]));}catch{}
      feedback.textContent='Correct. Challenge completed.';
      refresh();
    });
    refresh();
  });

  function openLab(){
    const node=document.getElementById(location.hash.slice(1));
    if(node?.matches('[data-np-lab]')) node.open=true;
  }
  window.addEventListener('hashchange',openLab);
  openLab();
})();
