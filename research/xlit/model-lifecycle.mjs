// Research-only coordinator. Trusted verified storage and reviewed session factory are injected.
// Never imports a runtime, queues requests, persists predictions, or silently reopens.
import {wordKey,validatedPrediction} from './worker-protocol.mjs';
import {createPinnedModelStore} from './model-store.mjs';
import {openRankedSession} from './session-pair.mjs';
import {createLeaseFactory,createLeasedModelLifecycle} from './model-lease.mjs';
export function createModelLifecycle({store,openSession}){
 if(!store||!['install','restore','remove'].every(k=>typeof store[k]==='function')||typeof openSession!=='function')throw new Error('Verified store and reviewed session factory required');
 let phase='cold',session=null;
 function admit(allowed,signal){
  signal?.throwIfAborted();if(!allowed.includes(phase))throw new Error('Model lifecycle not admitted: '+phase);
 }
 async function release(){
  const target=session;session=null;phase='closing';
  try{await target.close();phase='cold';}catch(error){phase='disabled';throw error;}
 }
 async function failAndRelease(error){
  try{await release();}catch(cleanup){throw new AggregateError([error,cleanup],'Model operation and cleanup failed',{cause:error});}
  throw error;
 }
 return Object.freeze({
  state:()=>phase,
  async install(files,{signal}={}){
   admit(['cold'],signal);phase='installing';
   try{return await store.install(files,{signal});}finally{phase='cold';}
  },
  async open({signal}={}){
   admit(['cold'],signal);phase='opening';
   let bundle;
   try{bundle=await store.restore({signal});signal?.throwIfAborted();if(bundle===null)throw new Error('No verified model installed');}
   catch(error){phase='cold';throw error;}
   try{
    session=await openSession(bundle,{signal});
    if(!session||typeof session.predict!=='function'||typeof session.close!=='function')throw new Error('Invalid reviewed session');
   }catch(error){
    // Creation may have allocated resources; do not retry a failed runtime in this coordinator.
    const target=session;session=null;phase='disabled';
    try{await target?.close?.();}catch(cleanup){throw new AggregateError([error,cleanup],'Model creation and cleanup failed',{cause:error});}
    throw error;
   }
   if(signal?.aborted)return failAndRelease(signal.reason);
   phase='ready';
  },
  async predict(word,{signal}={}){
   admit(['ready'],signal);const key=wordKey(word);phase='predicting';
   try{
    const result=await session.predict(key,{signal});signal?.throwIfAborted();
    const validated=validatedPrediction({candidates:result?.candidates,budgetLimited:result?.budgetLimited});
    phase='ready';return validated;
   }catch(error){return failAndRelease(error);}
  },
  async close(){
   if(phase==='cold')return;
   admit(['ready']);await release();
  },
  async remove({signal}={}){
   admit(['cold','ready'],signal);
   if(phase==='ready'){
    // Retain exclusive admission across the close-to-delete transition.
    const target=session;session=null;phase='removing';
    try{await target.close();}catch(error){phase='disabled';throw error;}
   }else phase='removing';
   try{signal?.throwIfAborted();await store.remove({signal});}finally{phase='cold';}
  }
 });
}
// Private storage opt-in and externally reviewed runtime loader remain separate prerequisites.
// This factory is not a security boundary or distribution approval, and is not used by public UI.
export function createPinnedBrowserLifecycle({approved=false,loadReviewedRuntime,width=3,maxSteps=40,idb,locks=globalThis.navigator?.locks}={}){
 if(typeof loadReviewedRuntime!=='function'||!Number.isInteger(width)||width<1||width>5||!Number.isInteger(maxSteps)||maxSteps<1||maxSteps>40)throw new Error('Reviewed runtime loader and valid decoder budget required');
 const store=createPinnedModelStore({approved,idb,locks});
 const lifecycle=createModelLifecycle({store,async openSession(bundle,{signal}){
  signal?.throwIfAborted();const ort=await loadReviewedRuntime({signal});signal?.throwIfAborted();
  return openRankedSession(ort,bundle,{signal,width,maxSteps});
 }});
 return createLeasedModelLifecycle({lifecycle,acquire:createLeaseFactory({locks})});
}
