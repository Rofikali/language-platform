// Test-only persistent browser worker. State demonstrates session reuse, not model accuracy.
import {createSessionEndpoint} from './persistent-worker.mjs';
const receive=createSessionEndpoint(async()=>{
 if(!(self instanceof DedicatedWorkerGlobalScope))throw new Error('Not a dedicated worker');
 let count=0,closed=false;
 return {async predict(word){
  if(closed)throw new Error('Closed fixture');
  if(word==='hold')await new Promise(()=>{});
  if(word!=='moi')throw new Error('Synthetic failure');
  return {candidates:[{text:++count===1?'মই':'আমি',logProbability:-1}],budgetLimited:false};
 },async close(){if(closed)throw new Error('Duplicate close');closed=true;}};
});
self.addEventListener('message',async event=>{self.postMessage(await receive(event.data));});
