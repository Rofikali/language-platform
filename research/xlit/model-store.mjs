// Private research only. Separate from public shell/cache and never caches user text or runtime code.
import {BROWSER_MODEL_PINS,BROWSER_MODEL_REVISION,verifyFileSet} from './browser-bundle.mjs';
const STORE='bundle',KEY='active';
export const MODEL_STORE_NAME='lp-xlit-private-research-v1';
export const FIXTURE_STORE_NAME='lp-xlit-synthetic-research-v1';
function openDatabase(idb,name){
 return new Promise((resolve,reject)=>{
  let refused=false;const req=idb.open(name,1);
  req.onupgradeneeded=()=>{req.result.createObjectStore(STORE);};
  req.onblocked=()=>{refused=true;reject(new Error('Model store upgrade blocked'));};
  req.onerror=()=>reject(req.error??new Error('Model store open failed'));
  req.onsuccess=()=>{const db=req.result;if(refused){db.close();return;}db.onversionchange=()=>db.close();resolve(db);};
 });
}
async function transaction(idb,name,mode,operation){
 const db=await openDatabase(idb,name);
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,mode);let req;
  tx.oncomplete=()=>resolve(req.result);
  tx.onabort=()=>reject(tx.error??new Error('Model store transaction aborted'));
  tx.onerror=()=>{}; // Transaction abort reports the final outcome.
  try{req=operation(tx.objectStore(STORE));}catch(error){try{tx.abort();}catch{}reject(error);}
 });}finally{db.close();}
}
function createStore({name,revision,plan,idb,locks,approved}){
 if(approved!==true)throw new Error('Explicit private storage opt-in required');
 if(!idb||typeof idb.open!=='function'||!locks||typeof locks.request!=='function')throw new Error('IndexedDB and Web Locks required');
 if(!Array.isArray(plan)||plan.length!==5)throw new Error('Invalid model plan');
 const pins=Object.freeze(Array.from(plan,p=>Object.freeze({name:p.name,bytes:p.bytes,sha256:p.sha256})));
 const lockName=name+':operation';
 const exclusive=(signal,task)=>{signal?.throwIfAborted();return locks.request(lockName,{mode:'exclusive',...(signal?{signal}:{})},async()=>{signal?.throwIfAborted();return task();});};
 return Object.freeze({
  async install(files,{signal}={}){
   if(!Array.isArray(files)||files.length!==5)throw new Error('Exactly five model files required');
   const selected=Object.freeze([...files]);
   return exclusive(signal,async()=>{
    await verifyFileSet(selected,pins,{signal});
    // No cancellation claim after transaction admission: return its actual commit outcome.
    signal?.throwIfAborted();
    await transaction(idb,name,'readwrite',s=>s.put({schema:1,revision,files:selected},KEY));
    return Object.freeze({revision,bytes:pins.reduce((n,p)=>n+p.bytes,0)});
   });
  },
  async restore({signal}={}){
   return exclusive(signal,async()=>{
    const record=await transaction(idb,name,'readonly',s=>s.get(KEY));
    signal?.throwIfAborted();
    if(record===undefined)return null;
    if(!record||record.schema!==1||record.revision!==revision||!Array.isArray(record.files))throw new Error('Unexpected stored model identity');
    // Verify every byte and metadata again. Never serve unchecked stored contents.
    return verifyFileSet(record.files,pins,{signal});
   });
  },
  async remove({signal}={}){
   return exclusive(signal,async()=>{
    signal?.throwIfAborted();
    await transaction(idb,name,'readwrite',s=>s.delete(KEY));
   });
  }
 });
}
// Requires separately approved private research storage; not wired into UI or service worker.
export function createPinnedModelStore({approved=false,idb=globalThis.indexedDB,locks=globalThis.navigator?.locks}={}){
 return createStore({name:MODEL_STORE_NAME,revision:BROWSER_MODEL_REVISION,plan:BROWSER_MODEL_PINS,idb,locks,approved});
}
// Synthetic namespace only; deliberately cannot select actual model-store name.
export function createSyntheticModelStore({plan,idb=globalThis.indexedDB,locks=globalThis.navigator?.locks}){
 return createStore({name:FIXTURE_STORE_NAME,revision:'synthetic-v1',plan,idb,locks,approved:true});
}
