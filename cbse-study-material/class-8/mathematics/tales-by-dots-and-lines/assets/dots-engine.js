(function(root){
  "use strict";
  const valid=n=>typeof n==="number"&&Number.isFinite(n);
  const bounded=(n,max)=>Number.isInteger(n)&&n>=1&&n<=max;
  const sum=xs=>xs.reduce((s,x)=>s+x,0);
  function numbers(xs){
    if(!Array.isArray(xs)||!xs.length||xs.some(x=>!valid(x)||Math.abs(x)>1e15))throw new Error("Enter at least one finite number.");
    return xs;
  }
  const mean=xs=>sum(numbers(xs))/xs.length;
  function median(xs){
    const s=[...numbers(xs)].sort((a,b)=>a-b),j=Math.floor(s.length/2);
    return s.length%2?s[j]:(s[j-1]+s[j])/2;
  }
  function parseList(text){
    if(!text.trim())throw new Error("Enter a list of numbers.");
    const fields=text.trim().split(/[,;\s]+/);
    if(fields.length>120||fields.some(s=>!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)))throw new Error("Use up to 120 numbers separated by spaces or commas.");
    const data=fields.map(Number);
    if(data.some(n=>Math.abs(n)>1e9))throw new Error("Use values between −1 billion and 1 billion.");
    return numbers(data);
  }
  function frequency(rows){
    if(!rows.length||rows.some(([x,f])=>!valid(x)||!Number.isSafeInteger(f)||f<0||f>1e6))throw new Error("Use finite values and whole, nonnegative counts up to one million.");
    const sorted=[...rows].sort((a,b)=>a[0]-b[0]);
    const count=sum(sorted.map(([,f])=>f));
    if(!count)throw new Error("At least one frequency must be positive.");
    const at=rank=>{
      let upto=0;
      return sorted.find(([,f])=>(upto+=f)>=rank)[0];
    };
    return {count,mean:sum(sorted.map(([x,f])=>x*f))/count,median:(at(Math.floor((count+1)/2))+at(Math.ceil((count+1)/2)))/2};
  }
  function clock(value){
    const m=/^(\d{1,2}):([0-5]\d)$/.exec(value.trim());
    if(!m||Number(m[1])>23)throw new Error("Use 24-hour time from 00:00 to 23:59.");
    return Number(m[1])*60+Number(m[2]);
  }
  function duration(start,finish,wrap){
    const d=clock(finish)-clock(start);
    if(d<0&&!wrap)throw new Error("Finish occurs before start. Select midnight rollover when appropriate.");
    return d<0?d+1440:d;
  }
  const sheetFunctions={SUM:sum,AVERAGE:mean,MEDIAN:median,COUNT:a=>a.length,MIN:a=>Math.min(...numbers(a)),MAX:a=>Math.max(...numbers(a))};
  function spreadsheet(matrix){
    const rows=matrix.length,cols=matrix[0]?.length;
    if(!bounded(rows,30)||!bounded(cols,12)||matrix.some(row=>row.length!==cols))throw new Error("Use a rectangular worksheet of up to 30 rows and 12 columns.");
    const cache=new Map(),active=new Set();
    function address(s){
      const m=/^([A-L])([1-9]\d?)$/i.exec(s);
      const col=m?m[1].toUpperCase().charCodeAt(0)-65:-1;
      if(!m||col>=cols||Number(m[2])>rows)throw new Error("#REF! Invalid cell");
      return [Number(m[2])-1,col];
    }
    function read(r,c){
      const id=r*cols+c;
      if(cache.has(id))return cache.get(id);
      if(active.has(id))throw new Error("#CYCLE! Circular reference");
      active.add(id);
      try {
        const raw=String(matrix[r][c]??"").trim();
        let result=null;
        if(raw.startsWith("="))result=formula(raw.slice(1));
        else if(raw && /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw))result=finite(Number(raw));
        else if(raw)result=raw;
        cache.set(id,result);
        return result;
      } finally { active.delete(id); }
    }
    function finite(n){
      if(!valid(n))throw new Error("#VALUE! Expected a finite number");
      return n;
    }
    function formula(source){
      if(source.length>300)throw new Error("#VALUE! Formula is too long");
      const tokens=[];
      const scan=/\s*([A-Z]+[1-9]\d*|[A-Z]+|\d+(?:\.\d*)?|\.\d+|[-+*/():,])\s*/iy;
      while(scan.lastIndex<source.length){
        const token=scan.exec(source);
        if(!token)throw new Error("#VALUE! Unknown formula token");
        tokens.push(token[1].toUpperCase());
      }
      let i=0;
      const take=t=>tokens[i]===t?(i++,true):false;
      const requireToken=t=>{if(!take(t))throw new Error("#VALUE! Expected "+t);};
      const scalar=x=>x===null?0:finite(x);
      function expr(){
        let x=term();
        while(tokens[i]==="+"||tokens[i]==="-"){
          const op=tokens[i++], y=term();
          x=op==="+"?scalar(x)+scalar(y):scalar(x)-scalar(y);
        }
        return x;
      }
      function term(){
        let x=primary();
        while(tokens[i]==="*"||tokens[i]==="/"){
          const op=tokens[i++],y=scalar(primary());
          if(op==="/"&&y===0)throw new Error("#DIV/0! Division by zero");
          x=op==="*"?scalar(x)*y:scalar(x)/y;
        }
        return x;
      }
      function primary(){
        if(take("+"))return scalar(primary());
        if(take("-"))return -scalar(primary());
        if(take("(")){const x=expr();requireToken(")");return x;}
        const token=tokens[i++];
        if(/^(?:\d|\.)/.test(token||""))return finite(Number(token));
        if(/^[A-Z]+[1-9]\d*$/.test(token||""))return read(...address(token));
        if(!Object.hasOwn(sheetFunctions,token))throw new Error("#NAME? Unknown function");
        requireToken("(");
        const inputs=[];
        if(!take(")")){
          do {
            if(tokens[i+1]===":"){
              const [r,c]=address(tokens[i++]);i++;
              const [r2,c2]=address(tokens[i++]||"");
              for(let row=Math.min(r,r2);row<=Math.max(r,r2);row++)
                for(let col=Math.min(c,c2);col<=Math.max(c,c2);col++)inputs.push(read(row,col));
            }else inputs.push(expr());
          }while(take(","));
          requireToken(")");
        }
        const numeric=inputs.filter(valid);
        if(!numeric.length&&!["SUM","COUNT"].includes(token))throw new Error("#DIV/0! No numeric observations");
        return finite(sheetFunctions[token](numeric));
      }
      const result=expr();
      if(i!==tokens.length)throw new Error("#VALUE! Unexpected input");
      return scalar(result);
    }
    return {get:s=>read(...address(s))};
  }
  function parseCsv(text){
    if(text.length>24000)throw new Error("CSV is too large.");
    const rows=[];let row=[],field="",quoted=false,closed=false;
    const emit=()=>{row.push(field);field="";closed=false;};
    const line=()=>{emit();rows.push(row);row=[];};
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(quoted){
        if(c==='"'){
          if(text[i+1]==='"'){field+='"';i++;}
          else{quoted=false;closed=true;}
        }else field+=c;
      }else if(c===","){emit();}
      else if(c==="\n"||c==="\r"){line();if(c==="\r"&&text[i+1]==="\n")i++;}
      else if(closed)throw new Error("A quoted CSV cell must end with a separator.");
      else if(c==='"'){
        if(field)throw new Error("Use enclosing quotes for CSV text containing quotes.");
        quoted=true;
      }else field+=c;
    }
    if(quoted)throw new Error("Unclosed CSV quoted cell.");
    if(field||row.length||closed)line();
    return rows;
  }
  function csvCell(value,{imported=false}={}){
    const text=String(value??"");
    const risky=/^\s*[=+@\-\t\r\n]/.test(text)&&!valid(Number(text.trim()));
    const safe=risky?"'"+text:text;
    return imported?safe:'"'+safe.replaceAll('"','""')+'"';
  }
  const neighbours=[[0,1],[0,-1],[1,0],[-1,0],[1,-1],[-1,1]];
  function winningPath(board,n,player){
    const target=player===1?0:1, queue=[],previous=new Map();
    const index=(r,c)=>r*n+c;
    for(let i=0;i<n;i++){
      const cell=target===0?index(0,i):index(i,0);
      if(board[cell]===player){queue.push(cell);previous.set(cell,-1);}
    }
    for(let head=0;head<queue.length;head++){
      const cell=queue[head],r=Math.floor(cell/n),c=cell%n;
      if([r,c][target]===n-1){
        const chain=[];
        for(let p=cell;p!==-1;p=previous.get(p))chain.unshift(p);
        return chain;
      }
      for(const [dr,dc] of neighbours){
        const y=r+dr,x=c+dc,next=index(y,x);
        if(y>=0&&x>=0&&y<n&&x<n&&board[next]===player&&!previous.has(next)){
          previous.set(next,cell);queue.push(next);
        }
      }
    }
    return [];
  }
  const api={sum,mean,median,parseList,frequency,clock,duration,spreadsheet,parseCsv,csvCell,winningPath};
  if(typeof module==="object"&&module.exports)module.exports=api;else root.VyasaDots=api;
})(globalThis);
