// Read-only preparation for operator-led crash recovery, never lock reclamation.
import {constants} from 'node:fs';
import {open,lstat,realpath} from 'node:fs/promises';
import {isAbsolute,normalize,join} from 'node:path';
import {loadExecutionHistory} from './execution-history.mjs';
const LEASE_KEYS=['version','repository','leaseId','taskId','main','pid','acquiredAt','expiresAt','maxSeconds'];
const exact=(o,keys)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const sha=v=>typeof v==='string'&&/^[0-9a-f]{40}$/.test(v);
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const same=(a,b)=>a.dev===b.dev&&a.ino===b.ino&&a.size===b.size&&a.mtimeNs===b.mtimeNs&&a.ctimeNs===b.ctimeNs;
const hold=(reason,extra={})=>({action:'reconcile',reason,...extra});
async function readActive(path){
 let h;
 try{h=await open(path,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);}
 catch(e){if(e.code==='ENOENT')return null;throw e;}
 try{
  const before=await h.stat({bigint:true});
  if(!before.isFile()||before.uid!==BigInt(process.getuid())||(before.mode&0o777n)!==0o600n||before.nlink!==1n||before.size<1n||before.size>4096n)throw Error('invalid-active-record');
  const buffer=Buffer.alloc(4097),{bytesRead}=await h.read(buffer,0,buffer.length,0);
  const after=await h.stat({bigint:true});
  if(BigInt(bytesRead)!==before.size||!same(before,after)||!same(after,await lstat(path,{bigint:true})))throw Error('active-record-changed');
  const bytes=buffer.subarray(0,bytesRead);
  const lease=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(!exact(lease,LEASE_KEYS)||lease.version!==1||lease.repository!=='Rofikali/language-platform'||!uuid(lease.leaseId)||typeof lease.taskId!=='string'||!/^ENG-\d{2}$/.test(lease.taskId)||!sha(lease.main)||!int(lease.pid,1,2147483647)||!int(lease.maxSeconds,1,900)||!int(lease.acquiredAt,0,Number.MAX_SAFE_INTEGER-900000)||lease.expiresAt!==lease.acquiredAt+lease.maxSeconds*1000)throw Error('invalid-active-record');
  return {lease,bytes,identity:after};
 }finally{await h.close();}
}
export async function inspectRecovery(directory,{observation,limits,now=Date.now()}={}){
 if(!exact(observation,['main','openIntegrationPRs'])||!sha(observation.main)||!int(observation.openIntegrationPRs,0,Number.MAX_SAFE_INTEGER)||!int(now,0,Number.MAX_SAFE_INTEGER))return hold('invalid-observation');
 try{
  if(process.platform!=='linux'||typeof directory!=='string'||directory.length>4096||!isAbsolute(directory)||normalize(directory)!==directory||await realpath(directory)!==directory)return hold('recovery-directory-refused');
  const dir=await lstat(directory,{bigint:true});
  if(!dir.isDirectory()||dir.uid!==BigInt(process.getuid())||(dir.mode&0o777n)!==0o700n)return hold('recovery-directory-refused');
  const path=join(directory,'active-lease.json');
  const first=await readActive(path);
  // Absence is not evidence of worker exit or permission to reserve.
  if(!first)return hold('no-active-record-worker-state-unverified');
  const {lease}=first;
  const {state}=await loadExecutionHistory(directory,lease,limits);
  const second=await readActive(path),currentDir=await lstat(directory,{bigint:true});
  if(!second||!same(first.identity,second.identity)||!first.bytes.equals(second.bytes)||dir.dev!==currentDir.dev||dir.ino!==currentDir.ino)return hold('recovery-state-changed');
  const summary={leaseId:lease.leaseId,taskId:lease.taskId,source:lease.main,phase:state.phase,sequence:state.sequence,attempts:state.attempts,elapsedMillis:state.elapsedMillis,outputBytes:state.outputBytes,wallClockExpired:now>=lease.expiresAt,sourceMatches:observation.main===lease.main,openIntegrationPRs:observation.openIntegrationPRs};
  // Even a terminal recorded phase is not independently verified worker termination.
  const reason=!summary.sourceMatches||summary.openIntegrationPRs!==0?'git-reconciliation-required':state.phase==='running'||state.phase==='reconcile'?'worker-state-unknown':state.phase==='reserved'?'start-not-recorded-worker-state-unverified':'operator-confirmation-required';
  return hold(reason,{summary});
 }catch{return hold('recovery-evidence-refused');}
}
