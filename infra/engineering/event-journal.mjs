// Local Linux journal: a durable reservation, NOT an execution lease or exactly-once delivery.
import {constants} from 'node:fs';
import {open,lstat,realpath} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {verifyCheckoutEvidence} from './checkout-evidence.mjs';
export async function reserveEvent(directory,observation,proof){
 const evidence=verifyCheckoutEvidence(observation,proof);
 if(!evidence.record)return evidence;
 if(process.platform!=='linux'||typeof process.getuid!=='function'||typeof directory!=='string'||!directory)throw Error('journal-platform-or-path-refused');
 const dir=resolve(directory);
 if(await realpath(dir)!==dir)throw Error('journal-symlink-refused');
 const stat=await lstat(dir);
 if(!stat.isDirectory()||stat.uid!==process.getuid()||(stat.mode&0o777)!==0o700)throw Error('journal-not-private');
 const filename=join(dir,'run-'+evidence.record.runId+'-attempt-'+evidence.record.attempt+'.json');
 const payload=JSON.stringify(evidence.record)+'\n';
 let handle;
 try{handle=await open(filename,constants.O_WRONLY|constants.O_CREAT|constants.O_EXCL|constants.O_NOFOLLOW,0o600);}
 catch(e){if(e.code==='EEXIST')return {action:'reconcile',reason:'event-already-reserved'};throw e;}
 // Any failure after creation leaves a reservation; never delete/retry automatically.
 try{await handle.writeFile(payload,'utf8');await handle.sync();}finally{await handle.close();}
 const parent=await open(dir,constants.O_RDONLY|constants.O_DIRECTORY|constants.O_NOFOLLOW);
 try{await parent.sync();}finally{await parent.close();}
 return {action:evidence.action,reason:'event-reserved-advisory-only',record:evidence.record};
}
