// Read-only metadata intake. No execution, merge, mutation or proof of checkout.
const REPO='Rofikali/language-platform', REPO_ID=1479106607;
const WORKFLOW=436797715, PATH='.github/workflows/ci.yml';
const NAMES=['static-checks','verify-merged-source'];
const positive=n=>Number.isSafeInteger(n)&&n>0;
const sha=s=>typeof s==='string'&&/^[0-9a-f]{40}$/.test(s);
const repo=r=>r?.id===REPO_ID&&r?.full_name===REPO;
const refuse=reason=>({action:'reconcile',reason});
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function prIdentity(p,number){
 if(p?.number!==number||p.state!=='open'||p.draft!==false||p.base?.ref!=='main'||!repo(p.base?.repo)||!repo(p.head?.repo)||!sha(p.head?.sha)||!sha(p.base?.sha)||!sha(p.merge_commit_sha)||typeof p.head.ref!=='string'||p.head.ref.length===0||p.head.ref.length>255)return null;
 return {head:p.head.sha,base:p.base.sha,candidate:p.merge_commit_sha,branch:p.head.ref};
}
function runIdentity(r,id,attempt,live){
 if(r?.id!==id||r.run_attempt!==attempt||r.event!=='pull_request'||r.workflow_id!==WORKFLOW||r.path!==PATH||!repo(r.repository)||!repo(r.head_repository)||r.head_sha!==live.head||r.head_branch!==live.branch)return null;
 if(r.pull_requests!==undefined&&(!Array.isArray(r.pull_requests)||r.pull_requests.length>1||r.pull_requests.some(p=>!p||typeof p!=='object'||!positive(p.number))))return null;
 return {id:r.id,attempt:r.run_attempt,status:r.status,conclusion:r.conclusion,head:r.head_sha,branch:r.head_branch,prs:(r.pull_requests??[]).map(p=>p.number)};
}
export async function collectGithubObservation(read,{prNumber,runId,attempt,seen=[]}={}){
 if(typeof read!=='function'||![prNumber,runId,attempt].every(positive)||!Array.isArray(seen)||seen.length>128||!seen.every(k=>typeof k==='string'&&/^\d+:\d+$/.test(k)))return refuse('invalid-request');
 const key=runId+':'+attempt;
 if(seen.includes(key))return refuse('duplicate-observation');
 const prefix='/repos/'+REPO, prPath=prefix+'/pulls/'+prNumber, runPath=prefix+'/actions/runs/'+runId;
 const pr=await read(prPath), live=prIdentity(pr,prNumber);
 if(!live)return refuse('pr-identity-or-state');
 const mainPath=prefix+'/git/ref/heads/main';
 const main=await read(mainPath);
 if(main?.object?.sha!==live.base)return refuse('stale-main');
 const rawRun=await read(runPath), run=runIdentity(rawRun,runId,attempt,live);
 if(!run||run.prs.some(n=>n!==prNumber))return refuse('run-identity-or-attempt');
 if(run.status!=='completed')return {action:'wait',reason:'run-not-completed'};
 const candidate=await read(prefix+'/git/commits/'+live.candidate);
 if(candidate?.sha!==live.candidate||!Array.isArray(candidate.parents)||candidate.parents.length!==2||candidate.parents[0]?.sha!==live.base||candidate.parents[1]?.sha!==live.head)return refuse('candidate-parent-mismatch');
 const list=await read(runPath+'/attempts/'+attempt+'/jobs?per_page=100');
 if(!Array.isArray(list?.jobs)||list.total_count!==list.jobs.length||list.jobs.length!==NAMES.length)return refuse('required-job-set');
 const jobs={};const ids=new Set();
 for(const j of list.jobs){
  if(!j||typeof j!=='object'||!NAMES.includes(j.name)||Object.hasOwn(jobs,j.name)||!positive(j.id)||ids.has(j.id)||j.run_id!==runId||j.run_attempt!==attempt||j.head_sha!==live.head||j.status!=='completed'||!['success','failure','cancelled','timed_out','action_required','neutral','skipped','stale','startup_failure'].includes(j.conclusion))return refuse('job-identity-or-state');
  ids.add(j.id);jobs[j.name]={id:j.id,conclusion:j.conclusion};
 }
 const latestPr=prIdentity(await read(prPath),prNumber);
 const latestRun=runIdentity(await read(runPath),runId,attempt,live);
 const latestMain=await read(mainPath);
 if(!equal(live,latestPr)||!equal(run,latestRun)||latestMain?.object?.sha!==live.base)return refuse('observation-changed');
 // GitHub run head_sha is the PR head, not proof of the checkout SHA.
 // Exact candidate/base checkout logs MUST be independently verified before review or repair.
 return {action:'reconcile',reason:'checkout-evidence-required',observation:{key,repository:REPO,prNumber,runId,attempt,head:live.head,base:live.base,candidate:live.candidate,runConclusion:run.conclusion,jobs:Object.fromEntries(NAMES.map(name=>[name,jobs[name]]))}};
}
