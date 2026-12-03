// Preparatory ENG-05 coordination primitive, not a dispatcher or permission grant.
// Requires a trusted private Linux directory and one cooperating local owner.
import {constants} from 'node:fs';
import {open,lstat,realpath,rename} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {planContinuation,validateRegistry} from './task-state.mjs';

async function privateDirectory(directory){
 if(process.platform!=='linux'||typeof process.getuid!=='function'||typeof directory!=='string'||!directory)throw Error('lease-platform-or-path-refused');
 const dir=resolve(directory);
 if(await realpath(dir)!==dir)throw Error('lease-symlink-refused');
 const st=await lstat(dir);
 if(!st.isDirectory()||st.uid!==process.getuid()||(st.mode&0o777)!==0o700)throw Error('lease-directory-not-private');
 return dir;
}
async function syncDirectory(dir){
 const handle=await open(dir,constants.O_RDONLY|constants.O_DIRECTORY|constants.O_NOFOLLOW);
 try{await handle.sync();}finally{await handle.close();}
}
export async function acquireExecutionLease(directory,{registry,observation,checkpoint,maxSeconds}={}){
 if(!Number.isSafeInteger(maxSeconds)||maxSeconds<1||maxSeconds>900)throw Error('lease-duration-refused');
 const tasks=validateRegistry(registry);
 if(tasks.get('ENG-04')?.status!=='accepted')return {action:'hold',reason:'event-intake-not-accepted'};
 const plan=planContinuation(registry,observation,checkpoint);
 if(plan.action!=='review-task')return {action:'hold',reason:'task-not-eligible'};
 const dir=await privateDirectory(directory), active=join(dir,'active-lease.json');
 const now=Date.now(), started=process.hrtime.bigint();
 const record=Object.freeze({version:1,repository:'Rofikali/language-platform',leaseId:randomUUID(),taskId:plan.checkpoint.taskId,main:plan.checkpoint.main,pid:process.pid,acquiredAt:now,expiresAt:now+maxSeconds*1000,maxSeconds});
 let handle;
 try{handle=await open(active,constants.O_WRONLY|constants.O_CREAT|constants.O_EXCL|constants.O_NOFOLLOW,0o600);}
 catch(e){if(e.code==='EEXIST')return {action:'hold',reason:'lease-already-present'};throw e;}
 // Failure or interruption leaves the reservation. Never take over automatically.
 let identity;
 try{await handle.writeFile(JSON.stringify(record)+'\n','utf8');await handle.sync();identity=await handle.stat({bigint:true});}finally{await handle.close();}
 await syncDirectory(dir);
 let finishing=false;
 async function assertIdentity(){
  const current=await lstat(active,{bigint:true});
  if(!current.isFile()||current.dev!==identity.dev||current.ino!==identity.ino)throw Error('lease-identity-changed');
 }
 async function status(){
  if(finishing)return 'closed-or-reconciling';
  await assertIdentity();
  return process.hrtime.bigint()-started>=BigInt(maxSeconds)*1000000000n?'expired':'active';
 }
 // The caller must first establish that its worker (if any) is fully stopped.
 // Expiry is advisory and does not release the lock or terminate a process.
 async function finish(){
  if(finishing)throw Error('lease-already-closing');
  finishing=true;
  await assertIdentity();
  const receipt=join(dir,'finished-'+record.leaseId+'.json');
  // UUID destination must not exist; trusted cooperating directory required.
  try{await lstat(receipt);throw Error('lease-receipt-already-exists');}catch(e){if(e.code!=='ENOENT')throw e;}
  await rename(active,receipt);
  await syncDirectory(dir);
  return {action:'released',receipt:record.leaseId};
 }
 return {action:'reserved',record,status,finish};
}
