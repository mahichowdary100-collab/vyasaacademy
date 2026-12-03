'use strict';
importScripts('number-engine.js');
self.addEventListener('message',({data})=>{
  try {self.postMessage({solutions:self.VyasaNumberPlay.solve(data)});}
  catch(error){self.postMessage({error:error.message});}
});
