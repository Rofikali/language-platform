import test from 'node:test';
import assert from 'node:assert/strict';
import {createPinnedModelStore,createSyntheticModelStore,MODEL_STORE_NAME,FIXTURE_STORE_NAME} from '../research/xlit/model-store.mjs';
import {fixtureBundle} from '../research/xlit/browser-session-fixture.mjs';
test('private pinned model storage requires explicit opt-in and browser capabilities',()=>{
 assert.throws(()=>createPinnedModelStore(),/opt-in/);
 assert.throws(()=>createPinnedModelStore({approved:true,idb:null,locks:null}),/required/);
 assert.notEqual(MODEL_STORE_NAME,FIXTURE_STORE_NAME);
});
test('store construction does not open database or acquire lock; invalid or pre-aborted install refuses',async()=>{
 let opened=0,locked=0;const {plan,files}=await fixtureBundle();
 const s=createSyntheticModelStore({plan,idb:{open(){opened++;}},locks:{request(){locked++;}}});
 await assert.rejects(s.install([]),/five/);
 const c=new AbortController();c.abort();await assert.rejects(s.install(files,{signal:c.signal}),e=>e.name==='AbortError');
 assert.equal(opened,0);assert.equal(locked,0);
});
