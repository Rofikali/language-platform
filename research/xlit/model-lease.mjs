// Origin-wide lease for cooperating research contexts. Not a sandbox or physical memory limit.
import {withOwnedResources} from './ownership.mjs';
export const PINNED_SESSION_LOCK='lp-xlit-private-research-v1:session';
export const SYNTHETIC_SESSION_LOCK='lp-xlit-synthetic-research-v1:session';
export function createLeaseFactory({locks=globalThis.navigator?.locks,name=PINNED_SESSION_LOCK}={}){
 if(!locks||typeof locks.request!=='function'||typeof name!=='string'||!name.length||name.length>128)throw new Error('Web Locks lease required');
 return async function acquire({signal}={}){
  signal?.throwIfAborted();
  let grant,refuse,finish;
  const admitted=new Promise((resolve,reject)=>{grant=resolve;refuse=reject;});
  const lifetime=new Promise(resolve=>{finish=resolve;});
  const completion=Promise.resolve().then(()=>locks.request(name,{mode:'exclusive',ifAvailable:true},lock=>{
   if(!lock){refuse(new Error('Model session owned by another context'));return;}
   if(signal?.aborted){refuse(signal.reason);return;}
   grant();return lifetime;
  })).then(()=>{refuse(new Error('Model session lease not granted'));return {ok:true};},error=>{refuse(error);return {ok:false,error};});
  await admitted;
  return async()=>{finish();const result=await completion;if(!result.ok)throw result.error;};
 };
}
// All cooperating lifecycle operations share one lease; successful open holds it until close.
// A failed runtime release keeps its lease until the owning execution context is retired.
export function createLeasedModelLifecycle({lifecycle,acquire}){
 if(!lifecycle||!['state','install','open','predict','close','remove'].every(k=>typeof lifecycle[k]==='function')||typeof acquire!=='function')throw new Error('Lifecycle and lease factory required');
 let active=false,disabled=false,lease=null;
 const state=()=>disabled?'disabled':active&&['cold','ready'].includes(lifecycle.state())?'busy':lifecycle.state();
 async function run(allowed,signal,operation){
  signal?.throwIfAborted();
  if(active||disabled||!allowed.includes(lifecycle.state()))throw new Error('Leased model lifecycle not admitted: '+state());
  active=true;
  return withOwnedResources(async()=>{
   if(!lease)lease=await acquire({signal});
   signal?.throwIfAborted();return operation();
  },async errors=>{
   try{
    if(lease&&lifecycle.state()==='cold'){
     try{await lease();lease=null;}catch(error){disabled=true;errors.push(error);}
    }
   }finally{active=false;}
  });
 }
 return Object.freeze({
  state,
  install:(files,{signal}={})=>run(['cold'],signal,()=>lifecycle.install(files,{signal})),
  open:({signal}={})=>run(['cold'],signal,()=>lifecycle.open({signal})),
  predict:(word,{signal}={})=>run(['ready'],signal,()=>lifecycle.predict(word,{signal})),
  async close(){if(!active&&!disabled&&lifecycle.state()==='cold')return;return run(['ready'],undefined,()=>lifecycle.close());},
  remove:({signal}={})=>run(['cold','ready'],signal,()=>lifecycle.remove({signal}))
 });
}
