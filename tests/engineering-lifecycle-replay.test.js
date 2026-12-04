import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {collectLifecycleEvidence} from '../infra/engineering/lifecycle-collector.mjs';
import {runLifecycleCli} from '../infra/engineering/lifecycle-cli-result.mjs';
const load=()=>JSON.parse(readFileSync(new URL('./fixtures/engineering-pr101-lifecycle.json',import.meta.url),'utf8'));
const prefix='/repos/Rofikali/language-platform';
const transport=f=>({read:async path=>structuredClone(f.responses[path.slice(prefix.length)]),workflowBlob:async sha=>f.workflowBlobs[sha],jobLog:async id=>f.assertionLogs[id]});
const args=f=>[f.request.prNumber,f.request.failed.runId,f.request.failed.attempt,f.request.failed.candidate,f.request.repaired.runId,f.request.repaired.attempt,f.request.repaired.candidate,f.request.push.runId,f.request.push.attempt].map(String);
test('replay actual PR101 failure-repair-push checkout excerpts without implying live execution',async()=>{
 const f=load(),out=await collectLifecycleEvidence(transport(f),f.request);
 assert.equal(out.action,'review-historical-evidence');
 assert.equal(out.record.failed.jobs['static-checks'].conclusion,'failure');
 assert.equal(out.record.repaired.jobs['static-checks'].conclusion,'success');
 assert.equal(out.record.merge.tree,out.record.repaired.candidateTree);
 assert.equal(out.record.merge.pushJob,144300188265);
 assert.equal(out.record.currentMainMatches,false);
 assert.equal(Object.hasOwn(out.record.merge,'reviewThreads'),false);
});
test('real historical excerpts refuse corrupted proof or wrong workflow',async()=>{
 for(const mutate of [f=>f.assertionLogs[144300188265]='bad',f=>f.workflowBlobs[f.request.failed.candidate]='a'.repeat(40),f=>f.responses['/actions/runs/47119722945/attempts/1/jobs?per_page=100'].jobs.find(j=>j.name==='verify-merged-source').conclusion='success']){
  const f=load();mutate(f);assert.equal((await collectLifecycleEvidence(transport(f),f.request)).action,'reconcile');
 }
});
test('historical CLI validates argument and credential setup before collection',async()=>{
 const f=load(),a=args(f);let calls=0;const opts={makeTransport:()=>{calls++;return transport(f);}};
 for(const bad of [a.slice(1),[...a.slice(0,8),'0'],[...a.slice(0,3),'invalid',...a.slice(4)],a.map((x,i)=>i===4?a[1]:x)]){
  assert.equal((await runLifecycleCli(bad,'synthetic-token',opts)).exitCode,1);
 }
 assert.equal(calls,0);
 assert.deepEqual(await runLifecycleCli(a,'synthetic-token',{makeTransport:()=>{throw Error('private-token')}}),{exitCode:1,result:{action:'reconcile',reason:'credential-setup-refused'}});
 const good=await runLifecycleCli(a,'synthetic-token',opts);assert.equal(good.exitCode,0);assert.equal(good.result.action,'review-historical-evidence');
});
test('historical CLI returns sanitized stage refusal when acquisition fails',async()=>{
 const f=load();const result=await runLifecycleCli(args(f),'synthetic-token',{makeTransport:()=>({read:async()=>{throw Error('secret URL')}})});
 assert.deepEqual(result,{exitCode:2,result:{action:'reconcile',reason:'pr-unavailable'}});
});
