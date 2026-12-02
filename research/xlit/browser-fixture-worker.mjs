// Browser test fixture only; never loads real model or runtime.
import {createEndpoint} from './worker-protocol.mjs';
const endpoint=createEndpoint(async word=>{
 if(word==='hold')await new Promise(()=>{});
 if(word!=='moi'&&word!=='unknown')throw new Error('Synthetic failure');
 if(!(self instanceof DedicatedWorkerGlobalScope))throw new Error('Not a dedicated worker');
 return {candidates:[{text:word==='unknown'?'ঘৰ':'মই',logProbability:-1}],budgetLimited:false};
});
self.addEventListener('message',async event=>{
 if(event.data?.word==='invalid'){self.postMessage({version:1,id:event.data.id+1,kind:'result'});return;}
 self.postMessage(await endpoint(event.data));
},{once:true});
