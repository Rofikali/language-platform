import test from 'node:test';
import assert from 'node:assert/strict';
import {createHybrid} from '../research/xlit/hybrid.mjs';
const result=(texts,budgetLimited=false)=>({candidates:texts.map((text,i)=>({text,logProbability:-i-1})),budgetLimited});
test('dictionary fast path and custom precedence do not invoke neural predictor',async()=>{
 let calls=0;const h=createHybrid({customSource:'moi=আমি',predict:async()=>{calls++;return result(['মই']);}});
 assert.deepEqual(await h.suggest('MOI'),{word:'moi',candidates:[{text:'আমি',source:'custom'}],neuralUsed:false,budgetLimited:false});
 assert.deepEqual((await h.suggest('axomiya')).candidates,[{text:'অসমীয়া',source:'dictionary'}]);assert.equal(calls,0);
});
test('unknown word uses ranked neural results; known expansion preserves dictionary priority and caps',async()=>{
 const h=createHybrid({predict:async()=>result(['অসমীয়া','আসমীয়া','আমি','তুমি','মই'],true)});
 const unknown=await h.suggest('unknown');assert.equal(unknown.candidates.length,5);assert.equal(unknown.budgetLimited,true);assert.ok(unknown.candidates.every(x=>x.source==='neural'));
 const known=await h.suggest('axomiya',{includeNeuralForKnown:true});assert.equal(known.candidates.length,5);assert.equal(known.candidates[0].source,'dictionary');assert.equal(known.candidates.filter(x=>x.text==='অসমীয়া').length,1);
 const capped=await h.suggest('pani',{includeNeuralForKnown:true});assert.equal(capped.candidates.length,5);assert.equal(capped.candidates[0].text,'পানী');
});
test('unavailable predictor returns empty candidates without inventing an output',async()=>{
 const h=createHybrid();assert.deepEqual(await h.suggest('unknown'),{word:'unknown',candidates:[],neuralUsed:false,budgetLimited:false});
});
test('invalid input and malformed neural outputs fail closed, including discarded candidates',async()=>{
 for(const word of ['','a b','অসমীয়া','a'.repeat(33)])await assert.rejects(createHybrid().suggest(word));
 for(const bad of [{candidates:[],budgetLimited:false},result(['x']),result(['মই','মই']),{candidates:[{text:'মই',logProbability:NaN}],budgetLimited:false},{candidates:[{text:'মই',logProbability:-2},{text:'আমি',logProbability:-1}],budgetLimited:false},result(['মই','আমি','তুমি','ঘৰ','পানী','x'])])await assert.rejects(createHybrid({predict:async()=>bad}).suggest('unknown'));
});
test('single-flight neural admission holds until cancelled prediction settles; dictionary path remains available',async()=>{
 let finish;const pending=new Promise(resolve=>{finish=resolve;});const h=createHybrid({predict:()=>pending});
 const controller=new AbortController();const first=h.suggest('unknown',{signal:controller.signal});controller.abort();
 await assert.rejects(h.suggest('another'),/already active/);assert.equal((await h.suggest('moi')).candidates[0].text,'মই');
 finish(result(['মই']));await assert.rejects(first);assert.equal((await h.suggest('another')).neuralUsed,true);
});
test('failed predictor releases admission and pre-abort prevents invocation',async()=>{
 let calls=0;const h=createHybrid({predict:async()=>{calls++;if(calls===1)throw new Error('failure');return result(['মই']);}});
 const c=new AbortController();c.abort();await assert.rejects(h.suggest('unknown',{signal:c.signal}));assert.equal(calls,0);
 await assert.rejects(h.suggest('unknown'),/failure/);assert.equal((await h.suggest('unknown')).neuralUsed,true);
});
