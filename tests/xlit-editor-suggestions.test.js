import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSuggestions} from '../research/xlit/editor-suggestions.mjs';
import {createHybrid} from '../research/xlit/hybrid.mjs';
function fixture(suggest){
 let context={word:'moi',revision:0,lexiconRevision:0,start:0,end:0,composing:false};const inserted=[];
 const controller=createEditorSuggestions({readContext:()=>context,suggest,insert:(text,c)=>inserted.push({text,c})});
 return {controller,inserted,change:patch=>{context={...context,...patch};}};
}
const prediction=(word,text='মই')=>({word,candidates:[{text,source:'neural'}],neuralUsed:true,budgetLimited:false});
test('dictionary request never calls neural predictor and requires explicit single-use acceptance',async()=>{
 const h=createHybrid({predict:async()=>{throw new Error('not called');}}),f=fixture(h.suggest),offer=await f.controller.request();
 assert.equal(offer.candidates[0].source,'dictionary');assert.equal(f.inserted.length,0);
 assert.equal(f.controller.accept({...offer},0),false);assert.equal(f.controller.accept(offer,0),true);assert.equal(f.controller.accept(offer,0),false);assert.equal(f.inserted[0].text,'মই');
});
test('changed editor revision, selection, lexicon, source or composition refuses stale acceptance',async()=>{
 for(const change of [{revision:1},{start:1,end:1},{lexiconRevision:1},{word:'ami'},{composing:true}]){
  const f=fixture(async word=>prediction(word));const offer=await f.controller.request();f.change(change);
  assert.equal(f.controller.accept(offer,0),false);assert.equal(f.inserted.length,0);
 }
});
test('late results cannot publish after invalidation; admission held until settlement',async()=>{
 let finish,seenSignal;const f=fixture((word,{signal})=>{seenSignal=signal;return new Promise(resolve=>{finish=()=>resolve(prediction(word));});});
 const p=f.controller.request();f.controller.invalidate();assert.equal(seenSignal.aborted,true);assert.equal(f.controller.busy(),true);
 await assert.rejects(f.controller.request(),/already active/);finish();assert.equal(await p,null);assert.equal(f.controller.busy(),false);
});
test('context change while awaiting prediction suppresses result even without invalidate event',async()=>{
 let finish;const f=fixture(word=>new Promise(resolve=>{finish=()=>resolve(prediction(word));}));const p=f.controller.request();f.change({revision:1});finish();assert.equal(await p,null);
});
test('composition, invalid Roman input and disposal refuse requests',async()=>{
 const f=fixture(async word=>prediction(word));f.change({composing:true});await assert.rejects(f.controller.request(),/composition/);
 f.change({composing:false,word:'a b'});await assert.rejects(f.controller.request(),/Roman/);f.controller.dispose();await assert.rejects(f.controller.request(),/disposed/);
});
test('malformed responses fail closed, request error does not create an offer',async()=>{
 for(const bad of [prediction('ami'),prediction('moi','x'),{...prediction('moi'),neuralUsed:false},{...prediction('moi'),candidates:Array(6).fill({text:'মই',source:'neural'})}]){
  const f=fixture(async()=>bad);await assert.rejects(f.controller.request());assert.equal(f.controller.busy(),false);assert.equal(f.controller.accept(bad,0),false);
 }
});
test('new request replaces previous offer; invalid selection does not consume valid offer',async()=>{
 const f=fixture(async word=>prediction(word));const a=await f.controller.request(),b=await f.controller.request();assert.equal(f.controller.accept(a,0),false);assert.equal(f.controller.accept(b,9),false);assert.equal(f.controller.accept(b,0),true);
});
