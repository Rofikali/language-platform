import test from 'node:test';
import assert from 'node:assert/strict';
import {Worker} from 'node:worker_threads';
import {requestFor,parseRequest,parseResponse,successFor,createEndpoint} from '../research/xlit/worker-protocol.mjs';
import {createWorkerPredictor} from '../research/xlit/worker-client.mjs';
const prediction={candidates:[{text:'মই',logProbability:-1}],budgetLimited:false};
function fixture({terminate=()=>{}}={}){
 const workers=[],timers=new Map();let id=0;
 const predict=createWorkerPredictor({makeWorker(){const w={sent:[],terminated:0,postMessage(v){this.sent.push(v);},terminate(){this.terminated++;return terminate();}};workers.push(w);return w;},schedule(fn){timers.set(++id,fn);return id;},unschedule(n){timers.delete(n);}});
 return {predict,workers,timers};
}
test('worker protocol rejects wrong version, request identity, additional fields and noncanonical word',()=>{
 const q=requestFor(1,'MOI');assert.equal(q.word,'moi');assert.deepEqual(parseRequest(q),q);
 for(const bad of [{...q,word:'MOI'},{...q,id:0},{...q,version:2},{...q,extra:true}])assert.throws(()=>parseRequest(bad));
 assert.throws(()=>parseResponse(successFor(1,prediction),2));
 assert.throws(()=>parseResponse({...successFor(1,prediction),extra:true},1));
 for(const bad of [{...prediction,candidates:[]},{...prediction,candidates:[{text:'x',logProbability:-1}]},{...prediction,candidates:[{text:'মই',logProbability:1}]},{...prediction,candidates:[{text:'মই',logProbability:-2},{text:'আমি',logProbability:-1}]}])assert.throws(()=>successFor(1,bad));
});
test('worker endpoint handles one request and redacts internal errors',async()=>{
 const endpoint=createEndpoint(async()=>{throw new Error('private path');});
 const result=await endpoint(requestFor(1,'moi'));assert.deepEqual(result,{version:1,id:1,kind:'failure',code:'PREDICTION_FAILED'});
 await assert.rejects(endpoint(requestFor(2,'moi')),/already admitted/);
});
test('worker success validates output, removes handlers, terminates and permits next job',async()=>{
 const f=fixture();const p=f.predict('moi');const w=f.workers[0];w.onmessage({data:successFor(w.sent[0].id,prediction)});
 assert.deepEqual(await p,prediction);assert.equal(w.terminated,1);assert.equal(w.onmessage,null);assert.equal(f.timers.size,0);
 const second=f.predict('moi');const x=f.workers[1];x.onmessage({data:successFor(x.sent[0].id,prediction)});await second;assert.notEqual(w.sent[0].id,x.sent[0].id);
});
test('cancellation holds admission through async termination and rejects stale result',async()=>{
 let done;const f=fixture({terminate:()=>new Promise(r=>{done=r;})});const c=new AbortController();
 const p=f.predict('moi',{signal:c.signal});const w=f.workers[0],stale=w.onmessage;c.abort();await assert.rejects(f.predict('ami'),/already active/);
 stale({data:successFor(w.sent[0].id,prediction)});done();await assert.rejects(p,e=>e.name==='AbortError');assert.equal(w.terminated,1);assert.equal(f.timers.size,0);
});
test('timeout and invalid response terminate worker, preabort does not create one',async()=>{
 const f=fixture();const c=new AbortController();c.abort();await assert.rejects(f.predict('moi',{signal:c.signal}));assert.equal(f.workers.length,0);
 const p=f.predict('moi');[...f.timers.values()][0]();await assert.rejects(p,/timed out/);assert.equal(f.workers[0].terminated,1);
 const q=f.predict('moi');f.workers[1].onmessage({data:successFor(1,prediction)});await assert.rejects(q,/identity/);assert.equal(f.workers[1].terminated,1);
});
test('termination failure disables predictor instead of starting a replacement',async()=>{
 const f=fixture({terminate:()=>{throw new Error('termination failure');}});const p=f.predict('moi');f.workers[0].onerror();
 await assert.rejects(p,e=>e instanceof AggregateError&&e.errors.length===2);await assert.rejects(f.predict('ami'),/disabled/);assert.equal(f.workers.length,1);
});
test('real Node worker thread structured clone and asynchronous termination with synthetic predictor',async()=>{
 const predict=createWorkerPredictor({timeoutMs:5000,makeWorker(){
  const worker=new Worker(new URL('../research/xlit/synthetic-worker.mjs',import.meta.url));const adapter={postMessage:v=>worker.postMessage(v),terminate:()=>worker.terminate(),onmessage:null,onerror:null,onmessageerror:null};
  worker.on('message',data=>adapter.onmessage?.({data}));worker.on('error',e=>adapter.onerror?.(e));worker.on('messageerror',e=>adapter.onmessageerror?.(e));return adapter;
 }});
 assert.deepEqual(await predict('moi'),prediction);
});

test('abort during successful asynchronous termination suppresses publication',async()=>{
 let done;const f=fixture({terminate:()=>new Promise(r=>{done=r;})});const c=new AbortController();
 const p=f.predict('moi',{signal:c.signal});const w=f.workers[0];w.onmessage({data:successFor(w.sent[0].id,prediction)});c.abort();await assert.rejects(f.predict('ami'),/already active/);done();await assert.rejects(p,e=>e.name==='AbortError');assert.equal(w.terminated,1);
});
test('synchronous postMessage failure terminates worker and releases admission',async()=>{
 let created=0,terminated=0;const p=createWorkerPredictor({makeWorker(){created++;return {postMessage(){throw new Error('send failure');},terminate(){terminated++;}};}});
 await assert.rejects(p('moi'),/send failure/);await assert.rejects(p('ami'),/send failure/);assert.equal(created,2);assert.equal(terminated,2);
});
