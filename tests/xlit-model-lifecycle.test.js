import test from 'node:test';
import assert from 'node:assert/strict';
import {createModelLifecycle,createPinnedBrowserLifecycle} from '../research/xlit/model-lifecycle.mjs';
const prediction={candidates:[{text:'মই',logProbability:-1}],budgetLimited:false};
function fixture({initial=true,closeError=false,predictError=false,openError=false,delayPredict=false,delayClose=false}={}){
 let stored=initial,resolvePrediction,resolveClose;const calls=[];
 const store={async install(){calls.push('install');stored=true;return {bytes:1};},async restore(){calls.push('restore');return stored?{verified:true}:null;},async remove(){calls.push('remove');stored=false;}};
 const openSession=async b=>{assert.equal(b.verified,true);calls.push('open');if(openError)throw new Error('open failure');return {async predict(){calls.push('predict');if(predictError)throw new Error('predict failure');if(delayPredict)await new Promise(r=>{resolvePrediction=r;});return prediction;},async close(){calls.push('close');if(delayClose)await new Promise(r=>{resolveClose=r;});if(closeError)throw new Error('close failure');}};};
 const host=createModelLifecycle({store,openSession});
 return {host,calls,stored:()=>stored,finishPrediction:()=>resolvePrediction(),finishClose:()=>resolveClose()};
}
test('explicit install, open, prediction and remove release session before deletion',async()=>{
 const f=fixture({initial:false});await assert.rejects(f.host.open(),/No verified/);assert.equal(f.host.state(),'cold');await f.host.install([]);await f.host.open();
 assert.deepEqual(await f.host.predict('MOI'),prediction);await f.host.remove();assert.equal(f.host.state(),'cold');assert.equal(f.stored(),false);assert.deepEqual(f.calls,['restore','install','restore','open','predict','close','remove']);
});
test('prediction and removal hold exclusive local admission until work settles',async()=>{
 const f=fixture({delayPredict:true,delayClose:true});await f.host.open();const p=f.host.predict('moi');await assert.rejects(f.host.remove(),/predicting/);await assert.rejects(f.host.predict('moi'),/predicting/);f.finishPrediction();await p;
 const removal=f.host.remove();assert.equal(f.host.state(),'removing');await assert.rejects(f.host.open(),/removing/);await assert.rejects(f.host.install([]),/removing/);f.finishClose();await removal;assert.equal(f.stored(),false);
});
test('cancelled prediction drains, releases session and does not publish',async()=>{
 const f=fixture({delayPredict:true});await f.host.open();const c=new AbortController(),p=f.host.predict('moi',{signal:c.signal});c.abort();
 await assert.rejects(f.host.close(),/predicting/);f.finishPrediction();await assert.rejects(p,e=>e.name==='AbortError');assert.equal(f.host.state(),'cold');assert.equal(f.stored(),true);assert.deepEqual(f.calls,['restore','open','predict','close']);
});
test('failed runtime creation disables retries and failed release prevents deletion',async()=>{
 const a=fixture({openError:true});await assert.rejects(a.host.open(),/open failure/);assert.equal(a.host.state(),'disabled');await assert.rejects(a.host.open(),/disabled/);
 const b=fixture({closeError:true});await b.host.open();await assert.rejects(b.host.remove(),/close failure/);assert.equal(b.host.state(),'disabled');assert.equal(b.stored(),true);assert.ok(!b.calls.includes('remove'));
});
test('failed prediction releases session and preserves both failures',async()=>{
 const f=fixture({predictError:true,closeError:true});await f.host.open();await assert.rejects(f.host.predict('moi'),e=>e instanceof AggregateError&&/predict failure/.test(e.cause.message)&&/close failure/.test(e.errors[1].message));assert.equal(f.host.state(),'disabled');
});
test('abort during close-to-delete transition preserves stored record',async()=>{
 const f=fixture({delayClose:true});await f.host.open();const c=new AbortController(),p=f.host.remove({signal:c.signal});c.abort();f.finishClose();await assert.rejects(p,e=>e.name==='AbortError');assert.equal(f.host.state(),'cold');assert.equal(f.stored(),true);
});
test('pinned lifecycle refuses missing reviewed loader and absent storage opt-in',()=>{
 assert.throws(()=>createPinnedBrowserLifecycle(),/loader/);
 assert.throws(()=>createPinnedBrowserLifecycle({loadReviewedRuntime:async()=>{throw new Error('must not invoke');}}),/opt-in/);
});
