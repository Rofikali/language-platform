// ENG-06: explicit authenticated historical GitHub collection; no session or acceptance authority.
import {verifyCheckoutEvidence,verifyMainCheckoutEvidence} from './checkout-evidence.mjs';
const REPO='Rofikali/language-platform',P='/repos/'+REPO,NAMES=['static-checks','verify-merged-source'];
const pos=n=>Number.isSafeInteger(n)&&n>0;
const sha=s=>typeof s==='string'&&/^[0-9a-f]{40}$/.test(s);
const repo=r=>r?.id===1479106607&&r.full_name===REPO;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const refuse=reason=>({action:'reconcile',reason});
function identity(p,n){
 if(p?.number!==n||p.state!=='closed'||p.merged!==true||p.draft!==false||p.base?.ref!=='main'||!repo(p.base?.repo)||!repo(p.head?.repo)||!sha(p.base?.sha)||!sha(p.head?.sha)||!sha(p.merge_commit_sha)||typeof p.head.ref!=='string'||p.head.ref.length<1||p.head.ref.length>255||!pos(p.commits)||p.commits>100)return null;
 return {head:p.head.sha,base:p.base.sha,main:p.merge_commit_sha,branch:p.head.ref,count:p.commits};
}
export async function collectLifecycleEvidence(t,request){
 let stage='request';
 try{
  const {prNumber,failed,repaired,push}=request??{};
  if(!pos(prNumber)||![failed,repaired,push].every(x=>x&&pos(x.runId)&&pos(x.attempt))||!sha(failed.candidate)||!sha(repaired.candidate)||new Set([failed.runId,repaired.runId,push.runId]).size!==3)return refuse('invalid-lifecycle-request');
  const prPath=P+'/pulls/'+prNumber;
  stage='pr';const p=identity(await t.read(prPath),prNumber);
  if(!p)return refuse('merged-pr-identity-refused');
  stage='membership';const members=await t.read(prPath+'/commits?per_page=100');
  if(!Array.isArray(members)||members.length!==p.count||members.some(x=>!sha(x?.sha))||new Set(members.map(x=>x.sha)).size!==members.length||members.at(-1).sha!==p.head)return refuse('pr-membership-refused');
  async function run(spec,event,expected,branch){
   const path=P+'/actions/runs/'+spec.runId;
   const r=await t.read(path);
   if(r?.id!==spec.runId||r.run_attempt!==spec.attempt||r.event!==event||r.workflow_id!==436797715||r.path!=='.github/workflows/ci.yml'||!repo(r.repository)||!repo(r.head_repository)||!sha(r.head_sha)||(expected&&r.head_sha!==expected)||r.head_branch!==branch||r.status!=='completed'||!['success','failure'].includes(r.conclusion))throw Error('run');
   if(event==='pull_request'&&(!Array.isArray(r.pull_requests)||r.pull_requests.length>1||r.pull_requests.some(x=>x?.number!==prNumber)))throw Error('association');
   const l=await t.read(path+'/attempts/'+spec.attempt+'/jobs?per_page=100');
   if(l?.total_count!==NAMES.length||!Array.isArray(l.jobs)||l.jobs.length!==NAMES.length||new Set(l.jobs.map(j=>j?.id)).size!==NAMES.length)throw Error('jobs');
   const jobs=NAMES.map(name=>{
    const a=l.jobs.filter(j=>j?.name===name);const j=a[0];
    if(a.length!==1||!pos(j.id)||j.run_id!==r.id||j.run_attempt!==r.run_attempt||j.head_sha!==r.head_sha||j.status!=='completed')throw Error('job');
    const skipped=event==='push'&&name==='verify-merged-source';
    if(skipped?(j.conclusion!=='skipped'||!Array.isArray(j.steps)||j.steps.length!==0):!['success','failure'].includes(j.conclusion))throw Error('job-conclusion');
    return j;
   });
   const executed=event==='push'?jobs.slice(0,1):jobs;
   if(r.conclusion!==(executed.every(j=>j.conclusion==='success')?'success':'failure'))throw Error('conclusion');
   return {r,jobs:executed};
  }
  async function prRun(spec,expected){
   const {r,jobs}=await run(spec,'pull_request',expected,p.branch);
   if(!members.some(x=>x.sha===r.head_sha))throw Error('head-membership');
   const c=await t.read(P+'/git/commits/'+spec.candidate);
   if(c?.sha!==spec.candidate||!sha(c.tree?.sha)||!Array.isArray(c.parents)||c.parents.length!==2||c.parents[0]?.sha!==p.base||c.parents[1]?.sha!==r.head_sha)throw Error('candidate-parents');
   const summary=Object.fromEntries(jobs.map(j=>[j.name,{id:j.id,conclusion:j.conclusion}]));
   const o={repository:REPO,key:r.id+':'+r.run_attempt,prNumber,runId:r.id,attempt:r.run_attempt,head:r.head_sha,base:p.base,candidate:c.sha,runConclusion:r.conclusion,jobs:summary};
   const proof={candidateWorkflowBlob:await t.workflowBlob(c.sha),baseWorkflowBlob:await t.workflowBlob(p.base),jobs:[]};
   for(const j of jobs)proof.jobs.push({metadata:j,log:await t.jobLog(j.id)});
   const verified=verifyCheckoutEvidence(o,proof);
   if(!verified.record)throw Error('checkout-proof');
   return {action:verified.action,record:{runId:r.id,attempt:r.run_attempt,head:r.head_sha,base:p.base,candidate:c.sha,candidateTree:c.tree.sha,jobs:summary}};
  }
  stage='failed-run';const a=await prRun(failed,null);
  stage='repaired-run';const b=await prRun(repaired,p.head);
  if(a.action!=='repair'||b.action!=='review'||a.record.head===b.record.head||a.record.candidate===b.record.candidate||Object.values(a.record.jobs).some(j=>Object.values(b.record.jobs).some(k=>j.id===k.id)))return refuse('failure-repair-mismatch');
  stage='merge';const m=await t.read(P+'/git/commits/'+p.main);
  if(m?.sha!==p.main||m.tree?.sha!==b.record.candidateTree||!Array.isArray(m.parents)||m.parents.length!==2||m.parents[0]?.sha!==p.base||m.parents[1]?.sha!==p.head)return refuse('merge-tree-or-parent-mismatch');
  stage='push';const q=await run(push,'push',p.main,'main');
  if(q.r.conclusion!=='success'||!verifyMainCheckoutEvidence(p.main,await t.workflowBlob(p.main),q.jobs[0],await t.jobLog(q.jobs[0].id)))return refuse('main-checkout-proof-refused');
  stage='freshness';const latest=identity(await t.read(prPath),prNumber),current=await t.read(P+'/git/ref/heads/main');
  if(!same(p,latest)||!sha(current?.object?.sha))return refuse('lifecycle-state-changed');
  // No review-thread or session proof here; caller must independently obtain it.
  return {action:'review-historical-evidence',reason:'github-evidence-only',record:{repository:REPO,prNumber,failed:a.record,repaired:b.record,merge:{prNumber,head:p.head,base:p.base,candidate:b.record.candidate,main:p.main,tree:m.tree.sha,pushRunId:q.r.id,pushAttempt:q.r.run_attempt,pushJob:q.jobs[0].id,pushConclusion:'success'},observedMain:current.object.sha,currentMainMatches:current.object.sha===p.main}};
 }catch{return refuse(stage+'-unavailable');}
}
