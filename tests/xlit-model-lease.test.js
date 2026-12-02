import test from 'node:test';
import assert from 'node:assert/strict';
import {createLeaseFactory,createLeasedModelLifecycle} from '../research/xlit/model-lease.mjs';
import {createModelLifecycle} from '../research/xlit/model-lifecycle.mjs';
function fakeLocks(){
 const held=new Set();return {held,async request(name,options,callback){
  assert.deepEqual(options,{mode:'exclusive',ifAvailable:true});if(held.has(name))return callback(null);
  held.add(name);try{return await callback({name});}finally{held.delete(name);}
 }};
}
function host(acquire,{failClose=false,failOpen=false}={}){
 let stored=true,opens=0,closes=0;const lifecycle=createModelLifecycle({store:{async install(){stored=true;},async restore(){return stored?{}:null;},async remove(){stored=false;}},async openSession(){opens++;if(failOpen)throw new Error('open failure');return {async predict(){return {candidates:[{text:'মই',logProbability:-1}],budgetLimited:false};},async close(){closes++;if(failClose)throw new Error('release failure');}};}});
 return {model:createLeasedModelLifecycle({lifecycle,acquire}),stats:()=>({stored,opens,closes})};
}
test('lease acquisition is exclusive, nonqueued, pre-abort aware and idempotently released',async()=>{
 const locks=fakeLocks(),acquire=createLeaseFactory({locks,name:'fixture'});const release=await acquire();
 await assert.rejects(acquire(),/another context/);assert.equal(locks.held.size,1);await release();await release();assert.equal(locks.held.size,0);
 const c=new AbortController();c.abort();await assert.rejects(acquire({signal:c.signal}),e=>e.name==='AbortError');assert.equal(locks.held.size,0);
});
test('cooperating lifecycle holds origin lease across predictions and refuses competing install/open/remove',async()=>{
 const locks=fakeLocks(),acquire=createLeaseFactory({locks,name:'fixture'}),a=host(acquire),b=host(acquire);
 await a.model.open();await a.model.predict('moi');assert.equal(locks.held.size,1);
 for(const op of [()=>b.model.open(),()=>b.model.install([]),()=>b.model.remove()])await assert.rejects(op(),/another context/);
 assert.equal(b.stats().opens,0);await a.model.close();assert.equal(locks.held.size,0);
 await b.model.open();await b.model.remove();assert.equal(b.stats().stored,false);assert.equal(locks.held.size,0);
});
test('failed initialization or release retains lease for context retirement, blocks other coordinator',async()=>{
 for(const options of [{failClose:true},{failOpen:true}]){
  const locks=fakeLocks(),acquire=createLeaseFactory({locks,name:'fixture'}),a=host(acquire,options),b=host(acquire);
  if(options.failOpen)await assert.rejects(a.model.open(),/open failure/);else{await a.model.open();await assert.rejects(a.model.remove(),/release failure/);}
  assert.equal(a.model.state(),'disabled');assert.equal(locks.held.size,1);await assert.rejects(b.model.open(),/another context/);
 }
});
test('failed restore and successful storage-only operations release lease',async()=>{
 const locks=fakeLocks(),acquire=createLeaseFactory({locks,name:'fixture'}),a=host(acquire);await a.model.remove();assert.equal(locks.held.size,0);
 await assert.rejects(a.model.open(),/No verified/);assert.equal(locks.held.size,0);await a.model.install([]);assert.equal(locks.held.size,0);
});
test('lease acquisition cancellation after grant does not leak lock',async()=>{
 const locks=fakeLocks(),base=createLeaseFactory({locks,name:'fixture'}),controller=new AbortController();
 const a=host(async options=>{const release=await base(options);controller.abort();return release;});
 await assert.rejects(a.model.open({signal:controller.signal}),e=>e.name==='AbortError');assert.equal(locks.held.size,0);assert.equal(a.stats().opens,0);
});
test('lease release error disables wrapper and surfaces error without retry',async()=>{
 const a=host(async()=>async()=>{throw new Error('lease release failure');});
 await a.model.open();await assert.rejects(a.model.close(),/lease release failure/);assert.equal(a.model.state(),'disabled');await assert.rejects(a.model.open(),/disabled/);
});
