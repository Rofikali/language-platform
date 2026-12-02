import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateDictionaryDraft,scoreRecordedSmoke} from '../research/xlit/draft-baseline.mjs';
test('actual dictionary code on draft set keeps diagnostics separate and measures abstention',()=>{
 const r=evaluateDictionaryDraft();assert.equal(r.referenceStatus,'agent-draft-unreviewed');assert.equal(r.heldOut,false);assert.equal(r.diagnosticRows,3);assert.equal(r.evaluationRows,61);
 assert.deepEqual(r.exact,{rows:61,missing:53,top1:8/61,top3:8/61,top5:8/61,errors:230,referenceUnits:258,cer:230/258,emitted:8,coverage:8/61,top1AmongEmitted:1});
 assert.deepEqual(r.ranked,{rows:61,missing:40,top1:8/61,top3:8/61,top5:8/61,errors:220,referenceUnits:258,cer:220/258,emitted:21,coverage:21/61,top1AmongEmitted:8/21});
});
test('historical actual smoke is scored once per input, not multiplied by repeat runs',()=>{
 const r=scoreRecordedSmoke();assert.equal(r.observationStatus,'owner-reported-actual-not-rerun');assert.equal(r.referenceStatus,'agent-draft-unreviewed');
 assert.equal(r.neural.rows,3);assert.equal(r.neural.top1,1/3);assert.equal(r.neural.errors,3);assert.equal(r.neural.referenceUnits,16);assert.equal(r.neural.cer,3/16);
 assert.equal(r.dictionary.top1,1);assert.equal(r.dictionary.cer,0);assert.deepEqual(r.rows.map(x=>x.neural),['মই','আসমীয়া','নামাস্কাৰ']);
});
