import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../docs/releases/free/',import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),'utf8'));
test('owner satisfactory aggregate outcome preserves pending notice and unprovided facts',async()=>{
 const r=await read('owner-outcomes-2026-12-03.json'), prior=await read(r.priorEvidence);
 assert.equal(r.completedTestOutcome,'SATISFACTORY');
 assert.equal(r.noticeDecision,'PENDING');
 for(const key of ['additionalObservations','ownerTestedCommit','ownerTestedTreeSha256','individualTestCoverage','deviceDetails','providerSettings'])assert.equal(r[key],null);
 assert.equal(r.observedPublicTreeSha256,prior.observedPublicTreeSha256);
 assert.ok(prior.observations.every(x=>x.result==='NOT_SUPPLIED'));
 assert.equal(r.deploymentAuthorization,'NOT_AUTHORIZED');
 assert.match(r.statement,/without assuming missing facts/);
});
