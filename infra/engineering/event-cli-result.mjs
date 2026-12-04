// Explicit local CLI contract. Exit codes are advisory, never merge/dispatch authority.
import {createGithubEvidenceTransport} from './github-proof-read.mjs';
import {processGithubEvent} from './process-github-event.mjs';
const fail=reason=>({exitCode:1,result:{action:'reconcile',reason}});
export async function runEventCli(args,token,{makeTransport=createGithubEvidenceTransport}={}){
 if(!Array.isArray(args)||![3,5].includes(args.length)||!args.slice(0,3).every(x=>typeof x==='string'&&/^[1-9]\d*$/.test(x))||(args.length===5&&(args[3]!=='--reserve'||typeof args[4]!=='string'||!args[4]||args[4].length>4096)))return fail('invalid-arguments');
 const [prNumber,runId,attempt]=args.slice(0,3).map(Number);
 if(![prNumber,runId,attempt].every(Number.isSafeInteger))return fail('invalid-identifiers');
 let transport;
 try{transport=makeTransport(token);}catch{return fail('credential-setup-refused');}
 try{
  const result=await processGithubEvent(transport,{prNumber,runId,attempt},{journalDirectory:args.length===5?args[4]:undefined});
  const exitCode=['review','repair'].includes(result.action)&&result.record?0:2;
  return {exitCode,result};
 }catch{return fail('event-processing-refused');}
}
