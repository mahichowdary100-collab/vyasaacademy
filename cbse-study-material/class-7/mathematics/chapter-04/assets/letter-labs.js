(() => {
  'use strict';
  const A = window.VyasaAlgebra;
  const root = document.querySelector('[data-letter-lab]');
  if (!A || !root) return;

  const number = (label, value, min, max) => ({ label, value, min, max });
  const expression = (label, value) => ({ label, value });
  const choice = (label, options) => ({ label, options });
  const species = choice('Figure', [['triangles', 'Joined triangles'], ['squares', 'Joined squares'], ['letters', 'Separate Ls']]);
  const termControls = [expression('Expression', '5x − 2y + 3x + 4')];
  const bodyText = (title, result) => ({ title, result });
  const steps = (...items) => ({ items });
  const entries = (headers, rows) => ({ headers, rows });

  function sumTerms(tree, sign = '+') {
    if (tree.type === 'sign') return sumTerms(tree.value, tree.operator === '-' ? flip(sign) : sign);
    if (tree.type !== 'binary' || !['+', '-'].includes(tree.operator)) return [[sign, tree]];
    return [...sumTerms(tree.left, sign), ...sumTerms(tree.right, tree.operator === '-' ? flip(sign) : sign)];
  }

  function flip(sign) {
    return sign === '-' ? '+' : '-';
  }

  function print(tree) {
    switch (tree.type) {
      case 'group': return '(' + print(tree.value) + ')';
      case 'sign': return tree.operator + print(tree.value);
      case 'binary': return print(tree.left) + ({'*':'×','/':'÷'}[tree.operator] ?? tree.operator) + print(tree.right);
      default: return String(tree.value);
    }
  }

  function termsTable(source) {
    const rows = sumTerms(A.parse(source)).flatMap(([sign, term]) => {
      const terms = A.canonical((sign === '-' ? '-(' : '(') + print(term) + ')');
      return Array.from(terms, ([factors, [top, bottom]]) => [
        sign + print(term), bottom === 1n ? String(top) : top + '/' + bottom, factors ? Array.from(factors).join(' × ') : 'Constant'
      ]);
    });
    return entries(['Signed term or group', 'Coefficient', 'Like-term group'], rows);
  }

  function assignExpr(source, input) {
    const assignments = {};
    for (const pair of input.split(',')) {
      const field = /^\s*([A-Za-z])\s*=\s*([−+-]?\d+(?:\/[−+-]?\d+)?)\s*$/.exec(pair);
      if (!field) throw new SyntaxError('Use assignments such as x=3, y=−2.');
      if (Object.hasOwn(assignments, field[1])) throw new SyntaxError('Enter each letter once.');
      assignments[field[1]] = field[2];
    }
    const result = A.evaluate(source, assignments);
    const substituted = source.replace(/[A-Za-z]/g, letter => '(' + assignments[letter] + ')');
    return bodyText(source + ' = ' + result, substituted + ' = ' + result);
  }

  const labs = [
    ['Letter-Number Discovery Museum','Change a letter-number and see what stays fixed.',
      [choice('Exhibit', [['age','Age difference'],['shop','Stationery bill'],['fence','Square fence']]),number('Input letter-number',5,1,40)],
      (key,n) => {
        const [formula, description, unit] = {
          age:['a+3','a is the younger age. The age gap stays 3.','years'],
          shop:['12a+8','a is the number of pencils. The fixed delivery charge is \u20B98.','rupees'],
          fence:['4a','a is the side in metres. The square always has four equal sides.','metres']
        }[key];
        return [bodyText(formula + ' → ' + A.evaluate(formula,{a:n}) + ' ' + unit,description),entries(['a','Value'],[n,n+1,n+2].map(a=>[a,A.evaluate(formula,{a})]))];
      }],
    ['Interactive Matchstick Pattern Laboratory','Grow a row and count each shared edge once.',
      [species,number('Number of figures',4,1,12)], (shape,n) => {
        const model=A.pattern(shape,n);
        return [bodyText(model.total+' sticks · '+model.rule,model.detail+' = '+model.total),{art:'matchsticks',shape,n}];
      }],
    ['Growing Pattern Research Studio','Use an explicit construction and predict a later step.',
      [species,number('Predict figure',10,6,100),expression('Your rule in n','2n+1')],
      (shape,n,rule) => {
        const model=A.pattern(shape,n);
        return [entries(['Figure','Unique sticks'],Array.from({length:5},(_,i)=>[i+1,A.pattern(shape,i+1).total])),
          bodyText(A.equivalent(rule,model.rule)?'Your rule matches this construction':'Try counting new edges per figure', 'Figure '+n+' uses '+model.total+' sticks. The construction has rule '+model.rule+'.')];
      }],
    ['Algebra Expression Builder','Build two quantity × rate products and add the one-time cost.',
      [number('Rate per notebook',24,1,200),number('Rate per pen',8,1,200),number('Delivery charge',15,0,100),expression('Your expression in n and p','24n+8p+15')],
      (notebook,pen,delivery,proposal) => {
        const rule=notebook+'n+'+pen+'p+'+delivery;
        return [bodyText(A.equivalent(proposal,rule)?'Expression accepted':'Check the rates and the fixed charge','n counts notebooks and p counts pens. Add '+notebook+'n and '+pen+'p, then add \u20B9'+delivery+'. Rule '+A.simplify(rule)+'.')];
      }],
    ['Terms and Coefficients Scanner','Inspect each signed term, coefficient and letter factor.',termControls,
      source => [termsTable(source),bodyText('Simplified expression',A.simplify(source))]],
    ['Interactive Substitution Machine','Give each letter a value and evaluate exactly.',
      [expression('Expression','3x+2y'),expression('Assignments','x=4, y=3')],(source,values)=>[assignExpr(source,values)]],
    ['Letter-Number Value Explorer','Build a value table and compare two rules.',
      [expression('First expression in x','2x+3'),expression('Second expression in x','3x−1'),number('Starting x',-2,-20,20)],
      (a,b,start)=>[entries(['x',a,b,'Same value?'],Array.from({length:7},(_,i)=>{
        const x=start+i, left=A.evaluate(a,{x}),right=A.evaluate(b,{x});
        return [x,left,right,left===right?'Yes':'No'];
      })),bodyText('Relationship',A.equivalent(a,b)?'The rules are symbolically equivalent.':'Matching values in some rows are possible. The rules are symbolically different.')]],
    ['Interactive Algebra Tiles','Lay out signed x-tiles and units, then cancel opposite pairs.',
      [number('Positive x-tiles',5,0,10),number('Negative x-tiles',3,0,10),number('Positive unit tiles',4,0,10),number('Negative unit tiles',2,0,10)],
      (positiveX,negativeX,positiveUnit,negativeUnit)=>{
        const total=A.simplify(positiveX+'x−'+negativeX+'x+'+positiveUnit+'−'+negativeUnit);
        return [{art:'tiles',counts:[positiveX,negativeX,positiveUnit,negativeUnit]},bodyText(total,'Cancel '+Math.min(positiveX,negativeX)+' opposing x-pairs and '+Math.min(positiveUnit,negativeUnit)+' opposing unit pairs.')];
      }],
    ['Like-Term Sorting Arena','Sort by matching letter factors, ignoring the coefficients.',
      [choice('Term to sort',[['-7x','−7x'],['3y','3y'],['5','5'],['2x','2x'],['-y','−y']]),choice('Place in',[['x','x group'],['y','y group'],['','Constant group']])],
      (term,group)=>{
        const factors=Array.from(A.canonical(term).keys())[0];
        return [bodyText(factors===group?'Correct group':'Try another group', factors?'Group by the letter factor '+factors+'.':'A constant has no letter factor.')];
      }],
    ['Animated Simplification Machine','Inspect the regrouping and reveal the result one step at a time.',termControls,
      source=>{
        const table=termsTable(source);
        const groups=Map.groupBy(table.rows,row=>row[2]);
        return [table, steps('Read the signed terms in '+source+'.',
          'Group matching letter factors: '+Array.from(groups,([label,rows])=>label+' ['+rows.map(row=>row[1]).join(', ')+']').join('; ')+'.',
          'Add coefficients within each group to obtain '+A.simplify(source)+'.')];
      }],
    ['Distributive Property Visual Laboratory','Break a rectangular array into two groups.',
      [number('Rows',3,1,12),number('First group width',4,1,12),number('Second group width',2,1,12)],
      (rows,first,second)=>[{art:'array',rows,first,second},steps(rows+'('+first+' + '+second+')',rows+' × '+first+' + '+rows+' × '+second,A.evaluate(rows+'('+first+'+'+second+')'))]],
    ['Equivalent Expression Research Centre','Verify a symbolic match or find a counterexample.',
      [expression('First expression','2(x+3)'),expression('Second expression','2x+6')],
      (a,b)=>[entries(['Input','Canonical form'],[[a,A.simplify(a)],[b,A.simplify(b)]]),bodyText(A.equivalent(a,b)?'Equivalent':'Different canonical forms','After expanding and combining like terms, compare the coefficient of every factor and the constant.')]],
    ['Virtual Perimeter and Architecture Laboratory','Explore how changing breadth alters a rectangular plan.',
      [number('Breadth x in metres',5,1,30),number('Extra length in metres',3,0,30),expression('Your perimeter in x','4x+6')],
      (x,extra,proposal)=>{
        const rule='2(x+'+extra+')+2x';
        return [{art:'plan',length:x+extra,width:x},bodyText(A.equivalent(proposal,rule)?'Design accepted':'Check all four sides',
          rule+' = '+A.simplify(rule)+'. When x is '+x+', the perimeter is '+A.evaluate(rule,{x})+' m.')];
      }],
    ['Algebra Error Detective','Choose the repair that preserves the original expression.',
      [choice('Case',[['sign','A minus before brackets'],['like','Unlike terms combined'],['dist','A factor applied to only one term']]),expression('Your repaired expression','3x−3')],
      (key,value)=>{
        const [original,wrong,idea]={sign:['5x−(2x+3)','3x+3','Apply the minus sign to every term.'],
          like:['3x+4y','7x','Different letter factors must stay separate.'],
          dist:['3(x+4)','3x+4','Multiply each term by 3.']}[key];
        return [entries(['Original','Incorrect result'],[[original,wrong]]),bodyText(A.equivalent(value,original)?'Repair accepted':'Check your repair',idea)];
      }],
    ['Master Algebra Research Studio','Design a two-input number machine and verify a second description.',
      [expression('Machine rule in a and b','2(a+b)−b'),expression('Equivalent rule','2a+b'),number('Input a',3,-10,10),number('Input b',5,-10,10)],
      (rule,other,a,b)=>[bodyText(A.equivalent(rule,other)?'The descriptions match':'The descriptions differ','Simplified rule: '+A.simplify(rule)+'.'),
        entries(['a','b','First rule','Second rule'],[[a,b],[a+1,b],[a,b+1]].map(([a,b])=>[a,b,A.evaluate(rule,{a,b}),A.evaluate(other,{a,b})]))]]
  ];

  function element(name,text) {
    const output=document.createElement(name);
    if (text !== undefined) output.textContent=text;
    return output;
  }

  function visual(data) {
    const canvas=element('canvas');
    canvas.width=720;
    canvas.height=260;
    canvas.className='letter-canvas';
    const ctx=canvas.getContext('2d');
    if (!ctx) return element('p','Diagram unavailable. Use the counts and working alongside it.');
    ctx.fillStyle='#142542';
    ctx.fillRect(0,0,720,260);
    ctx.font='17px system-ui';
    ctx.lineWidth=5;
    ctx.lineJoin='round';
    ctx.lineCap='round';
    let label='';
    function line(x,y,u,v,color='#f0be70') {
      ctx.strokeStyle=color;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(u,v);
      ctx.stroke();
    }
    if (data.art === 'matchsticks') {
      const {n,shape}=data;
      const step=Math.min(90,640/(n+1));
      for (let i=0;i<n;i++) {
        const x=40+i*step;
        if (shape === 'triangles') {
          const y=i%2?88:156, next=i%2?156:88;
          line(x,y,x+step,next);
          line(x,y,x+2*step,y);
          if(i===n-1) line(x+step,next,x+2*step,y);
        } else if (shape === 'squares') {
          line(x,72,x,72+step);
          line(x,72,x+step,72);
          line(x,72+step,x+step,72+step);
          if(i===n-1) line(x+step,72,x+step,72+step);
        } else {
          line(x,85,x,143);
          line(x,143,x+step*.65,143);
        }
      }
      label=n+' '+shape+' · '+A.pattern(shape,n).total+' unique sticks';
    } else if(data.art === 'tiles') {
      const captions=['positive x','negative x','positive ones','negative ones'];
      data.counts.forEach((n,group)=>{
        const x=28+(group%2)*350,y=42+100*Math.floor(group/2);
        ctx.fillStyle='#fff';
        ctx.fillText(n+' '+captions[group],x,y);
        for (let i=0;i<n;i++){
          const w=group<2?24:16, p=x+i*(w+7), q=y+14;
          ctx.fillStyle=group%2?'#813452':'#20706e';
          ctx.fillRect(p+4,q+5,w,group<2?43:22);
          ctx.fillStyle=group%2?'#c76f98':'#66d8c9';
          ctx.fillRect(p,q,w,group<2?43:22);
          ctx.fillStyle='#142542';
          ctx.fillText(group%2?'−':'+',p+2,q+17);
        }
      });
      label=data.counts.map((n,i)=>n+' '+captions[i]).join(', ');
    } else if(data.art === 'array') {
      const size=Math.min(23,200/data.rows,630/(data.first+data.second));
      for(let row=0;row<data.rows;row++){
        for(let col=0;col<data.first+data.second;col++){
          ctx.fillStyle=col<data.first?'#78c9f2':'#e5bc72';
          ctx.fillRect(40+col*size,40+row*size,size-2,size-2);
        }
      }
      label=data.rows+' rows of '+data.first+' blue and '+data.second+' gold cells';
    } else {
      const size=Math.min(145/data.width,540/data.length);
      const w=data.length*size,h=data.width*size;
      ctx.fillStyle='#254e46';
      ctx.fillRect(64,58,w,h);
      ctx.strokeStyle='#6ceab4';
      ctx.strokeRect(64,58,w,h);
      ctx.fillStyle='#fff';
      ctx.fillText(data.length+' m',64+Math.max(0,w/2-20),43);
      ctx.fillText(data.width+' m',76+w,64+h/2);
      label='Rectangular plot, '+data.length+' metres by '+data.width+' metres';
    }
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',label);
    return canvas;
  }

  function show(data) {
    if (data.art) return visual(data);
    if (data.items) {
      const wrapper=element('div'), list=element('ol'), next=element('button','Reveal next step');
      next.type='button';
      const saved=data.items.slice();
      next.onclick=()=>{
        list.append(element('li',saved.shift()));
        next.disabled=!saved.length;
      };
      wrapper.append(list,next);
      return wrapper;
    }
    if (data.headers) {
      const wrapper=element('div'), table=element('table');
      wrapper.className='square-table';
      const head=table.createTHead().insertRow(), body=table.createTBody();
      data.headers.forEach(title=>{
        const th=element('th',title);
        th.scope='col';
        head.append(th);
      });
      data.rows.forEach(row=>{
        const tr=body.insertRow();
        row.forEach(cell=>tr.insertCell().textContent=cell);
      });
      wrapper.append(table);
      return wrapper;
    }
    const wrapper=element('div');
    wrapper.append(element('h3',data.title),element('p',data.result));
    return wrapper;
  }

  const select=element('select'), selectLabel=element('label','Choose a laboratory');
  const title=element('h2'), instruction=element('p'), form=element('form'), result=element('div');
  selectLabel.append(select);
  result.setAttribute('aria-live','polite');
  labs.forEach(([label],i)=>{
    const option=element('option',label);
    option.value=i;
    select.append(option);
  });
  root.append(selectLabel,title,instruction,form,result);
  select.addEventListener('change',open);
  const requested=new URLSearchParams(location.search).get('lab');
  if (requested && /^\d+$/.test(requested) && labs[Number(requested)-1]) select.value=Number(requested)-1;

  function open() {
    const [name,directions,controls,run]=labs[select.value];
    title.textContent=name;
    instruction.textContent=directions;
    const fields=controls.map(control=>{
      const label=element('label',control.label);
      const field=element(control.options?'select':'input');
      if(control.options){
        control.options.forEach(([value,text])=>{
          const option=element('option',text);
          option.value=value;
          field.append(option);
        });
      } else {
        field.type=control.min===undefined?'text':'number';
        field.value=control.value;
        field.required=true;
        field.maxLength=256;
        if(field.type==='number'){
          field.min=control.min;
          field.max=control.max;
          field.step=1;
        }
      }
      label.append(field);
      return [label,field];
    });
    const action=element('button','Run experiment');
    action.type='submit';
    form.replaceChildren(...fields.map(([label])=>label),action);
    form.onsubmit=event=>{
      event.preventDefault();
      try {
        const values=fields.map(([,field])=>field.type==='number'?field.valueAsNumber:field.value);
        result.replaceChildren(...run(...values).map(show));
      } catch(error) {
        result.replaceChildren(element('p',error.message));
      }
    };
    form.requestSubmit();
  }

  open();
})();
