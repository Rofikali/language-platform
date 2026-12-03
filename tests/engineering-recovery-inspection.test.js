import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,chmod,rm,readFile,writeFile,symlink,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {acquireExecutionLease} from '../infra/engineering/execution-lease.mjs';
import {appendExecutionEvent} from '../infra/engineering/execution-history.mjs';
import {inspectRecovery} from '../infra/engineering/recovery-inspection.mjs';
const main='a'.repeat(40),observation={main,openIntegrationPRs:0},limits={maxAttempts:2,maxMillis:10000,maxOutputBytes:4096,additionalSpendPaise:0};
const registry={version:1,tasks:[{id:'ENG-04',priority:4,authorized:true,status:'accepted',dependsOn:[]},{id:'ENG-05',priority:5,authorized:true,status:'ready',dependsOn:['ENG-04']}]};
async function inDir(fn){const d=await mkdtemp(join(tmpdir(),'lp-recovery-'));try{await chmod(d,0o700);await fn(d);}finally{await rm(d,{recursive:true,force:true});}}
const reserve=d=>acquireExecutionLease(d,{registry,observation,maxSeconds:30});
const inspect=(d,extra={})=>inspectRecovery(d,{observation,limits,...extra});
test('missing record never grants execution; invalid path or observation refuses',async()=>inDir(async d=>{
 assert.equal((await inspect(d)).reason,'no-active-record-worker-state-unverified');
 assert.equal((await inspect(d,{observation:{main:'bad',openIntegrationPRs:0}})).reason,'invalid-observation');
 await chmod(d,0o755);assert.equal((await inspect(d)).reason,'recovery-directory-refused');
}));
test('read-only recovery distinguishes unstarted, running, stopped and checkpointed evidence',async()=>inDir(async d=>{
 const l=await reserve(d),p=join(d,'active-lease.json'),original=await readFile(p);
 const initial=await inspect(d,{now:l.record.expiresAt+1});assert.equal(initial.reason,'start-not-recorded-worker-state-unverified');assert.equal(initial.summary.wallClockExpired,true);
 await appendExecutionEvent(d,l.record,limits,{type:'start',main});
 assert.equal((await inspect(d)).reason,'worker-state-unknown');
 await appendExecutionEvent(d,l.record,limits,{type:'worker-stopped',outcome:'failure',elapsedMillis:100,outputBytes:1,workerStopped:true});
 assert.equal((await inspect(d)).reason,'operator-confirmation-required');
 await appendExecutionEvent(d,l.record,limits,{type:'checkpoint'});
 const files=await readdir(d),out=await inspect(d);assert.equal(out.summary.phase,'checkpointed');assert.equal(out.action,'reconcile');
 assert.deepEqual(await readdir(d),files);assert.deepEqual(await readFile(p),original);
 assert.equal((await reserve(d)).reason,'lease-already-present');
}));
test('source and PR changes reconcile; unknown worker cannot be released by inspection',async()=>inDir(async d=>{
 const l=await reserve(d);
 await appendExecutionEvent(d,l.record,limits,{type:'start',main});
 await appendExecutionEvent(d,l.record,limits,{type:'worker-unknown'});
 assert.equal((await inspect(d)).reason,'worker-state-unknown');
 assert.equal((await inspect(d,{observation:{main:'b'.repeat(40),openIntegrationPRs:0}})).reason,'git-reconciliation-required');
 assert.equal((await inspect(d,{observation:{main,openIntegrationPRs:1}})).reason,'git-reconciliation-required');
 assert.equal((await reserve(d)).reason,'lease-already-present');
}));
test('partial, changed policy, malformed record, and symlink evidence refuse without mutation',async()=>inDir(async d=>{
 const l=await reserve(d),p=join(d,'active-lease.json'),original=await readFile(p);
 await appendExecutionEvent(d,l.record,limits,{type:'start',main});
 assert.equal((await inspect(d,{limits:{...limits,maxAttempts:1}})).reason,'recovery-evidence-refused');
 const hist=join(d,'execution-'+l.record.leaseId+'-01.json');await writeFile(hist,'partial');
 assert.equal((await inspect(d)).reason,'recovery-evidence-refused');assert.equal(await readFile(hist,'utf8'),'partial');
 await writeFile(p,JSON.stringify({...l.record,unexpected:true}));assert.equal((await inspect(d)).reason,'recovery-evidence-refused');
 await rm(p);const target=join(d,'target');await writeFile(target,original,{mode:0o600});await symlink(target,p);
 assert.equal((await inspect(d)).reason,'recovery-evidence-refused');assert.deepEqual(await readFile(target),original);
}));
