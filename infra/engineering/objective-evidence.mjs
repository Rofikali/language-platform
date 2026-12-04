// ENG-06/11: structural validation of a trusted caller's evidence packet.
// Never authenticates a session, accepts a milestone or executes a task.
import {validateRegistry} from './task-state.mjs';
const sha=v=>typeof v==='string'&&/^[0-9a-f]{40}$/.test(v);
const label=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(v);
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const exact=(v,k)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x));
const refuse=reason=>({action:'reconcile',reason});
const ciKeys=['runId','attempt','head','base','candidate','candidateTree','jobs'];
function validCI(c){
 return exact(c,ciKeys)&&int(c.runId,1,Number.MAX_SAFE_INTEGER)&&int(c.attempt,1,Number.MAX_SAFE_INTEGER)
 &&[c.head,c.base,c.candidate,c.candidateTree].every(sha)&&exact(c.jobs,['static-checks','verify-merged-source'])
 &&Object.values(c.jobs).every(j=>exact(j,['id','conclusion'])&&int(j.id,1,Number.MAX_SAFE_INTEGER)&&['success','failure'].includes(j.conclusion))
 &&c.jobs['static-checks'].id!==c.jobs['verify-merged-source'].id;
}
export function assessObjectiveEvidence(registry,packet){
 const tasks=validateRegistry(registry);
 if(tasks.get('ENG-05')?.status!=='accepted')return {action:'hold',reason:'eng05-not-accepted'};
 if(!exact(packet,['version','repository','objectiveId','source','prNumber','initialSession','resumeSession','failed','repaired','merge','resume','measurements'])
 ||packet.version!==1||packet.repository!=='Rofikali/language-platform'||!label(packet.objectiveId)
 ||!['synthetic','owner-reported','connector-observed'].includes(packet.source)
 ||!int(packet.prNumber,1,Number.MAX_SAFE_INTEGER)||!label(packet.initialSession)||!label(packet.resumeSession)||packet.initialSession===packet.resumeSession)return refuse('invalid-objective-identity');
 const {failed:a,repaired:b,merge:m,resume:r,measurements:q}=packet;
 if(!validCI(a)||!validCI(b)||a.base!==b.base||a.head===b.head||a.candidate===b.candidate||a.runId===b.runId
 ||!Object.values(a.jobs).some(j=>j.conclusion==='failure')||!Object.values(b.jobs).every(j=>j.conclusion==='success')
 ||Object.values(a.jobs).some(j=>Object.values(b.jobs).some(k=>j.id===k.id)))return refuse('failure-repair-evidence-mismatch');
 if(!exact(m,['prNumber','head','base','candidate','main','tree','reviewThreads','pushRunId','pushConclusion'])
 ||m.prNumber!==packet.prNumber||m.head!==b.head||m.base!==b.base||m.candidate!==b.candidate||!sha(m.main)||m.main===b.base
 ||m.tree!==b.candidateTree||m.reviewThreads!==0||!int(m.pushRunId,1,Number.MAX_SAFE_INTEGER)||[a.runId,b.runId].includes(m.pushRunId)||m.pushConclusion!=='success')return refuse('merge-evidence-mismatch');
 if(!exact(r,['main','session','checkpointTaskId','openIntegrationPRs'])||r.main!==m.main||r.session!==packet.resumeSession
 ||!label(r.checkpointTaskId)||!tasks.has(r.checkpointTaskId)||r.openIntegrationPRs!==0)return refuse('resume-evidence-mismatch');
 if(!exact(q,['manualInterventions','additionalSpendPaise','quotaUnits'])||!int(q.manualInterventions,0,100000)
 ||!(q.additionalSpendPaise===null||int(q.additionalSpendPaise,0,Number.MAX_SAFE_INTEGER))
 ||!(q.quotaUnits===null||int(q.quotaUnits,0,Number.MAX_SAFE_INTEGER)))return refuse('measurement-evidence-mismatch');
 if(q.additionalSpendPaise!==null&&q.additionalSpendPaise!==0)return refuse('spend-policy-violation');
 return {action:'review-evidence',reason:'structurally-consistent-not-authenticated',summary:{
  repository:packet.repository,objectiveId:packet.objectiveId,source:packet.source,prNumber:packet.prNumber,
  failedRuns:1,repairedRuns:1,mergedPRs:1,reportedManualInterventions:q.manualInterventions,
  reportedAdditionalSpendPaise:q.additionalSpendPaise,reportedQuotaUnits:q.quotaUnits,
  nextCheckpoint:r.checkpointTaskId,main:m.main}};
}
