// Actual IndexedDB/Web Locks browser fixture with synthetic non-ONNX bytes only.
import {fixtureBundle} from './browser-session-fixture.mjs';
import {createPinnedModelStore,createSyntheticModelStore,FIXTURE_STORE_NAME,MODEL_STORE_NAME} from './model-store.mjs';
const check=(v,m)=>{if(!v)throw new Error(m);};
async function refuses(task,pattern){try{await task();}catch(e){check(pattern.test(String(e)),String(e));return;}throw new Error('Expected refusal');}
async function corrupt(files){
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open(FIXTURE_STORE_NAME,1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
 try{await new Promise((resolve,reject)=>{const tx=db.transaction('bundle','readwrite');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);tx.objectStore('bundle').put({schema:1,revision:'synthetic-v1',files},'active');});}finally{db.close();}
}
export async function runModelStoreFixture(){
 const {files,plan}=await fixtureBundle(),s=createSyntheticModelStore({plan}),second=createSyntheticModelStore({plan});
 await refuses(async()=>createPinnedModelStore(),/opt-in/);
 check(!(await indexedDB.databases()).some(db=>db.name===MODEL_STORE_NAME),'actual namespace created');
 check(await s.restore()===null,'expected absent record');
 const installed=await s.install(files);check(installed.bytes===plan.reduce((n,p)=>n+p.bytes,0),'size report');
 check((await second.restore()).codec.encode('a').join(',')==='0,2,1','restore codec');
 const bad=[...files];bad[4]=new File(['x'.repeat(plan[4].bytes)],plan[4].name);
 await refuses(()=>s.install(bad),/SHA-256 mismatch/);
 check(new TextDecoder().decode((await second.restore()).decoder)==='synthetic decoder','failed replacement damaged old record');
 let release,entered;const holding=new Promise(r=>{release=r;}),started=new Promise(r=>{entered=r;});
 const locked=navigator.locks.request(FIXTURE_STORE_NAME+':operation',async()=>{entered();await holding;});
 await started;const controller=new AbortController();const pending=s.remove({signal:controller.signal});controller.abort();
 try{await refuses(()=>pending,/AbortError/);}finally{release();await locked;}
 check(await second.restore()!==null,'aborted queued removal changed record');
 await corrupt(bad);await refuses(()=>s.restore(),/SHA-256 mismatch/);
 await second.remove();check(await s.restore()===null,'explicit removal failed');
 check(!(await indexedDB.databases()).some(db=>db.name===MODEL_STORE_NAME),'actual namespace created');
 return {atomicInstall:true,verifiedRestore:true,corruptionRefused:true,queuedAbort:true,removed:true,actualNamespaceUntouched:true};
}
