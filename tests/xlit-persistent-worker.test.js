import test from 'node:test';
import assert from 'node:assert/strict';
import {Worker} from 'node:worker_threads';
import {createSessionEndpoint,createPersistentWorkerSession} from '../research/xlit/persistent-worker.mjs';
import {requestFor} from '../research/xlit/worker-protocol.mjs';
const prediction={candidates:[{text:'মই',logProbability:-1}],budgetLimited:false};
const control=(id,kind)=>({version:1,id,kind});
test('persistent endpoint opens once, handles multiple requests and closes once',async()=>{
 let opens=0,predictions=0,closes=0;
 const receive=createSessionEndpoint(async()=>{opens++;return {async predict(){predictions++;return prediction;},async close(){closes++;}};});
 assert.deepEqual(await receive(control(1,'open')),control(1,'ready'));
 assert.equal((await receive(requestFor(2,'moi'))).prediction.candidates[0].text,'মই');
 await assert.rejects(receive(requestFor(2,'moi')),/Unexpected/);
 await receive(requestFor(3,'moi'));assert.deepEqual(await receive(control(4,'close')),control(4,'closed'));
 assert.deepEqual([opens,predictions,closes],[1,2,1]);await assert.rejects(receive(requestFor(5,'moi')),/not admitted/);
});
test('endpoint rejects concurrent work and cleans failed prediction once without raw error',async()=>{
 let finish,closes=0;
 const receive=createSessionEndpoint(async()=>({predict:()=>new Promise((_,reject)=>{finish=reject;}),close(){closes++;}}));
 await receive(control(1,'open'));const first=receive(requestFor(2,'moi'));
 await assert.rejects(receive(control(3,'close')),/not admitted/);finish(new Error('private path'));
 assert.deepEqual(await first,{version:1,id:2,kind:'failure',code:'SESSION_FAILED'});assert.equal(closes,1);
 await assert.rejects(receive(requestFor(3,'moi')),/not admitted/);
});
function fake({terminate=()=>{}}={}){
 const workers=[],timers=new Map();let id=0;
 const host=createPersistentWorkerSession({makeWorker(){const w={sent:[],terminated:0,postMessage(v){this.sent.push(v);},terminate(){this.terminated++;return terminate();}};workers.push(w);return w;},schedule(fn){timers.set(++id,fn);return id;},unschedule(n){timers.delete(n);}});
 return {host,workers,timers};
}
function reply(w,kind){const id=w.sent.at(-1).id;w.onmessage({data:kind==='result'?{version:1,id,kind,prediction}:control(id,kind)});}
async function open(f){const p=f.host.open();reply(f.workers.at(-1),'ready');await p;}
test('host reuses one worker for multiple predictions then gracefully closes',async()=>{
 const f=fake();await assert.rejects(f.host.predict('moi'),/cold/);await open(f);assert.equal(f.host.state(),'ready');
 const w=f.workers[0];for(let i=0;i<2;i++){const p=f.host.predict('moi');await assert.rejects(f.host.close(),/predicting/);reply(w,'result');assert.deepEqual(await p,prediction);}
 const close=f.host.close();reply(w,'closed');await close;assert.equal(f.host.state(),'cold');assert.equal(f.workers.length,1);assert.equal(w.terminated,1);assert.equal(f.timers.size,0);
});
test('abort and timeout retire persistent worker, hold admission during termination and allow reopen',async()=>{
 let finish;const f=fake({terminate:()=>new Promise(r=>{finish=r;})});await open(f);
 const c=new AbortController(),p=f.host.predict('moi',{signal:c.signal});const stale=f.workers[0].onmessage;c.abort();
 assert.equal(f.host.state(),'draining');await assert.rejects(f.host.open(),/draining/);
 stale({data:control(2,'ready')});finish();await assert.rejects(p,e=>e.name==='AbortError');assert.equal(f.host.state(),'cold');
 const q=f.host.open();[...f.timers.values()][0]();finish();await assert.rejects(q,/timed out/);assert.equal(f.host.state(),'cold');
});
test('malformed reply and unsolicited idle message retire worker; termination failure disables',async()=>{
 const f=fake();await open(f);const w=f.workers[0];const p=f.host.predict('moi');w.onmessage({data:control(99,'ready')});await assert.rejects(p);assert.equal(f.host.state(),'cold');
 await open(f);f.workers[1].onmessage({data:control(99,'ready')});await Promise.resolve();assert.equal(f.host.state(),'cold');
 const bad=fake({terminate(){throw new Error('termination failure');}});await open(bad);const q=bad.host.predict('moi');bad.workers[0].onerror();await assert.rejects(q,e=>e instanceof AggregateError);assert.equal(bad.host.state(),'disabled');
});
test('actual Node worker preserves session state across predictions and graceful close',async()=>{
 const host=createPersistentWorkerSession({timeoutMs:5000,makeWorker(){
  const worker=new Worker(new URL('../research/xlit/synthetic-session-worker.mjs',import.meta.url));const adapter={postMessage:v=>worker.postMessage(v),terminate:()=>worker.terminate(),onmessage:null,onerror:null,onmessageerror:null};
  worker.on('message',data=>adapter.onmessage?.({data}));worker.on('error',e=>adapter.onerror?.(e));worker.on('messageerror',e=>adapter.onmessageerror?.(e));return adapter;
 }});
 await host.open();try{assert.equal((await host.predict('moi')).candidates[0].text,'মই');assert.equal((await host.predict('moi')).candidates[0].text,'আমি');}finally{if(host.state()==='ready')await host.close();}
 assert.equal(host.state(),'cold');
});
