import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,mkdir,chmod,rm,symlink,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {collectLifecycleEvidence as collect} from '../infra/engineering/lifecycle-collector.mjs';
import {createGithubReader} from '../infra/engineering/github-read.mjs';
import {inspectPortfolioResources as inspect} from '../infra/engineering/portfolio-resource-policy.mjs';
import {appendObjectiveReceipt as append,summarizeObjectiveReceipts as summarize} from '../infra/engineering/operational-ledger.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const registry=()=>{const r=read('infra/engineering/tasks.json');for(const t of r.tasks)t.status=t.priority<=4?'accepted':'ready';return r;};
const sha=c=>c.repeat(40),base=sha('a'),head1=sha('b'),head2=sha('c'),candidate1=sha('d'),candidate2=sha('e'),main=sha('f'),tree=sha('1');
const repo={id:1479106607,full_name:'Rofikali/language-platform'},pin='87a4d42d0203f0c2ec5d9bdab7e8fce88b01585d';
const names=['static-checks','verify-merged-source'];
const req={prNumber:123,failed:{runId:10,attempt:1,candidate:candidate1},repaired:{runId:11,attempt:1,candidate:candidate2},push:{runId:12,attempt:1}};
function fixture(){
 const pr={number:123,state:'closed',merged:true,draft:false,commits:2,base:{ref:'main',sha:base,repo},head:{ref:'engineering/test',sha:head2,repo},merge_commit_sha:main};
 const members=[{sha:head1},{sha:head2}];
 const commits={[candidate1]:{sha:candidate1,tree:{sha:sha('2')},parents:[{sha:base},{sha:head1}]},[candidate2]:{sha:candidate2,tree:{sha:tree},parents:[{sha:base},{sha:head2}]},[main]:{sha:main,tree:{sha:tree},parents:[{sha:base},{sha:head2}]}};
 const runs={},jobs={},logs={};
 for(const id of [10,11,12]){
  const h=id===10?head1:id===11?head2:main,conclusion=id===10?'failure':'success';
  runs[id]={id,run_attempt:1,event:id===12?'push':'pull_request',workflow_id:436797715,path:'.github/workflows/ci.yml',repository:repo,head_repository:repo,head_sha:h,head_branch:id===12?'main':'engineering/test',status:'completed',conclusion,pull_requests:[]};
  jobs[id]=names.map((name,i)=>{
   if(id===12&&i===1)return {name,id:id*10+i,run_id:id,run_attempt:1,head_sha:h,status:'completed',conclusion:'skipped',steps:[]};
   const expected=i?base:id===10?candidate1:id===11?candidate2:main;
   const command='test "$(git rev-parse HEAD)" = "$EXPECTED_SHA" && git rev-parse HEAD'+(i?' && test -z "$(git status --porcelain)"':'');
   const j={name,id:id*10+i,run_id:id,run_attempt:1,head_sha:h,status:'completed',conclusion:i?'success':conclusion,steps:[{number:2,name:'Run actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683',status:'completed',conclusion:'success'},{number:3,name:i?'Assert exact PR base source':'Assert event source revision',status:'completed',conclusion:'success',started_at:'2026-12-04T12:00:00Z',completed_at:'2026-12-04T12:00:01Z'}]};
   logs[j.id]=['##[group]Run '+command,command,'shell: /usr/bin/bash -e {0}','env:','  EXPECTED_SHA: '+expected,'##[endgroup]',expected].map((s,k)=>'2026-12-04T12:00:00.'+(k+1)+'Z '+s).join('\n');
   return j;
  });
 }
 const state={pr,members,commits,runs,jobs,logs,current:main};
 const transport={read:async path=>{
  const match=/\/actions\/runs\/(\d+)/.exec(path);
  return structuredClone(path.endsWith('/commits?per_page=100')?state.members:path.includes('/pulls/')?state.pr:path.includes('/git/ref/')?{object:{sha:state.current}}:path.includes('/git/commits/')?state.commits[path.split('/').at(-1)]:path.includes('/jobs?')?{total_count:state.jobs[match[1]].length,jobs:state.jobs[match[1]]}:state.runs[match[1]]);
 },workflowBlob:async()=>pin,jobLog:async id=>state.logs[id]};
 return {transport,state};
}
test('historical collector binds actual-shaped failed, repaired, merged and push records but not sessions',async()=>{
 const {transport}=fixture(),out=await collect(transport,req);
 assert.equal(out.action,'review-historical-evidence');assert.equal(out.record.merge.main,main);assert.equal(out.record.merge.pushJob,120);assert.equal(out.record.currentMainMatches,true);assert.equal(Object.hasOwn(out.record.merge,'reviewThreads'),false);
});
test('historical collector refuses foreign membership, changed parents, unpinned logs and mismatched push',async()=>{
 for(const mutate of [s=>s.members[0].sha=sha('3'),s=>s.commits[candidate1].parents.reverse(),s=>s.commits[main].tree.sha=sha('3'),s=>s.logs[100]='bad',s=>s.runs[12].head_sha=head2,s=>s.pr.merged=false,s=>s.jobs[11][0].run_attempt=2]){
  const {transport,state}=fixture();mutate(state);assert.equal((await collect(transport,req)).action,'reconcile');
 }
 const {transport,state}=fixture();state.current=head2;assert.equal((await collect(transport,req)).record.currentMainMatches,false);
});
test('historical transport permits only bounded exact PR commit membership endpoint',async()=>{
 let calls=0;const read=createGithubReader('synthetic-token',{fetchImpl:async(url,opts)=>{calls++;assert.ok(url.endsWith('/pulls/123/commits?per_page=100'));assert.equal(opts.method,'GET');return new Response('[]');}});
 assert.deepEqual(await read('/repos/Rofikali/language-platform/pulls/123/commits?per_page=100'),[]);
 await assert.rejects(()=>read('/repos/Rofikali/language-platform/pulls/123/commits?per_page=100&page=2'));assert.equal(calls,1);
});
async function inDir(fn){const d=await mkdtemp(join(tmpdir(),'lp-final-'));try{await chmod(d,0o700);await fn(d);}finally{await rm(d,{recursive:true,force:true});}}
const policy={quota:'available',additionalSpendPaise:0,maxMillis:30000,maxOutputBytes:4096,maxAttempts:2};
const observations=()=>{const o=read('docs/engineering/portfolio-observation-2026-12-04.json').observations;o[0].blocker='none';return o;};
test('unknown or exhausted quota checkpoints; positive spend refused without accessing workspace',async()=>{
 for(const q of ['unknown','exhausted'])assert.equal((await inspect(registry(),observations(),null,{...policy,quota:q})).reason,'quota-'+q+'-checkpoint');
 assert.equal((await inspect(registry(),observations(),null,{...policy,additionalSpendPaise:1})).reason,'resource-policy-refused');
});
test('workspace path separation rejects aliases, nested directories and broad permissions',async()=>inDir(async d=>{
 const o=observations(),w=[];
 for(let i=0;i<o.length;i++){const directory=join(d,'repo-'+i);await mkdir(directory,{mode:0o700});w.push({repo:o[i].repo,directory});}
 assert.equal((await inspect(registry(),o,w,policy)).action,'review-resource-plan');
 const nested=join(w[0].directory,'nested');await mkdir(nested,{mode:0o700});
 assert.equal((await inspect(registry(),o,[...w.slice(0,3),{...w[3],directory:nested}],policy)).reason,'workspace-overlap-or-permission');
 const alias=join(d,'alias');await symlink(w[0].directory,alias);
 assert.equal((await inspect(registry(),o,[...w.slice(0,3),{...w[3],directory:alias}],policy)).action,'hold');
 await chmod(w[0].directory,0o755);assert.equal((await inspect(registry(),o,w,policy)).action,'hold');
}));
function packet(){
 const ci=(runId,head,candidate,candidateTree,conclusion)=>({runId,attempt:1,head,base,candidate,candidateTree,jobs:{'static-checks':{id:runId*10,conclusion},'verify-merged-source':{id:runId*10+1,conclusion:'success'}}});
 return {version:1,repository:repo.full_name,objectiveId:'objective-1',source:'owner-reported',prNumber:123,initialSession:'a',resumeSession:'b',failed:ci(10,head1,candidate1,sha('2'),'failure'),repaired:ci(11,head2,candidate2,tree,'success'),merge:{prNumber:123,head:head2,base,candidate:candidate2,main,tree,reviewThreads:0,pushRunId:12,pushConclusion:'success'},resume:{main,session:'b',checkpointTaskId:'ENG-06',openIntegrationPRs:0},measurements:{manualInterventions:2,additionalSpendPaise:null,quotaUnits:null}};
}
test('durable operational receipts refuse duplicate objective and preserve unknown measurements',async()=>inDir(async d=>{
 const r=registry(),p=packet();assert.equal((await append(d,r,p)).action,'recorded-for-review');
 assert.equal((await append(d,r,p)).reason,'objective-already-recorded');
 assert.deepEqual(await summarize(d,r),{source:'reported-not-provider-verified',objectives:1,failedRuns:1,repairedRuns:1,mergedPRs:1,manualInterventions:2,additionalSpendPaise:null,quotaUnits:null,unknownSpend:1,unknownQuota:1});
}));
test('unaccepted dependency, synthetic packet and malformed persisted evidence fail closed',async()=>inDir(async d=>{
 const r=registry(),p=packet();r.tasks.find(t=>t.id==='ENG-05').status='ready';assert.equal((await append(d,r,p)).action,'hold');
 p.source='synthetic';assert.equal((await append(d,registry(),p)).action,'hold');p.source='owner-reported';
 await writeFile(join(d,'objective-pr-123.json'),'partial',{mode:0o600});
 await assert.rejects(()=>append(d,registry(),p));await assert.rejects(()=>summarize(d,registry()));
}));

