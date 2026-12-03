import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,chmod,rm,writeFile,readFile,symlink} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createExecutionState as init,transitionExecution as step,replayExecution} from '../infra/engineering/execution-state.mjs';
import {appendExecutionEvent as append,loadExecutionHistory as load} from '../infra/engineering/execution-history.mjs';
import {acquireExecutionLease} from '../infra/engineering/execution-lease.mjs';
import {superviseProcess as supervise} from '../infra/engineering/subprocess-supervisor.mjs';
import {buildGoalHandoff} from '../infra/engineering/codex-goal-handoff.mjs';
const main='a'.repeat(40),candidate='b'.repeat(40);
const lease={repository:'Rofikali/language-platform',leaseId:'12345678-1234-4123-8123-123456789abc',taskId:'ENG-05',main,maxSeconds:30};
const limits={maxAttempts:2,maxMillis:10000,maxOutputBytes:4096,additionalSpendPaise:0};
const start={type:'start',main},stopped=(outcome='success',elapsedMillis=100,outputBytes=1)=>({type:'worker-stopped',outcome,elapsedMillis,outputBytes,workerStopped:true});
const registry={version:1,tasks:[{id:'ENG-04',priority:4,authorized:true,status:'accepted',dependsOn:[]},{id:'ENG-05',priority:5,authorized:true,status:'ready',dependsOn:['ENG-04']}]};
const observation={main,openIntegrationPRs:0},checkpoint={version:1,main,taskId:'ENG-05'};
async function inDir(fn){const dir=await mkdtemp(join(tmpdir(),'lp-execution-'));try{await chmod(dir,0o700);await fn(dir);}finally{await rm(dir,{recursive:true,force:true});}}
test('state requires distinct verification after worker success',()=>{const s=replayExecution(lease,limits,[start,stopped()]);assert.equal(s.phase,'verifying');assert.throws(()=>step(s,{type:'verify',main,candidate,checksPassed:false}));assert.equal(step(s,{type:'verify',main,candidate,checksPassed:true}).phase,'verified');});
test('stale source, invalid budget, and unconfirmed stopped worker refuse',()=>{assert.throws(()=>init(lease,{...limits,additionalSpendPaise:1}));assert.throws(()=>init(lease,{...limits,maxMillis:30001}));const s=init(lease,limits);assert.throws(()=>step(s,{...start,main:candidate}));assert.throws(()=>step(step(s,start),{...stopped(),workerStopped:false}));});
test('retry requires reviewed failure and respects attempts and resource budget',()=>{const retry={type:'retry',main,repairReviewed:true};let s=replayExecution(lease,limits,[start,stopped('failure')]);assert.throws(()=>step(s,{...retry,repairReviewed:false}));s=step(step(step(s,retry),start),stopped('failure'));assert.equal(s.attempts,2);assert.throws(()=>step(s,retry));s=replayExecution(lease,limits,[start,stopped('success',10000)]);assert.equal(s.reason,'resource-limit');assert.throws(()=>step(s,retry));});
test('unknown worker requires reconciliation without retry or checkpoint release',()=>{const s=replayExecution(lease,limits,[start,{type:'worker-unknown'}]);assert.equal(s.phase,'reconcile');assert.throws(()=>step(s,start));assert.throws(()=>step(s,{type:'checkpoint'}));});
test('persistent records replay after reopen and reject a changed policy',async()=>inDir(async d=>{await append(d,lease,limits,start);await append(d,lease,limits,stopped());const out=await load(d,lease,limits);assert.equal(out.state.phase,'verifying');assert.equal(out.state.attempts,1);await assert.rejects(()=>load(d,lease,{...limits,maxAttempts:1}),/identity-mismatch/);}));
test('partial and gap records refuse replay without overwriting evidence',async()=>inDir(async d=>{const p=join(d,'execution-'+lease.leaseId+'-01.json');await writeFile(p,'partial',{mode:0o600});await assert.rejects(()=>append(d,lease,limits,start));assert.equal(await readFile(p,'utf8'),'partial');await rm(p);await writeFile(join(d,'execution-'+lease.leaseId+'-02.json'),'{}',{mode:0o600});await assert.rejects(()=>load(d,lease,limits),/history-gap/);}));
const command=(d,code,extra={})=>({executable:process.execPath,args:['-e',code],cwd:d,maxMillis:3000,maxOutputBytes:1024,...extra});
test('supervisor captures only counters and strips inherited credentials',async()=>inDir(async d=>{const out=await supervise(command(d,'if(process.env.GITHUB_TOKEN||process.env.OPENAI_API_KEY||process.env.HOME)process.exit(2);console.log("ok")'));assert.equal(out.outcome,'success');assert.equal(out.workerStopped,true);assert.ok(out.outputBytes>0);assert.equal(Object.hasOwn(out,'stdout'),false);}));
test('supervisor bounds timeout and output with confirmed worker stop',async()=>inDir(async d=>{const a=await supervise(command(d,'setInterval(()=>{},1000)',{maxMillis:150}));assert.equal(a.outcome,'timeout');assert.equal(a.workerStopped,true);const b=await supervise(command(d,'process.stdout.write("x".repeat(8192));setInterval(()=>{},1000)',{maxOutputBytes:128}));assert.equal(b.outcome,'output-limit');assert.equal(b.workerStopped,true);}));
test('supervisor cancellation and invalid path fail closed',async()=>inDir(async d=>{const c=new AbortController();const p=supervise(command(d,'setInterval(()=>{},1000)',{signal:c.signal}));c.abort();const out=await p;assert.equal(out.outcome,'cancelled');assert.equal(out.workerStopped,true);await assert.rejects(()=>supervise({...command(d,''),executable:'node'}));}));
test('integrated synthetic lifecycle reserves, journals, supervises and releases only after worker stop',async()=>inDir(async d=>{const l=await acquireExecutionLease(d,{registry,observation,checkpoint,maxSeconds:30});assert.equal(l.action,'reserved');await append(d,l.record,limits,start);const out=await supervise(command(d,'console.log("synthetic")'));assert.equal(out.workerStopped,true);assert.equal(out.outcome,'success');await append(d,l.record,limits,{type:'worker-stopped',...out});await append(d,l.record,limits,{type:'verify',main,candidate,checksPassed:true});await append(d,l.record,limits,{type:'checkpoint'});assert.equal((await load(d,l.record,limits)).state.phase,'checkpointed');assert.equal((await l.finish()).action,'released');}));
test('native goal handoff uses eligible task and no execution authority',()=>{const g=buildGoalHandoff(registry,observation,checkpoint);assert.equal(g.action,'owner-starts-codex-goal');assert.ok(g.goal.startsWith('/goal Complete the authorized ENG-05'));assert.equal(buildGoalHandoff(registry,{...observation,openIntegrationPRs:1}).action,'reconcile');});

