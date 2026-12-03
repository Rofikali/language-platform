import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {verifyCheckoutEvidence} from '../infra/engineering/checkout-evidence.mjs';
test('historical PR 102 authenticated connector assertion excerpts replay exactly',async()=>{
 const f=JSON.parse(await readFile(new URL('./fixtures/engineering/pr-102-checkout.json',import.meta.url),'utf8'));
 const out=verifyCheckoutEvidence(f.observation,f.proof);
 assert.equal(out.action,'review');assert.equal(out.record.runId,47120102354);
 assert.equal(out.record.candidate,'063b4294b60ff5b359356312f8a3c3f55ce32d97');
 // Historical evidence is not a live authorization or a transport integration test.
 f.observation.attempt=2;assert.equal(verifyCheckoutEvidence(f.observation,f.proof).action,'reconcile');
});
