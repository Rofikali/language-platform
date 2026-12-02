// Disposable research worker adapter. Worker factory is trusted and synchronous.
// terminate() may return a Promise; admission stays held until it settles.
import {requestFor,parseResponse} from './worker-protocol.mjs';
const DEFAULT_TIMEOUT=15000;
export function createWorkerPredictor({makeWorker,timeoutMs=DEFAULT_TIMEOUT,schedule=setTimeout,unschedule=clearTimeout}){
 if(typeof makeWorker!=='function'||!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>60000)throw new Error('Invalid worker configuration');
 let active=false,poisoned=false,nextId=0;
 return async function predict(word,{signal}={}){
  signal?.throwIfAborted();
  if(poisoned)throw new Error('Worker cleanup failed; predictor disabled');
  if(active)throw new Error('Worker inference already active');
  if(nextId===Number.MAX_SAFE_INTEGER)throw new Error('Request ID exhausted');
  const request=requestFor(++nextId,word);
  active=true;
  return new Promise((resolve,reject)=>{
   let worker,timer,settled=false,hasTimer=false;
   const abort=()=>void finish(false,signal.reason);
   async function finish(ok,value){
    if(settled)return;settled=true;
    const errors=[];
    try{if(hasTimer)unschedule(timer);}catch(e){errors.push(e);}
    try{signal?.removeEventListener('abort',abort);}catch(e){errors.push(e);}
    if(worker){
     for(const k of ['onmessage','onerror','onmessageerror'])try{worker[k]=null;}catch(e){errors.push(e);}
     try{await worker.terminate();}catch(e){errors.push(e);poisoned=true;}
    }
    // A response is not publishable until cleanup settles; cancellation can occur during termination.
    if(ok&&signal?.aborted){ok=false;value=signal.reason;}
    active=false;
    if(errors.length){reject(new AggregateError(ok?errors:[value,...errors],'Worker cleanup failed',{cause:ok?errors[0]:value}));return;}
    if(ok)resolve(value);else reject(value);
   }
   try{
    worker=makeWorker();
    if(!worker||typeof worker.postMessage!=='function'||typeof worker.terminate!=='function'){poisoned=Boolean(worker);throw new Error('Invalid worker adapter');}
    worker.onmessage=e=>{if(settled)return;try{void finish(true,parseResponse(e.data,request.id));}catch(error){void finish(false,error);}};
    worker.onerror=()=>void finish(false,new Error('Worker execution failed'));
    worker.onmessageerror=()=>void finish(false,new Error('Worker message failed'));
    signal?.addEventListener('abort',abort,{once:true});
    if(signal?.aborted){abort();return;}
    timer=schedule(()=>void finish(false,new Error('Worker inference timed out')),timeoutMs);hasTimer=true;
    if(settled){unschedule(timer);return;}
    worker.postMessage(request);
   }catch(error){void finish(false,error);}
  });
 };
}
