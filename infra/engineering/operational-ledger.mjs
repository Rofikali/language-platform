// Explicit private append-only receipt; structural evidence only, never billing authority.
import {constants} from 'node:fs';
import {open,realpath,lstat,opendir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {assessObjectiveEvidence} from './objective-evidence.mjs';
const MAX=4096,COUNT=256;
async function privateDir(path){
 if(process.platform!=='linux'||typeof path!=='string'||!path||path.length>4096)throw Error('ledger-path-refused');
 const d=resolve(path),s=await lstat(d);
 if(await realpath(d)!==d||!s.isDirectory()||s.uid!==process.getuid()||(s.mode&0o777)!==0o700)throw Error('ledger-directory-refused');return d;
}
const name=n=>'objective-pr-'+n+'.json';
const runKeys=p=>[p.failed?.runId,p.repaired?.runId,p.merge?.pushRunId];
async function records(d){
 const list=[];let count=0;
 for await(const e of await opendir(d)){
  if(++count>COUNT)throw Error('ledger-capacity');
  if(!/^objective-pr-[1-9]\d*\.json$/.test(e.name)||!e.isFile())throw Error('ledger-entry-refused');
  const h=await open(join(d,e.name),constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
  try{const s=await h.stat();if(!s.isFile()||s.uid!==process.getuid()||(s.mode&0o777)!==0o600||s.nlink!==1||s.size<1||s.size>MAX)throw Error('ledger-record-refused');const buf=Buffer.alloc(MAX+1),{bytesRead}=await h.read(buf,0,buf.length,0);if(bytesRead!==s.size)throw Error('ledger-size-changed');const p=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,bytesRead)));if(e.name!==name(p.prNumber))throw Error('ledger-identity');list.push(p);}finally{await h.close();}
 }
 return list;
}
export async function appendObjectiveReceipt(directory,registry,packet){
 const result=assessObjectiveEvidence(registry,packet);
 if(result.action!=='review-evidence'||packet.source==='synthetic')return {action:'hold',reason:'objective-evidence-not-admissible'};
 const d=await privateDir(directory),existing=await records(d);
 if(existing.length>=COUNT)throw Error('ledger-capacity');
 // Single cooperating writer required; O_EXCL prevents duplicate PR reservation.
 const ids=new Set(),prs=new Set(),runs=new Set();
 for(const p of existing){
  if(assessObjectiveEvidence(registry,p).action!=='review-evidence'||p.source==='synthetic')throw Error('ledger-record-invalid');
  const keys=runKeys(p);
  if(ids.has(p.objectiveId)||prs.has(p.prNumber)||keys.some(k=>runs.has(k)))throw Error('ledger-reconciliation-required');
  ids.add(p.objectiveId);prs.add(p.prNumber);keys.forEach(k=>runs.add(k));
 }
 if(prs.has(packet.prNumber)||ids.has(packet.objectiveId))return {action:'reconcile',reason:'objective-already-recorded'};
 if(runKeys(packet).some(k=>runs.has(k)))return {action:'reconcile',reason:'objective-run-already-recorded'};
 const bytes=JSON.stringify(packet)+'\n';if(Buffer.byteLength(bytes)>MAX)throw Error('ledger-record-too-large');
 let h;try{h=await open(join(d,name(packet.prNumber)),constants.O_WRONLY|constants.O_CREAT|constants.O_EXCL|constants.O_NOFOLLOW,0o600);}catch(e){if(e.code==='EEXIST')return {action:'reconcile',reason:'objective-already-recorded'};throw e;}
 try{await h.writeFile(bytes,'utf8');await h.sync();}finally{await h.close();}
 const parent=await open(d,constants.O_RDONLY|constants.O_DIRECTORY|constants.O_NOFOLLOW);try{await parent.sync();}finally{await parent.close();}
 return {action:'recorded-for-review',reason:'reported-evidence-not-acceptance',summary:result.summary};
}
export async function summarizeObjectiveReceipts(directory,registry){
 const list=await records(await privateDir(directory)),ids=new Set(),prs=new Set(),runs=new Set();
 let interventions=0,spend=0,quota=0,unknownSpend=0,unknownQuota=0;
 for(const p of list){
  const a=assessObjectiveEvidence(registry,p);
  const keys=runKeys(p);
  if(a.action!=='review-evidence'||p.source==='synthetic'||ids.has(p.objectiveId)||prs.has(p.prNumber)||keys.some(k=>runs.has(k)))throw Error('ledger-reconciliation-required');
  ids.add(p.objectiveId);prs.add(p.prNumber);keys.forEach(k=>runs.add(k));const q=p.measurements;interventions+=q.manualInterventions;
  if(q.additionalSpendPaise===null)unknownSpend++;else spend+=q.additionalSpendPaise;
  if(q.quotaUnits===null)unknownQuota++;else quota+=q.quotaUnits;
  if(!Number.isSafeInteger(quota)||!Number.isSafeInteger(spend))throw Error('ledger-counter-overflow');
 }
 return {source:'reported-not-provider-verified',objectives:list.length,failedRuns:list.length,repairedRuns:list.length,mergedPRs:list.length,manualInterventions:interventions,additionalSpendPaise:unknownSpend?null:spend,quotaUnits:unknownQuota?null:quota,unknownSpend,unknownQuota};
}
