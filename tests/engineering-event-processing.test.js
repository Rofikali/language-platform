import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {runEventCli} from '../infra/engineering/event-cli-result.mjs';
import {mkdtemp,chmod,rm,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createGithubEvidenceTransport as transport} from '../infra/engineering/github-proof-read.mjs';
import {processGithubEvent as processEvent} from '../infra/engineering/process-github-event.mjs';
const repo={id:1479106607,full_name:'Rofikali/language-platform'},head='a'.repeat(40),base='b'.repeat(40),candidate='c'.repeat(40),pin='87a4d42d0203f0c2ec5d9bdab7e8fce88b01585d';
const req={prNumber:99,runId:123,attempt:1};
const signed='https://test.blob.core.windows.net/logs/test?sig=synthetic';
const redirect=location=>new Response(null,{status:302,headers:{Location:location}});
test('log acquisition uses one validated redirect without forwarding credential',async()=>{
 const calls=[];const t=transport('synthetic-token',{fetchImpl:async(url,opts)=>{calls.push({url,opts});return calls.length===1?redirect(signed):new Response('log');}});
 assert.equal(await t.jobLog(99),'log');
 assert.equal(calls[0].opts.headers.Authorization,'Bearer synthetic-token');
 assert.equal(calls[0].opts.redirect,'manual');
 assert.equal(calls[1].url,signed);assert.equal(calls[1].opts.redirect,'error');assert.equal(calls[1].opts.credentials,'omit');
 assert.equal(Object.hasOwn(calls[1].opts.headers,'Authorization'),false);
});
test('refuse unsafe storage destinations and nonredirect log responses',async()=>{
 for(const loc of ['http://test.blob.core.windows.net/log?x=1','https://example.com/log?x=1','https://test.blob.core.windows.net.evil.example/log?x=1','https://u:p@test.blob.core.windows.net/log?x=1','https://test.blob.core.windows.net:8443/log?x=1','https://test.blob.core.windows.net/log','https://test.blob.core.windows.net/log?x=1#frag']){
  let calls=0;const t=transport('synthetic-token',{fetchImpl:async()=>{calls++;return redirect(loc);}});
  await assert.rejects(()=>t.jobLog(99));assert.equal(calls,1);
 }
 const t=transport('synthetic-token',{fetchImpl:async()=>new Response('not redirected')});await assert.rejects(()=>t.jobLog(99),/log-redirect-required/);
});
test('log size bounded and invalid IDs do not request network',async()=>{
 let calls=0;const t=transport('synthetic-token',{fetchImpl:async()=>++calls===1?redirect(signed):new Response('x'.repeat(8*1024*1024+1))});
 await assert.rejects(()=>t.jobLog(-1));assert.equal(calls,0);await assert.rejects(()=>t.jobLog(99),/too-large/);
});
test('workflow identity is recomputed from decoded exact bytes',async()=>{
 const bytes=Buffer.from('name: test\n'),digest=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 const data={type:'file',path:'.github/workflows/ci.yml',encoding:'base64',sha:digest,size:bytes.length,content:bytes.toString('base64')};
 const t=transport('synthetic-token',{fetchImpl:async(url)=>{assert.ok(url.endsWith('?ref='+candidate));return new Response(JSON.stringify(data));}});
 assert.equal(await t.workflowBlob(candidate),digest);data.sha=base;await assert.rejects(()=>t.workflowBlob(candidate),/blob-mismatch/);
 data.sha=digest;data.content+='!';await assert.rejects(()=>t.workflowBlob(candidate),/encoding-refused/);
});
function fixture(){
 const pr={number:99,state:'open',draft:false,head:{ref:'engineering/test',sha:head,repo},base:{ref:'main',sha:base,repo},merge_commit_sha:candidate};
 const run={id:123,run_attempt:1,event:'pull_request',workflow_id:436797715,path:'.github/workflows/ci.yml',repository:repo,head_repository:repo,head_sha:head,head_branch:'engineering/test',status:'completed',conclusion:'success',pull_requests:[]};
 const names=['static-checks','verify-merged-source'];
 const jobs=names.map((name,i)=>({name,id:10+i,run_id:123,run_attempt:1,head_sha:head,status:'completed',conclusion:'success',steps:[{number:2,name:'Run actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683',status:'completed',conclusion:'success'},{number:3,name:i?'Assert exact PR base source':'Assert event source revision',status:'completed',conclusion:'success',started_at:'2026-12-03T12:00:00Z',completed_at:'2026-12-03T12:00:01Z'}]}));
 const logs=names.map((_,i)=>{const expected=i?base:candidate;const command='test "$(git rev-parse HEAD)" = "$EXPECTED_SHA" && git rev-parse HEAD'+(i?' && test -z "$(git status --porcelain)"':'');return ['##[group]Run '+command,command,'shell: /usr/bin/bash -e {0}','env:','  EXPECTED_SHA: '+expected,'##[endgroup]',expected].map((s,k)=>'2026-12-03T12:00:00.'+(k+1)+'Z '+s).join('\n');});
 const state={pr,run,jobs,main:{object:{sha:base}},commit:{sha:candidate,parents:[{sha:base},{sha:head}]},logs};
 const t={read:async path=>structuredClone(path.includes('/pulls/')?state.pr:path.includes('/ref/')?state.main:path.includes('/commits/')?state.commit:path.includes('/jobs?')?{total_count:state.jobs.length,jobs:state.jobs}:state.run),workflowBlob:async()=>pin,jobLog:async id=>state.logs[id-10]};
 return {t,state};
}
test('integrated dry observation verifies both jobs and does not reserve',async()=>{const {t}=fixture();const out=await processEvent(t,req);assert.equal(out.action,'review');assert.equal(out.record.candidate,candidate);});
test('changed main after log acquisition refuses stale proof',async()=>{const {t,state}=fixture();const read=t.jobLog;t.jobLog=async id=>{const l=await read(id);state.main.object.sha=head;return l;};assert.equal((await processEvent(t,req)).reason,'evidence-became-stale');});
test('wrong attempt metadata and unpinned workflow refuse',async()=>{let {t,state}=fixture();const read=t.workflowBlob;t.workflowBlob=async ref=>{state.jobs[0].run_attempt=2;return read(ref);};assert.equal((await processEvent(t,req)).action,'reconcile');({t}=fixture());t.workflowBlob=async()=>head;assert.equal((await processEvent(t,req)).action,'reconcile');});
test('explicit journal integrates deduplication and stores no logs',async()=>{const dir=await mkdtemp(join(tmpdir(),'lp-process-'));try{await chmod(dir,0o700);const {t}=fixture();assert.equal((await processEvent(t,req,{journalDirectory:dir})).reason,'event-reserved-advisory-only');assert.equal((await processEvent(t,req,{journalDirectory:dir})).reason,'event-already-reserved');const saved=JSON.parse(await readFile(join(dir,'run-123-attempt-1.json'),'utf8'));assert.equal(saved.candidate,candidate);assert.equal(Object.hasOwn(saved,'logs'),false);}finally{await rm(dir,{recursive:true,force:true});}});

