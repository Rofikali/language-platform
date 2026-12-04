// Trusted caller supplies authenticated GitHub job metadata and logs.
// This is evidence validation, never merge or execution authority.
const REPO='Rofikali/language-platform';
const WORKFLOW_BLOB='87a4d42d0203f0c2ec5d9bdab7e8fce88b01585d';
const CAND='static-checks', BASE='verify-merged-source';
const sha=s=>typeof s==='string'&&/^[0-9a-f]{40}$/.test(s);
const pos=n=>Number.isSafeInteger(n)&&n>0;
const prefix='test "$(git rev-parse HEAD)" = "$EXPECTED_SHA" && git rev-parse HEAD';
const refuse=reason=>({action:'reconcile',reason});
function checkout(log,step,expected,command){
 if(typeof log!=='string'||Buffer.byteLength(log)>8*1024*1024)return false;
 const start=Date.parse(step.started_at),end=Date.parse(step.completed_at);
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<start||end-start>300000)return false;
 const lines=log.split(/\r?\n/);
 const group='##[group]Run '+command;
 const entries=[];
 for(let i=0;i<lines.length;i++){
  const match=/^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z) (.*)$/.exec(lines[i]);
  if(match?.[2]===group)entries.push(i);
 }
 if(entries.length!==1)return false;
 const i=entries[0];
 // The pinned workflow prints its command, shell, env, group end and HEAD.
 // Restrict accepted lines to the assertion step's timestamp window.
 const part=lines.slice(i,i+7).map(l=>/^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z) (.*)$/.exec(l));
 if(part.length!==7||part.some(m=>!m))return false;
 let last=start;
 for(const m of part){const t=Date.parse(m[1]);if(!Number.isFinite(t)||t<last||t>=end+1000)return false;last=t;}
 return part[1][2].replace(/\x1b\[[0-9;]*m/g,'')===command
  && /^shell: \/usr\/bin\/bash -e \{0\}$/.test(part[2][2])
  && part[3][2]==='env:'
  && part[4][2]==='  EXPECTED_SHA: '+expected
  && part[5][2]==='##[endgroup]'&&part[6][2]===expected;
}
export function verifyCheckoutEvidence(observation,proof){
 const o=observation;
 if(!o||o.repository!==REPO||![o.prNumber,o.runId,o.attempt].every(pos)||o.key!==o.runId+':'+o.attempt
  ||![o.head,o.base,o.candidate].every(sha)||!o.jobs||Object.keys(o.jobs).length!==2
  ||!proof||proof.candidateWorkflowBlob!==WORKFLOW_BLOB||proof.baseWorkflowBlob!==WORKFLOW_BLOB
  ||!Array.isArray(proof.jobs)||proof.jobs.length!==2)return refuse('invalid-or-unpinned-evidence');
 const ids=new Set(),conclusions={};
 for(const name of [CAND,BASE]){
  const matches=proof.jobs.filter(x=>x?.metadata?.name===name);
  if(matches.length!==1)return refuse('job-set-mismatch');
  const {metadata:j,log}=matches[0], expected=name===CAND?o.candidate:o.base;
  if(!pos(j.id)||ids.has(j.id)||j.id!==o.jobs[name]?.id||j.run_id!==o.runId||j.run_attempt!==o.attempt
   ||j.head_sha!==o.head||j.status!=='completed'||j.conclusion!==o.jobs[name]?.conclusion
   ||!['success','failure'].includes(j.conclusion)||!Array.isArray(j.steps)||j.steps.length>128||j.steps.some(s=>!s||typeof s!=='object'))return refuse('job-binding-mismatch');
  ids.add(j.id);
  const stepName=name===CAND?'Assert event source revision':'Assert exact PR base source';
  const steps=j.steps.filter(s=>s.name===stepName);
  const prior=j.steps.filter(s=>s.number===2);
  if(prior.length!==1||prior[0].name!=='Run actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683'||prior[0].status!=='completed'||prior[0].conclusion!=='success')return refuse('checkout-step-mismatch');
  if(steps.length!==1||steps[0].number!==3||steps[0].status!=='completed'||steps[0].conclusion!=='success'
   ||!checkout(log,steps[0],expected,prefix+(name===BASE?' && test -z "$(git status --porcelain)"':'')))return refuse('checkout-proof-mismatch');
  conclusions[name]=j.conclusion;
 }
 const allPass=Object.values(conclusions).every(x=>x==='success');
 if(o.runConclusion!==(allPass?'success':'failure'))return refuse('run-conclusion-mismatch');
 return {action:allPass?'review':'repair',reason:'exact-checkout-evidence-advisory-only',
  record:{version:1,repository:REPO,key:o.key,prNumber:o.prNumber,runId:o.runId,attempt:o.attempt,
   head:o.head,base:o.base,candidate:o.candidate,
   candidateJob:o.jobs[CAND].id,baseJob:o.jobs[BASE].id,conclusions}};
}

// Push verification is deliberately separate from PR candidate/base proof.
export function verifyMainCheckoutEvidence(main,workflowBlob,metadata,log){
 if(!sha(main)||workflowBlob!==WORKFLOW_BLOB||!metadata||metadata.name!==CAND||metadata.head_sha!==main||metadata.status!=='completed'||metadata.conclusion!=='success'||!Array.isArray(metadata.steps)||metadata.steps.length>128||metadata.steps.some(s=>!s||typeof s!=='object'))return false;
 const prior=metadata.steps.filter(s=>s.number===2),steps=metadata.steps.filter(s=>s.number===3);
 return prior.length===1&&prior[0].name==='Run actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683'&&prior[0].status==='completed'&&prior[0].conclusion==='success'
 &&steps.length===1&&steps[0].name==='Assert event source revision'&&steps[0].status==='completed'&&steps[0].conclusion==='success'&&checkout(log,steps[0],main,prefix);
}

