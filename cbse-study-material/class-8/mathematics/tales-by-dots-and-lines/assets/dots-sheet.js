(() => {
  "use strict";
  const host=document.querySelector("[data-dots-sheet]");
  if(!host)return;
  const E=window.VyasaDots,key="vyasa:class8:dots:worksheet";
  const bar=host.querySelector("[data-formula]"),range=host.querySelector("[data-range]"),status=host.querySelector("[data-sheet-status]");
  const tbody=host.querySelector("tbody"),preview=host.querySelector("[data-sheet-preview]");
  const cols=8,rows=16;
  const label=c=>String.fromCharCode(65+c);
  const id=(r,c)=>label(c)+(r+1);
  const empty=()=>Array.from({length:rows},()=>Array(cols).fill(""));
  const sample=[["Round","Score","Result"],["One","15","=AVERAGE(B2:B6)"],["Two","18","=MEDIAN(B2:B6)"],
    ["Three","12","=SUM(B2:B6)"],["Four","20","=COUNT(B2:B6)"],["Five","10","=MAX(B2:B6)"]];
  const temperature=[["Day","Temperature","Summary"],["1","18","=AVERAGE(B2:B6)"],["2","19","=MEDIAN(B2:B6)"],
    ["3","21","=MIN(B2:B6)"],["4","20","=MAX(B2:B6)"],["5","25","=SUM(B2:B6)"]];
  let matrix=empty(),selected=[0,0],prior=[],after=[];
  const copy=m=>m.map(r=>r.slice());
  function load(data,external=false){
    if(!data.length||data.length>rows||data.some(r=>!Array.isArray(r)||r.length>cols||r.some(x=>typeof x!=="string"||x.length>300)))
      throw new Error("Use at most 16 rows, 8 columns and 300 characters per cell.");
    const out=empty();
    data.forEach((row,r)=>row.forEach((x,c)=>out[r][c]=external?E.csvCell(x,{imported:true}):x));
    return out;
  }
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    matrix=load(saved||sample);
  }catch{matrix=load(sample);}
  const fields=Array.from({length:rows},(_,r)=>{
    const tr=tbody.insertRow();
    const th=document.createElement("th");th.scope="row";th.textContent=r+1;tr.append(th);
    return Array.from({length:cols},(_,c)=>{
      const td=tr.insertCell(),field=document.createElement("input");
      field.type="text";field.autocomplete="off";field.maxLength=300;field.setAttribute("aria-label","Cell "+id(r,c));
      const computed=document.createElement("span");computed.className="dots-cell-result";
      td.append(field,computed);
      field.addEventListener("focus",()=>select(r,c));
      field.addEventListener("change",()=>edit(r,c,field.value));
      field.addEventListener("keydown",e=>{
        if(e.key==="Enter"){
          e.preventDefault();
          edit(r,c,field.value);
          fields[Math.min(rows-1,r+1)][c].focus();
        }
      });
      return field;
    });
  });
  function select(r,c){
    selected=[r,c];
    bar.value=matrix[r][c];
    host.querySelector("[data-selected]").textContent=id(r,c);
  }
  function say(x){status.textContent=x;}
  function show(){
    const A=E.spreadsheet(matrix);
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const input=fields[r][c];
      input.value=matrix[r][c];
      let value;
      try{value=A.get(id(r,c));}catch(error){value=error.message;}
      const text=value===null?"":typeof value==="number"?Number(value.toFixed(7)).toString():String(value);
      input.title=matrix[r][c].startsWith("=")?text:"";
      input.nextElementSibling.textContent=input.title;
      input.nextElementSibling.hidden=!input.title;
      input.setAttribute("aria-label","Cell "+id(r,c)+(input.title?", result: "+input.title:""));
    }
    const [r,c]=selected;
    select(r,c);
    try{
      const result=A.get(id(r,c));
      preview.textContent=result===null?"Empty cell.":"Evaluated value: "+result;
    }catch(error){preview.textContent=error.message;}
    host.querySelector("[data-undo]").disabled=prior.length===0;
    host.querySelector("[data-redo]").disabled=after.length===0;
    try{localStorage.setItem(key,JSON.stringify(matrix));}catch{}
  }
  function update(next){
    prior.push(copy(matrix));
    if(prior.length>30)prior.shift();
    after=[];
    matrix=next;
    show();
  }
  function edit(r,c,value){
    if(matrix[r][c]===value){show();return;}
    const next=copy(matrix);next[r][c]=value;selected=[r,c];update(next);
    say("Saved "+id(r,c)+". Formulas recalculated.");
  }
  for(const [selector,forward] of [["[data-undo]",false],["[data-redo]",true]])
    host.querySelector(selector).addEventListener("click",()=>{
      const src=forward?after:prior,dst=forward?prior:after;
      if(!src.length)return;
      dst.push(copy(matrix));matrix=src.pop();show();
    });
  host.querySelector("[data-formula-form]").addEventListener("submit",e=>{e.preventDefault();edit(...selected,bar.value);});
  host.querySelector("[data-select-range]").addEventListener("click",()=>{
    const value=range.value.trim().toUpperCase();
    const m=/^([A-H])([1-9]|1[0-6])(?::([A-H])([1-9]|1[0-6]))?$/.exec(value);
    if(!m){say("Enter a range such as B2:B6.");return;}
    const r=Number(m[2])-1,c=m[1].charCodeAt(0)-65,r2=Number(m[4]||m[2])-1,c2=(m[3]||m[1]).charCodeAt(0)-65;
    fields[r][c].focus();
    fields.flat().forEach(f=>f.removeAttribute("data-in-range"));
    for(let y=Math.min(r,r2);y<=Math.max(r,r2);y++)
      for(let x=Math.min(c,c2);x<=Math.max(c,c2);x++)fields[y][x].dataset.inRange="";
    say("Selected "+value+". Use the range in an aggregate formula.");
  });
  host.querySelector("[data-load-sample]").addEventListener("click",()=>{
    update(load(host.querySelector("[data-sample]").value==="temperature"?temperature:sample));say("Sample loaded. Undo restores your previous sheet.");
  });
  host.querySelector("[data-clear]").addEventListener("click",()=>{update(empty());say("Cleared. Undo restores your sheet.");});
  host.querySelector("[data-import]").addEventListener("change",async e=>{
    const file=e.target.files[0];
    if(!file)return;
    try{
      if(file.size>24000)throw new Error("CSV is too large.");
      update(load(E.parseCsv((await file.text()).replace(/^\ufeff/,"")),true));
      say("Imported values. Formula-like CSV fields were kept as text.");
    }catch(error){say(error.message);}
    finally{e.target.value="";}
  });
  host.querySelector("[data-export]").addEventListener("click",()=>{
    const model=E.spreadsheet(matrix);
    const csv=matrix.map((row,r)=>row.map((x,c)=>{
      if(!x.startsWith("="))return E.csvCell(x);
      try{return E.csvCell(model.get(id(r,c)));}catch(error){return E.csvCell(error.message);}
    }).join(",")).join("\r\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.download="vyasa-worksheet.csv";a.href=url;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),200);
  });
  show();
})();
