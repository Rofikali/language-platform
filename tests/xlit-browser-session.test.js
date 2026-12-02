import test from 'node:test';
import assert from 'node:assert/strict';
import {fixtureBundle,fixtureRuntime,runBrowserSessionFixture} from '../research/xlit/browser-session-fixture.mjs';
import {verifyFileSet} from '../research/xlit/browser-bundle.mjs';
import {openRankedSession,openSessionPair} from '../research/xlit/session-pair.mjs';
import {createPinnedBrowserSessionFactory} from '../research/xlit/browser-session.mjs';
async function bundle(){const f=await fixtureBundle();return verifyFileSet(f.files,f.plan);}
test('verified synthetic files flow through ranked session endpoint and exact cleanup',async()=>{
 assert.deepEqual(await runBrowserSessionFixture(),{creates:2,words:2,releases:2,live:0,corruptRefused:true});
});
test('pinned browser factory refuses synthetic bytes before runtime factory invocation',async()=>{
 const {files}=await fixtureBundle();let calls=0;
 const open=createPinnedBrowserSessionFactory({files,loadReviewedRuntime:async()=>{calls++;}});
 await assert.rejects(open(),/size mismatch/);assert.equal(calls,0);
 await assert.rejects(open(),/already used/);
});
test('shared session pair releases partial creation or bad signature',async()=>{
 const b=await bundle();
 for(const options of [{failCreate:true},{badSignature:true}]){const f=fixtureRuntime(options);await assert.rejects(openSessionPair(f.ort,b));assert.equal(f.stats().releases,options.failCreate?1:2);}
});
test('ranked session refuses concurrent operations, closes once, and rejects post-close prediction',async()=>{
 const f=fixtureRuntime(),s=await openRankedSession(f.ort,await bundle(),{width:1,maxSteps:3});
 const first=s.predict('moi');await assert.rejects(s.predict('moi'),/not ready/);await assert.rejects(s.close(),/active/);
 assert.equal((await first).candidates[0].text,'মই');await s.close();await s.close();
 await assert.rejects(s.predict('moi'),/not ready/);assert.deepEqual(f.stats(),{creates:2,words:1,releases:2,live:0});
});
test('failed prediction poisons session; close still releases both; no retry after failed release',async()=>{
 const f=fixtureRuntime({failPredict:true,failRelease:true}),s=await openRankedSession(f.ort,await bundle());
 await assert.rejects(s.predict('moi'),/inference failure/);await assert.rejects(s.predict('moi'),/failed/);
 await assert.rejects(s.close(),/release failure/);await assert.rejects(s.close(),/release failure/);assert.equal(f.stats().releases,2);assert.equal(f.stats().live,0);
});
