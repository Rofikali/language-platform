import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateRegistry,planContinuation} from '../infra/engineering/task-state.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
test('historical ENG-04 owner evidence records matched identity and actual outcomes',()=>{
 const e=read('docs/engineering/eng04-live-evidence-2026-12-04.json');
 assert.equal(e.source,'OWNER_REPORTED_CODESPACES_TRANSCRIPT');
 assert.equal(e.environment.checkout,e.observation.head);
 assert.equal(e.environment.node,'v24.22.2');
 assert.equal(e.observation.key,e.observation.runId+':'+e.observation.attempt);
 assert.equal(e.observation.runId,47294850926);
 assert.equal(e.observation.prNumber,108);
 assert.equal(e.observation.candidateJob,144911804796);
 assert.equal(e.observation.baseJob,144911805141);
 assert.deepEqual(e.observation.conclusions,{'static-checks':'success','verify-merged-source':'success'});
 assert.deepEqual(e.results.map(x=>[x.action,x.reason,x.exitCode]),[['review','exact-checkout-evidence-advisory-only',0],['review','event-reserved-advisory-only',0],['reconcile','event-already-reserved',2]]);
 assert.equal(e.priorNegative.exitCode,2);
});
test('ENG-04 evidence admission opens ENG-05 preparation and retains dependency gate',()=>{
 const r=read('infra/engineering/tasks.json'),t=validateRegistry(r);
 assert.equal(t.get('ENG-04').status,'accepted');
 const snapshot=structuredClone(r);
 for(const task of snapshot.tasks)if(task.priority>3)task.status='ready';
 const e=read('docs/engineering/eng04-live-evidence-2026-12-04.json');
 assert.equal(planContinuation(snapshot,{main:e.independentReconciliation.mergedMain,openIntegrationPRs:0}).checkpoint.taskId,'ENG-05');
});
