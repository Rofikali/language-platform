import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile,writeFile,chmod,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {verifyCheckoutEvidence as verify} from '../infra/engineering/checkout-evidence.mjs';
import {reserveEvent} from '../infra/engineering/event-journal.mjs';
const head='49de8f726a040d008241e5eb9200a94878508719',base='4cb5c2d8d5e5b8e6aa1f9dd27aa3e0d213c80d62',candidate='1698f57e4cad36c099c13c44089486cb2e590ee8';
const workflow='87a4d42d0203f0c2ec5d9bdab7e8fce88b01585d';
const runId=47117472907,attempt=1;
const cn='static-checks',bn='verify-merged-source';
function fixture(){
 const observation={repository:'Rofikali/language-platform',key:runId+':1',prNumber:99,runId,attempt,head,base,candidate,runConclusion:'success',jobs:{[cn]:{id:144292212792,conclusion:'success'},[bn]:{id:144292213198,conclusion:'success'}}};
 const jobs=[cn,bn].map((name,i)=>{
  const expected=i?base:candidate;
  const command='test "$(git rev-parse HEAD)" = "$EXPECTED_SHA" && git rev-parse HEAD'+(i?' && test -z "$(git status --porcelain)"':'');
  const time=i?'2026-12-03T13:36:39':'2026-12-03T13:36:41',end=i?time:'2026-12-03T13:36:42';
  const log=[ [time+(i?'.1563794Z':'.8144614Z'),'##[group]Run '+command],[time+(i?'.1564492Z':'.8145304Z'),'\x1b[36;1m'+command+'\x1b[0m'],[end+'.4897270Z','shell: /usr/bin/bash -e {0}'],[end+'.4897640Z','env:'],[end+'.4897920Z','  EXPECTED_SHA: '+expected],[end+'.4898286Z','##[endgroup]'],[end+'.4996709Z',expected]].map(([t,s])=>t+' '+s).join('\n');
  return {metadata:{name,id:observation.jobs[name].id,run_id:runId,run_attempt:attempt,head_sha:head,status:'completed',conclusion:'success',steps:[{number:2,name:'Run actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683',status:'completed',conclusion:'success'},{name:i?'Assert exact PR base source':'Assert event source revision',number:3,status:'completed',conclusion:'success',started_at:time+'Z',completed_at:end+'Z'}]},log};
 });
 return {observation,proof:{candidateWorkflowBlob:workflow,baseWorkflowBlob:workflow,jobs}};
}
test('historical-shaped exact checkout evidence recommends review only',()=>{const {observation:o,proof:p}=fixture();assert.equal(verify(o,p).action,'review');});
test('later test failure after exact checkout recommends repair only',()=>{const {observation:o,proof:p}=fixture();o.runConclusion='failure';o.jobs[cn].conclusion='failure';p.jobs[0].metadata.conclusion='failure';assert.equal(verify(o,p).action,'repair');});
test('wrong workflow, run, attempt, job, head or step refuses',()=>{for(const change of [p=>p.baseWorkflowBlob=head,p=>p.jobs[0].metadata.run_id++,p=>p.jobs[0].metadata.run_attempt++,p=>p.jobs[0].metadata.id++,p=>p.jobs[0].metadata.head_sha=base,p=>p.jobs[0].metadata.steps[0].conclusion='failure']){const {observation:o,proof:p}=fixture();change(p);assert.equal(verify(o,p).action,'reconcile');}});
test('wrong checkout output, repeated group and out-of-window output refuse',()=>{for(const change of [l=>l.replaceAll(candidate,head),l=>l+'\n'+l,l=>l.replaceAll('2026-12-03','2026-12-04'),l=>l.replace('EXPECTED_SHA:','UNRELATED:')]){const {observation:o,proof:p}=fixture();p.jobs[0].log=change(p.jobs[0].log);assert.equal(verify(o,p).action,'reconcile');}});
test('inconsistent run conclusion and missing required job refuse',()=>{let {observation:o,proof:p}=fixture();o.runConclusion='failure';assert.equal(verify(o,p).action,'reconcile');({observation:o,proof:p}=fixture());p.jobs.pop();assert.equal(verify(o,p).action,'reconcile');});
test('private journal rejects duplicate concurrent reservations and retains record across calls',async()=>{const dir=await mkdtemp(join(tmpdir(),'lp-event-'));try{await chmod(dir,0o700);const {observation:o,proof:p}=fixture();const result=await Promise.all([reserveEvent(dir,o,p),reserveEvent(dir,o,p)]);assert.equal(result.filter(x=>x.action==='review').length,1);assert.equal(result.filter(x=>x.reason==='event-already-reserved').length,1);const saved=JSON.parse(await readFile(join(dir,'run-'+runId+'-attempt-1.json'),'utf8'));assert.equal(saved.candidate,candidate);assert.equal((await reserveEvent(dir,o,p)).reason,'event-already-reserved');}finally{await rm(dir,{recursive:true,force:true});}});
test('partial reservation blocks replay and invalid proof never creates record',async()=>{const dir=await mkdtemp(join(tmpdir(),'lp-event-'));try{await chmod(dir,0o700);const {observation:o,proof:p}=fixture();const file=join(dir,'run-'+runId+'-attempt-1.json');p.jobs[0].log='bad';assert.equal((await reserveEvent(dir,o,p)).action,'reconcile');await assert.rejects(()=>readFile(file),{code:'ENOENT'});await writeFile(file,'partial',{mode:0o600});assert.equal((await reserveEvent(dir,o,fixture().proof)).reason,'event-already-reserved');}finally{await rm(dir,{recursive:true,force:true});}});
test('journal rejects nonprivate directory and symlink path',async()=>{const dir=await mkdtemp(join(tmpdir(),'lp-event-'));try{const {observation:o,proof:p}=fixture();assert.equal(verify(o,p).action,'review','fixture must pass evidence validation before testing filesystem refusal');await chmod(dir,0o755);await assert.rejects(()=>reserveEvent(dir,o,p),/journal-not-private/);await chmod(dir,0o700);const link=join(dir,'alias');await symlink(dir,link);await assert.rejects(()=>reserveEvent(link,o,p),/journal-symlink-refused/);}finally{await rm(dir,{recursive:true,force:true});}});

test('malformed steps, missing pinned checkout, invalid or reversed log timestamps fail closed',()=>{for(const change of [p=>p.jobs[0].metadata.steps.push(null),p=>p.jobs[0].metadata.steps.shift(),p=>p.jobs[0].metadata.steps[0].conclusion='failure',p=>p.jobs[0].log=p.jobs[0].log.replace('2026-12-03T13:36:41.8145304Z','2026-99-03T13:36:41.8145304Z'),p=>p.jobs[0].log=p.jobs[0].log.replace('2026-12-03T13:36:41.8145304Z','2026-12-03T13:36:40.8145304Z')]){const {observation:o,proof:p}=fixture();change(p);assert.equal(verify(o,p).action,'reconcile');}});
