(function(root,factory){
  "use strict";
  if(typeof module==="object"&&module.exports)module.exports=factory(require("./connect-engine.js"));
  else root.VyasaConnectMissions=factory(root.VyasaConnect);
})(globalThis,M=>{
  "use strict";
  const worlds={
    sports:{title:"Sports Data Arena",model:"bot",names:["Warm-up timing","Training split","Scoreboard balance","The missing fixture","Second-team review","Find the game gap","Remove a sensor spike","Build the tally wall","Verify the report","Tournament finale"],types:["mean","median","share","missing","compare","gap","outlier","plot","claim","mean"]},
    market:{title:"Market Price Detective",model:"factory",names:["Morning price check","Median market price","Sort the price tags","The absent stall","Two-town comparison","Greatest market spread","An unusually high price","Build a price plot","Publish the bulletin","Market certification"],types:["mean","median","plot","missing","compare","range","outlier","share","claim","gap"]},
    weather:{title:"Weather Data Observatory",model:"galaxy",names:["Sensor check","Typical temperature","Record the whole range","A missing reading","Daylight comparison","Difference at noon","A faulty sensor reading","Stack the frequencies","Check the headline","Seasonal investigation"],types:["mean","median","range","missing","compare","gap","outlier","plot","claim","mean"]},
    transit:{title:"Transit Dispatch Analytics",model:"railway",names:["Passenger count","Typical departure delay","Compare peak spread","Missing dispatch log","Two-platform trial","Balance the loads","Unusual rush-hour reading","Stack trip counts","Report the service claim","Final service plan"],types:["mean","median","range","missing","compare","share","outlier","plot","claim","gap"]},
    detective:{title:"The Case of the Missing Data",model:"temple",names:["The first tally","The middle clue","A missing notebook","Spread of clues","Build the evidence plot","Compare two witnesses","Find the suspicious reading","Test an inference","Recover the signed difference","Resolve the case"],types:["mean","median","missing","range","plot","compare","outlier","claim","gap","share"]},
    bot:{title:"Beat the Data Bot",model:"bot",names:["Fair share duel","Median sprint","Range sprint","Missing observation relay","Group comparison","Chart gap match","Outlier challenge","Plot challenge","Supported or unsupported","Data bot championship"],types:["share","median","range","missing","compare","gap","outlier","plot","claim","mean"]}
  };
  const format=M.fractionText;
  function mission(world,index,seed=0){
    const w=worlds[world],kind=w.types[index],step=1+Math.abs(seed)%8;
    const a=4+2*index+step, delta=2+(index+step)%6;
    const values=[a-2,a+delta,a,a+2*delta,a+1];
    const z=values.map(n=>n*1000);
    const s=M.statistics(z);
    const info={kind,title:w.names[index],values,target:""};
    const copy={
      mean:"Load the observations and calculate the mean before sending the report.",
      share:"Balance the readings so each allocation displays the same amount without changing their total.",
      median:"Place the observations in order to expose the central reading.",
      range:"Select the two extreme values, then compute the spread.",
      missing:"Send an average that includes measured zeroes and excludes the unrecorded entry.",
      compare:"Compare the means of the two samples. Give the second mean minus the first.",
      gap:"Compare paired reports. Give the difference of the two chosen bars.",
      outlier:"Remove the high reading as an investigation and compute the resulting mean.",
      plot:"Create one stack for each value and fill it with the exact number of observations.",
      claim:"Decide whether a summary statement follows from the observations."
    };
    if(kind==="mean"||kind==="share")info.target=format(s.meanExact);
    else if(kind==="median")info.target=format(s.medianExact);
    else if(kind==="range"){info.target=String((s.high-s.low)/1000);info.extremes=[s.low/1000,s.high/1000];}
    else if(kind==="missing"){
      info.values=[0,a,a+delta,null,a+3];
      info.target=format(M.statistics(info.values.filter(n=>n!==null).map(n=>1000*n)).meanExact);
    }else if(kind==="compare"){
      info.second=values.map(n=>n+delta);info.target=String(delta);
    }else if(kind==="gap"){
      info.second=values.map((n,i)=>n+(i===2?delta:1));info.index=2;info.target=String(delta);
    }else if(kind==="outlier"){
      info.values=[...values,a+4*delta+30];
      info.outlier=info.values.at(-1);info.target=format(s.meanExact);
    }else if(kind==="plot"){
      info.values=[a+delta,a,a+2*delta,a+delta,a,a+delta];
      info.counts=M.frequencies(info.values.map(n=>n*1000)).map(([n,count])=>[n/1000,count]);
    }else{
      info.proposed=String(a+(index%2?1:0));
      info.target=String(s.sorted.includes(Number(info.proposed)*1000));
    }
    return {...info,task:copy[kind]};
  }
  return {worlds,mission};
});
