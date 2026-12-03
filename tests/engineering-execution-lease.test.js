import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,chmod,rm,readFile,writeFile,symlink,rename} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {acquireExecutionLease as acquire} from '../infra/engineering/execution-lease.mjs';
const main='a'.repeat(40);
const task=(id,status,dependsOn=[])=>({id,priority:Number(id.slice(4)),authorized:true,status,dependsOn});
const request=()=>({registry:{version:1,tasks:[task('ENG-04','accepted'),task('ENG-05','ready',['ENG-04'])]},observation:{main,openIntegrationPRs:0},checkpoint:{version:1,main,taskId:'ENG-05'},maxSeconds:30});
async function inDirectory(fn){const d=await mkdtemp(join(tmpdir(),'lp-lease-'));try{await chmod(d,0o700);await fn(d);}finally{await rm(d,{recursive:true,force:true});}}
test('registry blocks leases until ENG-04 accepted and task eligible',async()=>inDirectory(async d=>{
 const a=request();a.registry.tasks[0].status='ready';assert.equal((await acquire(d,a)).reason,'event-intake-not-accepted');
 const b=request();b.registry.tasks[1].status='blocked';assert.equal((await acquire(d,b)).reason,'task-not-eligible');
 const c=request();c.observation.openIntegrationPRs=1;assert.equal((await acquire(d,c)).reason,'task-not-eligible');
 const e=request();e.checkpoint.main='b'.repeat(40);assert.equal((await acquire(d,e)).reason,'task-not-eligible');
 await assert.rejects(()=>readFile(join(d,'active-lease.json')),{code:'ENOENT'});
}));
test('one concurrent lease wins and the durable receipt preserves scope',async()=>inDirectory(async d=>{
 const a=await Promise.all([acquire(d,request()),acquire(d,request())]);const winner=a.find(x=>x.action==='reserved');
 assert.ok(winner);assert.equal(a.filter(x=>x.reason==='lease-already-present').length,1);assert.equal(await winner.status(),'active');
 const saved=JSON.parse(await readFile(join(d,'active-lease.json'),'utf8'));assert.deepEqual(saved,winner.record);assert.equal(saved.taskId,'ENG-05');
 const released=await winner.finish();assert.equal(released.action,'released');assert.deepEqual(JSON.parse(await readFile(join(d,'finished-'+released.receipt+'.json'),'utf8')),saved);
 await assert.rejects(()=>winner.finish(),/already-closing/);
 const next=await acquire(d,request());assert.equal(next.action,'reserved');await next.finish();
}));
test('expired lease never silently relinquishes ownership',async()=>inDirectory(async d=>{
 const a=request();a.maxSeconds=1;const lease=await acquire(d,a);await new Promise(r=>setTimeout(r,1100));
 assert.equal(await lease.status(),'expired');assert.equal((await acquire(d,request())).reason,'lease-already-present');await lease.finish();
}));
test('fresh process exit leaves lease for explicit reconciliation',async()=>inDirectory(async d=>{
 const script='import {acquireExecutionLease as acquire} from '+JSON.stringify(new URL('../infra/engineering/execution-lease.mjs',import.meta.url).href)+';const result=await acquire(process.argv[1],JSON.parse(process.argv[2]));if(result.action!=="reserved")process.exit(2);';
 const child=spawnSync(process.execPath,['--input-type=module','-e',script,d,JSON.stringify(request())],{timeout:5000,encoding:'utf8'});
 assert.equal(child.status,0,child.stderr);assert.equal((await acquire(d,request())).reason,'lease-already-present');
}));
test('partial reservation or symlink lock refuses replay',async()=>inDirectory(async d=>{
 const p=join(d,'active-lease.json');await writeFile(p,'partial',{mode:0o600});assert.equal((await acquire(d,request())).reason,'lease-already-present');
 await rename(p,join(d,'partial'));await symlink(join(d,'partial'),p);assert.equal((await acquire(d,request())).reason,'lease-already-present');
}));
test('nonprivate or symlink directory and unbounded duration refused',async()=>inDirectory(async d=>{
 await chmod(d,0o755);await assert.rejects(()=>acquire(d,request()),/not-private/);await chmod(d,0o700);
 const alias=join(d,'alias');await symlink(d,alias);await assert.rejects(()=>acquire(alias,request()),/symlink-refused/);
 for(const n of [0,901,NaN,1.5]){const a=request();a.maxSeconds=n;await assert.rejects(()=>acquire(d,a),/duration-refused/);}
}));
test('replaced lease cannot be finalized by stale holder',async()=>inDirectory(async d=>{
 const lease=await acquire(d,request()),p=join(d,'active-lease.json');await rename(p,join(d,'displaced'));
 await writeFile(p,'replacement',{mode:0o600});await assert.rejects(()=>lease.finish(),/identity-changed/);assert.equal(await readFile(p,'utf8'),'replacement');
}));