test('historical push job set matches observed static success plus PR-only skipped job',async()=>{
 const {transport,state}=fixture();state.jobs[12].reverse();
 const out=await collect(transport,req);assert.equal(out.action,'review-historical-evidence');assert.equal(out.record.merge.pushJob,120);
});
test('historical push refuses missing, extra, executed or misbound PR-only job',async()=>{
 for(const mutate of [s=>s.jobs[12].pop(),s=>s.jobs[12].push({...s.jobs[12][1],id:999,name:'unexpected'}),s=>s.jobs[12][1].conclusion='success',s=>s.jobs[12][1].steps=[{number:1}],s=>s.jobs[12][1].run_attempt=2,s=>s.jobs[12][1].head_sha=head2,s=>s.jobs[12][1].id=120,s=>s.jobs[12][0].conclusion='skipped']){
  const {transport,state}=fixture();mutate(state);assert.equal((await collect(transport,req)).action,'reconcile');
 }
});
test('PR verification cannot skip required base job',async()=>{
 const {transport,state}=fixture();state.jobs[11][1].conclusion='skipped';state.jobs[11][1].steps=[];
 assert.equal((await collect(transport,req)).action,'reconcile');
});

test('ledger refuses reused historical run before writing another objective',async()=>inDir(async d=>{
 const r=registry(),p=packet();assert.equal((await append(d,r,p)).action,'recorded-for-review');
 const second={...packet(),objectiveId:'objective-2',prNumber:124};second.merge.prNumber=124;
 assert.equal((await append(d,r,second)).reason,'objective-run-already-recorded');
 assert.equal((await summarize(d,r)).objectives,1);
}));
