import test from 'node:test';
import assert from 'node:assert/strict';
import {collectGithubObservation as collect} from '../infra/engineering/github-intake.mjs';
import {createGithubReader} from '../infra/engineering/github-read.mjs';
const repo={id:1479106607,full_name:'Rofikali/language-platform'};
const head='a'.repeat(40),base='b'.repeat(40),candidate='c'.repeat(40);
const req={prNumber:97,runId:123,attempt:2};
function fixture(){
 const p={number:97,state:'open',draft:false,head:{sha:head,ref:'engineering/test',repo},base:{sha:base,ref:'main',repo},merge_commit_sha:candidate};
 const r={id:123,run_attempt:2,event:'pull_request',workflow_id:436797715,path:'.github/workflows/ci.yml',repository:repo,head_repository:repo,head_sha:head,head_branch:'engineering/test',status:'completed',conclusion:'success',pull_requests:[]};
 const jobs=['static-checks','verify-merged-source'].map((name,i)=>({name,id:10+i,run_id:123,run_attempt:2,head_sha:head,status:'completed',conclusion:'success'}));
 const commit={sha:candidate,parents:[{sha:base},{sha:head}]};
 const main={object:{sha:base}};
 const data={p,r,jobs,commit,main};
 const read=async path=>structuredClone(path.includes('/pulls/')?data.p:path.includes('/ref/')?data.main:path.includes('/commits/')?data.commit:path.includes('/jobs?')?{total_count:data.jobs.length,jobs:data.jobs}:data.r);
 return {data,read};
}
test('matched metadata remains reconciliation until independent checkout evidence',async()=>{const {read}=fixture();const out=await collect(read,req);assert.equal(out.reason,'checkout-evidence-required');assert.equal(out.action,'reconcile');assert.equal(out.observation.candidate,candidate);assert.equal(out.observation.key,'123:2');});
test('reject wrong repository, closed or draft PR and stale main',async()=>{for(const change of [d=>d.p.head.repo={...repo,id:1},d=>d.p.state='closed',d=>d.p.draft=true,d=>d.main.object.sha=head]){const {read,data}=fixture();change(data);assert.equal((await collect(read,req)).action,'reconcile');assert.equal((await collect(read,req)).observation,undefined);}});
test('reject stale attempt, wrong workflow, wrong head, wrong PR association',async()=>{for(const change of [d=>d.r.run_attempt=1,d=>d.r.workflow_id=1,d=>d.r.head_sha=base,d=>d.r.pull_requests=[{number:98}]]){const {read,data}=fixture();change(data);assert.equal((await collect(read,req)).reason,'run-identity-or-attempt');}});
test('pending run waits and wrong candidate parents refuse',async()=>{let {read,data}=fixture();data.r.status='in_progress';assert.equal((await collect(read,req)).action,'wait');({read,data}=fixture());data.commit.parents.reverse();assert.equal((await collect(read,req)).reason,'candidate-parent-mismatch');});
test('reject missing or duplicate jobs and mismatched job attempt',async()=>{for(const change of [d=>d.jobs.pop(),d=>d.jobs[1].name=d.jobs[0].name,d=>d.jobs[1].id=d.jobs[0].id,d=>d.jobs[1].run_attempt=1]){const {read,data}=fixture();change(data);assert.equal((await collect(read,req)).observation,undefined);}});
test('duplicate key refuses before transport and changed live state refuses',async()=>{assert.equal((await collect(()=>{throw Error('unexpected')},{...req,seen:['123:2']})).reason,'duplicate-observation');const {read,data}=fixture();let n=0;assert.equal((await collect(async p=>{if(p.includes('/pulls/')&&++n===2)data.p.head.sha=base;return read(p);},req)).reason,'observation-changed');});
test('transport uses fixed HTTPS GET with no redirects and refuses arbitrary endpoint',async()=>{let calls=0;const read=createGithubReader('synthetic-token',{fetchImpl:async(url,opts)=>{calls++;assert.equal(url,'https://api.github.com/repos/Rofikali/language-platform/pulls/97');assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');assert.equal(opts.headers.Authorization,'Bearer synthetic-token');return new Response('{"ok":true}');}});assert.deepEqual(await read('/repos/Rofikali/language-platform/pulls/97'),{ok:true});await assert.rejects(()=>read('/user'));await assert.rejects(()=>read('https://example.com/'));assert.equal(calls,1);});
test('transport rejects missing credentials, failed response and oversized body',async()=>{assert.throws(()=>createGithubReader(''));const denied=createGithubReader('synthetic-token',{fetchImpl:async()=>new Response('denied',{status:401})});await assert.rejects(()=>denied('/repos/Rofikali/language-platform/pulls/97'),/github-read-refused/);const large=createGithubReader('synthetic-token',{fetchImpl:async()=>new Response('x'.repeat(2*1024*1024+1))});await assert.rejects(()=>large('/repos/Rofikali/language-platform/pulls/97'),/response-too-large/);});

test('required job ordering and unrelated PR metadata do not change normalized observations',async()=>{
 const {read,data}=fixture();
 data.r.pull_requests=[{number:97,url:'first'}];
 const first=await collect(read,req);
 data.jobs.reverse();data.r.pull_requests=[{number:97,url:'second'}];
 const second=await collect(read,req);
 assert.deepEqual(first.observation,second.observation);
 assert.equal(JSON.stringify(first.observation),JSON.stringify(second.observation));
 assert.deepEqual(Object.keys(second.observation.jobs),['static-checks','verify-merged-source']);
});
test('null and malformed nested metadata refuse with bounded identity reasons',async()=>{
 for(const [change,reason] of [[d=>d.r.pull_requests=[null],'run-identity-or-attempt'],[d=>d.r.pull_requests=[{number:'97'}],'run-identity-or-attempt'],[d=>d.commit.parents[0]=null,'candidate-parent-mismatch'],[d=>d.jobs[0]=null,'job-identity-or-state']]){
  const {read,data}=fixture();change(data);assert.deepEqual(await collect(read,req),{action:'reconcile',reason});
 }
});

