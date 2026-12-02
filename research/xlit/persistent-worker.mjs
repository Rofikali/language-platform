// Research-only persistent session endpoint and host lifecycle; no runtime imports.
// The existing disposable worker remains the simpler baseline.
import {PROTOCOL_VERSION,requestFor,parseRequest,parseResponse,successFor} from './worker-protocol.mjs';
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const validId=id=>Number.isSafeInteger(id)&&id>0;
function control(id,kind){
 if(!validId(id)||!['open','close','ready','closed'].includes(kind))throw new Error('Invalid session control');
 return Object.freeze({version:PROTOCOL_VERSION,id,kind});
}
function failure(id){return Object.freeze({version:PROTOCOL_VERSION,id,kind:'failure',code:'SESSION_FAILED'});}
function parseControl(value,kind,id=value?.id){
 if(!exact(value,['version','id','kind'])||value.version!==PROTOCOL_VERSION||!validId(id)||value.id!==id||value.kind!==kind)throw new Error('Invalid session control message');
 return control(id,kind);
}
function parseReply(value,kind,id){
 if(exact(value,['version','id','kind','code'])&&value.version===PROTOCOL_VERSION&&value.id===id&&value.kind==='failure'&&value.code==='SESSION_FAILED')throw new Error('Worker session failed');
 return kind==='predict'?parseResponse(value,id):parseControl(value,kind==='open'?'ready':'closed',id);
}
export function createSessionEndpoint(open){
 if(typeof open!=='function')throw new TypeError('Session factory required');
 let phase='cold',session=null,busy=false,lastId=0;
 return async value=>{
  if(busy||phase==='closed'||phase==='failed')throw new Error('Session request not admitted');
  const kind=value?.kind;
  const request=kind==='predict'?parseRequest(value):parseControl(value,kind==='open'?'open':'close');
  if(request.id<=lastId||((kind==='open')?phase!=='cold':phase!=='ready'))throw new Error('Unexpected session request');
  lastId=request.id;busy=true;
  try{
   if(kind==='open'){
    session=await open();
    if(!session||typeof session.predict!=='function'||typeof session.close!=='function')throw new Error('Invalid session handle');
    phase='ready';return control(request.id,'ready');
   }
   if(kind==='predict'){
    const result=await session.predict(request.word);
    return successFor(request.id,{candidates:result.candidates,budgetLimited:result.budgetLimited});
   }
   const closing=session;session=null;await closing.close();phase='closed';return control(request.id,'closed');
  }catch{
   const closing=session;session=null;phase='failed';
   try{await closing?.close?.();}catch{/* generic failure; host must retire worker */}
   return failure(request.id);
  }finally{busy=false;}
 };
}
export function createPersistentWorkerSession({makeWorker,timeoutMs=15000,schedule=setTimeout,unschedule=clearTimeout}){
 if(typeof makeWorker!=='function'||!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>60000)throw new Error('Invalid worker configuration');
 let phase='cold',worker=null,pending=null,seq=0;
 async function retire(){
  phase='draining';const target=worker,errors=[];let failed=false;
  if(target){
   for(const key of ['onmessage','onerror','onmessageerror'])try{target[key]=null;}catch(e){errors.push(e);}
   try{await target.terminate();}catch(e){errors.push(e);failed=true;}
  }
  worker=null;phase=failed?'disabled':'cold';return errors;
 }
 function attach(target){
  if(!target||typeof target.postMessage!=='function'||typeof target.terminate!=='function')throw new Error('Invalid worker adapter');
  function receive(event){
   if(worker!==target||phase==='draining')return;
   if(!pending){void retire();return;}
   pending.receive(event.data);
  }
  function fault(){
   if(worker!==target||phase==='draining')return;
   if(pending)pending.fail(new Error('Worker session execution failed'));else void retire();
  }
  target.onmessage=receive;target.onerror=fault;target.onmessageerror=fault;
 }
 async function exchange(kind,word,signal){
  signal?.throwIfAborted();
  if(phase!==(kind==='open'?'cold':'ready'))throw new Error('Worker session not admitted: '+phase);
  if(seq===Number.MAX_SAFE_INTEGER)throw new Error('Session request ID exhausted');
  const request=kind==='predict'?requestFor(++seq,word):control(++seq,kind);
  phase=kind==='open'?'opening':kind==='close'?'closing':'predicting';
  return new Promise((resolve,reject)=>{
   let done=false,timer,hasTimer=false;
   const abort=()=>void finish(false,signal.reason);
   async function finish(ok,value){
    if(done)return;done=true;pending=null;const errors=[];
    try{if(hasTimer)unschedule(timer);}catch(e){errors.push(e);}
    try{signal?.removeEventListener('abort',abort);}catch(e){errors.push(e);}
    if(!ok||kind==='close'||errors.length)errors.push(...await retire());else phase='ready';
    if(ok&&signal?.aborted){
     ok=false;value=signal.reason;
     if(phase==='ready')errors.push(...await retire());
    }
    if(errors.length){reject(new AggregateError(ok?errors:[value,...errors],'Worker session cleanup failed',{cause:ok?errors[0]:value}));return;}
    if(ok)resolve(value);else reject(value);
   }
   pending={receive(value){if(done)return;try{void finish(true,parseReply(value,kind,request.id));}catch(e){void finish(false,e);}},fail:error=>void finish(false,error)};
   try{
    if(kind==='open'){worker=makeWorker();attach(worker);}
    signal?.addEventListener('abort',abort,{once:true});
    if(signal?.aborted){abort();return;}
    timer=schedule(()=>void finish(false,new Error('Worker session timed out')),timeoutMs);hasTimer=true;
    if(done){unschedule(timer);return;}
    worker.postMessage(request);
   }catch(error){void finish(false,error);}
  });
 }
 return Object.freeze({open:({signal}={})=>exchange('open',null,signal),predict:(word,{signal}={})=>exchange('predict',word,signal),close:({signal}={})=>exchange('close',null,signal),state:()=>phase});
}