// Bound directory traversal as well as selected lease records; no cleanup of operator evidence.
test('history refuses symlink, malformed UTF-8, unknown record fields and extra policy keys',async()=>inDir(async d=>{
 const p=join(d,'execution-'+lease.leaseId+'-01.json');
 await append(d,lease,limits,start);const original=await readFile(p);
 const parsed=JSON.parse(original);
 for(const body of [JSON.stringify({...parsed,unexpected:true}),JSON.stringify({...parsed,limits:{...limits,unexpected:true}}),Buffer.concat([original.subarray(0,-2),Buffer.from([0xff]),Buffer.from('}')])]){await writeFile(p,body);await assert.rejects(()=>load(d,lease,limits));}
 await rm(p);const target=join(d,'target');await writeFile(target,original,{mode:0o600});await symlink(target,p);await assert.rejects(()=>load(d,lease,limits));assert.deepEqual(await readFile(target),original);
}));
test('history directory cap refuses unrelated entries without deleting evidence',async()=>inDir(async d=>{
 for(let i=0;i<4097;i+=64)await Promise.all(Array.from({length:Math.min(64,4097-i)},(_,j)=>writeFile(join(d,'unrelated-'+(i+j)),'',{mode:0o600})));
 await assert.rejects(()=>load(d,lease,limits),/history-directory-limit/);
 assert.equal(await readFile(join(d,'unrelated-4096'),'utf8'),'');
}));
