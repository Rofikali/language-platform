// Explicit advisory observation. No automatic agent launch or GitHub mutation.
import {collectGithubObservation} from './github-intake.mjs';
import {verifyCheckoutEvidence} from './checkout-evidence.mjs';
import {reserveEvent} from './event-journal.mjs';
const prefix='/repos/Rofikali/language-platform';
export async function processGithubEvent(transport,request,{journalDirectory}={}){
 let stage='metadata';
 try{
  const first=await collectGithubObservation(transport.read,request);
  if(!first.observation)return first;
  const o=first.observation;
  const path=prefix+'/actions/runs/'+o.runId+'/attempts/'+o.attempt+'/jobs?per_page=100';
  stage='job-metadata';
  const list=await transport.read(path);
  if(!Array.isArray(list?.jobs)||list.total_count!==2||list.jobs.length!==2)return {action:'reconcile',reason:'proof-job-set-mismatch'};
  stage='workflow';
  const proof={candidateWorkflowBlob:await transport.workflowBlob(o.candidate),baseWorkflowBlob:await transport.workflowBlob(o.base),jobs:[]};
  for(const name of ['static-checks','verify-merged-source']){
   stage='job-metadata';
   const matches=list.jobs.filter(j=>j?.name===name);
   const j=matches[0];
   if(matches.length!==1||j.id!==o.jobs[name].id||j.run_id!==o.runId||j.run_attempt!==o.attempt||j.head_sha!==o.head||j.conclusion!==o.jobs[name].conclusion||j.status!=='completed')return {action:'reconcile',reason:'proof-job-identity-mismatch'};
   stage='job-log';
   proof.jobs.push({metadata:j,log:await transport.jobLog(j.id)});
  }
  stage='checkout-proof';
  const verified=verifyCheckoutEvidence(o,proof);
  if(!verified.record)return verified;
  stage='freshness';
  const latest=await collectGithubObservation(transport.read,request);
  if(!latest.observation||JSON.stringify(latest.observation)!==JSON.stringify(o))return {action:'reconcile',reason:'evidence-became-stale'};
  // Freshness is bounded to the observation, not an atomic lock on GitHub state.
  stage='journal';
  if(journalDirectory!==undefined)return await reserveEvent(journalDirectory,o,proof);
  return verified;
 }catch{
  // Fixed stage codes only: never reflect exception messages, URLs, paths or log data.
  return {action:'reconcile',reason:stage+'-unavailable'};
 }
}
