import {runEditorFixture} from './editor-fixture.mjs';
// Browser-only synthetic exercise of the same research client and protocol.
import {createWorkerPredictor} from './worker-client.mjs';
import {createPersistentWorkerSession} from './persistent-worker.mjs';
const expect=(ok,label)=>{if(!ok)throw new Error(label);};
async function rejects(p,match){try{await p;}catch(e){expect(match.test(String(e)),String(e));return;}throw new Error('Expected rejection');}
async function run(){
 let created=0,terminated=0;const makeWorker=()=>{
  const worker=new Worker('/fixture-worker.mjs',{type:'module'});created++;
  const terminate=worker.terminate.bind(worker);worker.terminate=()=>{terminated++;terminate();};return worker;
 };
 const predict=createWorkerPredictor({makeWorker,timeoutMs:5000});
 const expected=await predict('MOI');expect(expected.candidates[0].text==='মই'&&expected.candidates.length===1,'structured clone result');
 await rejects(predict('fail'),/Worker prediction failed/);
 await rejects(predict('invalid'),/Unexpected worker response identity/);
 const controller=new AbortController();const hold=predict('hold',{signal:controller.signal});
 await rejects(predict('moi'),/already active/);controller.abort();await rejects(hold,/AbortError/);
 const quick=createWorkerPredictor({makeWorker,timeoutMs:100});
 await rejects(quick('hold'),/timed out/);
 const recovered=await predict('moi');expect(recovered.candidates[0].text==='মই','retry after cancellation');
 expect(created===6&&terminated===6,'all workers terminated once');
 return {ok:true,created,terminated};
}
async function runPersistent(){
 let created=0,terminated=0;
 const host=createPersistentWorkerSession({timeoutMs:5000,makeWorker(){
  const w=new Worker('/fixture-session-worker.mjs',{type:'module'});created++;
  const terminate=w.terminate.bind(w);w.terminate=()=>{terminated++;terminate();};return w;
 }});
 await rejects(host.predict('moi'),/cold/);
 await host.open();expect(host.state()==='ready','ready after open');
 expect((await host.predict('moi')).candidates[0].text==='মই','first prediction');
 expect((await host.predict('moi')).candidates[0].text==='আমি','persistent state reuse');
 expect(created===1&&terminated===0,'single worker reused');
 await host.close();expect(host.state()==='cold'&&terminated===1,'graceful close');
 await host.open();const c=new AbortController(),pending=host.predict('hold',{signal:c.signal});
 await rejects(host.close(),/predicting/);c.abort();await rejects(pending,/AbortError/);
 expect(host.state()==='cold'&&terminated===2,'cancel retires session');
 await host.open();expect((await host.predict('moi')).candidates[0].text==='মই','fresh state after abort');
 await rejects(host.predict('fail'),/Worker session failed/);
 expect(host.state()==='cold'&&terminated===3,'failure retires session');
 await host.open();expect((await host.predict('moi')).candidates[0].text==='মই','reopen after failure');
 await host.close();expect(created===4&&terminated===4&&host.state()==='cold','all persistent workers retired');
 return {created,terminated};
}
async function runVerifiedSession(){
 const w=new Worker('/fixture-verified-worker.mjs',{type:'module'});
 try{return await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Verified fixture timeout')),5000);w.onmessage=e=>{clearTimeout(timer);e.data?.ok?resolve(e.data.stats):reject(new Error('Verified session fixture failed'));};w.onerror=()=>{clearTimeout(timer);reject(new Error('Verified worker failed'));};w.postMessage('start');});}finally{w.terminate();}
}
async function runOriginLease(){
 const a=new Worker('/fixture-lease-worker.mjs',{type:'module'}),b=new Worker('/fixture-lease-worker.mjs',{type:'module'});
 function send(w,kind){return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{w.onmessage=null;reject(new Error('Lease fixture timeout'));},5000);
  w.onmessage=e=>{clearTimeout(timer);w.onmessage=null;resolve(e.data);};
  w.onerror=()=>{clearTimeout(timer);reject(new Error('Lease fixture worker error'));};w.postMessage(kind);
 });}
 try{
  expect((await send(a,'acquire')).ok===true,'first worker lease');
  const blocked=await send(b,'acquire');expect(!blocked.ok&&blocked.contended,'cross-worker contention');
  expect((await send(a,'release')).ok===true,'first worker release');
  expect((await send(b,'acquire')).ok===true,'second worker lease');
  b.terminate();
  const end=performance.now()+4000;let recovered=false;
  while(performance.now()<end){
   const result=await send(a,'acquire');if(result.ok){recovered=true;break;}
   expect(result.contended,'unexpected lease failure');await new Promise(r=>setTimeout(r,20));
  }
  expect(recovered,'lease unavailable after worker termination');expect((await send(a,'release')).ok===true,'final release');
  return {crossWorkerContention:true,released:true,recoveredAfterTermination:true};
 }finally{a.terminate();b.terminate();}
}
(async()=>({...await run(),persistent:await runPersistent(),verified:await runVerifiedSession(),lease:await runOriginLease(),editor:await runEditorFixture()}))().then(result=>{globalThis.lpWorkerResult=result;},error=>{globalThis.lpWorkerResult={ok:false,error:String(error)};});
