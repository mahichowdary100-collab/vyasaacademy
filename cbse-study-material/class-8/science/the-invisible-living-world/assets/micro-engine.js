(function(root){
 "use strict";
 const optics=(eyepiece,objective)=>{
  if(![10,15].includes(eyepiece)||![4,10,40].includes(objective))throw new Error("Choose a supported lens.");
  return {magnification:eyepiece*objective,fieldFraction:4/objective};
 };
 function opticalView(eyepiece,objective,focus,light,x,y){
  const {magnification,fieldFraction}=optics(eyepiece,objective);
  const valid=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
  if(!valid(focus,0,100)||!valid(light,20,140)||!valid(x,-100,100)||!valid(y,-100,100))throw new Error("Use the labelled microscope control range.");
  return {magnification,fieldFraction,scale:magnification/40,blur:Math.abs(50-focus)*.11,brightness:light/100,x:x/100,y:y/100};
 }
 const order=["Cell","Tissue","Organ","Organ system","Organism"];
 function checkOrder(items){return items.length===order.length&&items.every((x,i)=>x===order[i]);}
 const shared=(root.VyasaInquiry&&typeof root.VyasaInquiry.fair==="function")?root.VyasaInquiry:null;
 const compare=(a,b)=>shared?shared.fair(a,b,0,[["Recorded group","A","B"],["Observation date","same","different"]]):null;
 const structures={
  plant:[
   ["Cell wall","A rigid outer layer supports the cell."],
   ["Cell membrane","This boundary lies inside the wall and helps regulate exchange."],
   ["Cytoplasm","Many processes and structures are found in the cytoplasm."],
   ["Nucleus","A membrane-bound compartment contains most of this cell’s DNA."],
   ["Central vacuole","Stores cell sap and contributes to cell firmness."],
   ["Chloroplasts","Photosynthesis occurs here in this representative green tissue."]],
  animal:[
   ["Cell membrane","A flexible boundary helps regulate exchange."],
   ["Cytoplasm","The contents outside the nucleus are represented by this region."],
   ["Nucleus","A membrane-bound compartment contains most of this cell’s DNA."]],
  bacterial:[
   ["Cell wall","A supporting wall surrounds the membrane of this representative bacterium."],
   ["Cell membrane","It bounds the cytoplasm and helps regulate exchange."],
   ["Cytoplasm","The nucleoid and ribosomes are found in the cytoplasm."],
   ["Nucleoid","DNA is organised in a region without a nuclear envelope."],
   ["Ribosomes","These small particles help build proteins. Enlarged in the model."]]
 };
 const api={optics,opticalView,order,checkOrder,compare,structures};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.VyasaMicro=api;
})(globalThis);
