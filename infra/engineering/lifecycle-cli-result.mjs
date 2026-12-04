// Explicit read-only historical collector; no agent, journal or GitHub mutation.
import {createGithubEvidenceTransport} from './github-proof-read.mjs';
import {collectLifecycleEvidence} from './lifecycle-collector.mjs';
const fail=reason=>({exitCode:1,result:{action:'reconcile',reason}});
const id=x=>typeof x==='string'&&/^[1-9]\d{0,15}$/.test(x)&&Number.isSafeInteger(Number(x));
const sha=x=>typeof x==='string'&&/^[0-9a-f]{40}$/.test(x);
export async function runLifecycleCli(args,token,{makeTransport=createGithubEvidenceTransport}={}){
 if(!Array.isArray(args)||args.length!==9||![0,1,2,4,5,7,8].every(i=>id(args[i]))||![3,6].every(i=>sha(args[i])))return fail('invalid-lifecycle-arguments');
 const request={prNumber:Number(args[0]),failed:{runId:Number(args[1]),attempt:Number(args[2]),candidate:args[3]},repaired:{runId:Number(args[4]),attempt:Number(args[5]),candidate:args[6]},push:{runId:Number(args[7]),attempt:Number(args[8])}};
 if(new Set([request.failed.runId,request.repaired.runId,request.push.runId]).size!==3)return fail('invalid-lifecycle-arguments');
 let t;try{t=makeTransport(token);}catch{return fail('credential-setup-refused');}
 try{
  const result=await collectLifecycleEvidence(t,request);
  return {exitCode:result.action==='review-historical-evidence'&&result.record?0:2,result};
 }catch{return fail('lifecycle-processing-refused');}
}