test('acquisition errors return fixed safe stage codes and do not reflect exception text',async()=>{
 const secret='synthetic-secret https://example.com/?sig=private';
 for(const [method,reason] of [['read','metadata-unavailable'],['workflowBlob','workflow-unavailable'],['jobLog','job-log-unavailable']]){
  const {t}=fixture();t[method]=async()=>{throw Error(secret);};
  const out=await processEvent(t,req);assert.deepEqual(out,{action:'reconcile',reason});assert.equal(JSON.stringify(out).includes(secret),false);
 }
 const {t}=fixture();const read=t.read;let reads=0;
 t.read=async path=>{if(++reads>9)throw Error(secret);return read(path);};
 const out=await processEvent(t,req);assert.equal(out.action,'reconcile');assert.equal(JSON.stringify(out).includes(secret),false);
});
test('CLI exit codes distinguish proof, refusal, malformed arguments and setup without leaking secrets',async()=>{
 const args=['99','123','1'];const {t,state}=fixture(),run=(a=args)=>runEventCli(a,'synthetic-token',{makeTransport:()=>t});
 let out=await run();assert.equal(out.exitCode,0);assert.equal(out.result.action,'review');assert.equal(out.result.record.candidate,candidate);
 state.run.status='in_progress';out=await run();assert.equal(out.exitCode,2);assert.equal(out.result.action,'wait');
 state.run.status='completed';t.jobLog=async()=>{throw Error('synthetic-secret');};out=await run();assert.equal(out.exitCode,2);assert.deepEqual(out.result,{action:'reconcile',reason:'job-log-unavailable'});
 assert.equal((await run(['99','123','0'])).exitCode,1);
 assert.equal((await run(['9007199254740992','123','1'])).result.reason,'invalid-identifiers');
 out=await runEventCli(args,'synthetic-token',{makeTransport:()=>{throw Error('synthetic-secret');}});assert.deepEqual(out,{exitCode:1,result:{action:'reconcile',reason:'credential-setup-refused'}});
});
test('invalid journal path returns fixed refusal and never grants advisory success',async()=>{
 const {t}=fixture(),d=await mkdtemp(join(tmpdir(),'lp-refused-'));
 try{await chmod(d,0o755);const out=await runEventCli(['99','123','1','--reserve',d],'synthetic-token',{makeTransport:()=>t});assert.equal(out.exitCode,2);assert.deepEqual(out.result,{action:'reconcile',reason:'journal-unavailable'});await assert.rejects(()=>readFile(join(d,'run-123-attempt-1.json')),{code:'ENOENT'});}finally{await rm(d,{recursive:true,force:true});}
});

test('freshness recheck accepts reversed API job order but rejects changed job identity',async()=>{
 let {t,state}=fixture();let calls=0;const read=t.read;
 t.read=async path=>{if(path.includes('/jobs?')&&++calls===3)state.jobs.reverse();return read(path);};
 assert.equal((await processEvent(t,req)).action,'review');
 ({t,state}=fixture());calls=0;const again=t.read;
 t.read=async path=>{if(path.includes('/jobs?')&&++calls===3)state.jobs[0].id=99;return again(path);};
 assert.deepEqual(await processEvent(t,req),{action:'reconcile',reason:'evidence-became-stale'});
});

