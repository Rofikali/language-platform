import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../docs/releases/free/',import.meta.url);
test('historical owner report retains five completions without inventing results or tested identity',async()=>{
 const r=JSON.parse(await readFile(new URL('owner-acceptance-2026-12-03.json',root),'utf8'));
 const observed=JSON.parse(await readFile(new URL('observed-candidate-0086.json',root),'utf8'));
 assert.equal(r.evidenceType,'OWNER_REPORTED_ACTIVITY_COMPLETION');
 assert.equal(r.observations.length,5);
 assert.ok(r.observations.every(x=>x.ownerReport==='Completed by owner'&&x.result==='NOT_SUPPLIED'));
 assert.equal(r.ownerTestedCommit,null);assert.equal(r.ownerTestedTreeSha256,null);
 assert.equal(r.observedPublicTreeSha256,observed.treeSha256);
 assert.equal(r.deploymentAuthorization,'NOT_AUTHORIZED');
 assert.match(r.ownerInstruction,/without assuming unverified results/);
});
