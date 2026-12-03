// Exclusive immutable event records; cooperating single lease holder only.
import {constants} from 'node:fs';
import {open,lstat,realpath,opendir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {replayExecution,transitionExecution} from './execution-state.mjs';
async function directory(path){
 if(process.platform!=='linux'||typeof process.getuid!=='function'||typeof path!=='string'||!path)throw Error('history-path-refused');
 const dir=resolve(path);if(await realpath(dir)!==dir)throw Error('history-symlink-refused');
 const s=await lstat(dir);if(!s.isDirectory()||s.uid!==process.getuid()||(s.mode&0o777)!==0o700)throw Error('history-not-private');
 return dir;
}
const MAX_DIRECTORY_ENTRIES=4096;
const MAX_LEASE_EVENTS=32;
const RECORD_KEYS=['version','leaseId','taskId','main','limits','sequence','event'];
const exact=(obj,keys)=>obj!==null&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
const name=(id,n)=>'execution-'+id+'-'+String(n).padStart(2,'0')+'.json';
async function readRecord(path){
 const handle=await open(path,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
 try{const st=await handle.stat();if(!st.isFile()||st.uid!==process.getuid()||(st.mode&0o777)!==0o600||st.size>4096)throw Error('history-record-refused');const buf=Buffer.alloc(4097);const {bytesRead}=await handle.read(buf,0,buf.length,0);if(bytesRead!==st.size||bytesRead>4096)throw Error('history-size-changed');return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,bytesRead)));}finally{await handle.close();}
}
export async function loadExecutionHistory(path,lease,limits){
 const initial=replayExecution(lease,limits,[]);
 const dir=await directory(path),prefix='execution-'+initial.leaseId+'-';
 const files=[];let scanned=0;
 const listing=await opendir(dir,{bufferSize:32});
 for await(const entry of listing){
  if(++scanned>MAX_DIRECTORY_ENTRIES)throw Error('history-directory-limit');
  if(!entry.name.startsWith(prefix))continue;
  if(!entry.isFile()||files.length>=MAX_LEASE_EVENTS)throw Error('history-limit-or-entry-refused');
  files.push(entry.name);
 }
 files.sort();
 const events=[];
 for(let i=0;i<files.length;i++){
  if(files[i]!==name(initial.leaseId,i+1))throw Error('history-gap');
  const record=await readRecord(join(dir,files[i]));
  if(!exact(record,RECORD_KEYS)||record.version!==1||record.leaseId!==initial.leaseId||record.taskId!==initial.taskId||record.main!==initial.main||record.sequence!==i+1||!exact(record.limits,Object.keys(initial.limits))||Object.keys(initial.limits).some(k=>record.limits[k]!==initial.limits[k]))throw Error('history-identity-mismatch');
  events.push(record.event);
 }
 return {state:replayExecution(lease,limits,events),events};
}
export async function appendExecutionEvent(path,lease,limits,event){
 const dir=await directory(path),{state}=await loadExecutionHistory(dir,lease,limits);
 const next=transitionExecution(state,event);
 const record={version:1,leaseId:state.leaseId,taskId:state.taskId,main:state.main,limits:state.limits,sequence:next.sequence,event};
 const data=JSON.stringify(record)+'\n';if(Buffer.byteLength(data)>4096)throw Error('history-event-too-large');
 // On contention, interrupted writes, or fsync failure refuse rather than overwrite.
 const handle=await open(join(dir,name(state.leaseId,next.sequence)),constants.O_WRONLY|constants.O_CREAT|constants.O_EXCL|constants.O_NOFOLLOW,0o600);
 try{await handle.writeFile(data,'utf8');await handle.sync();}finally{await handle.close();}
 const parent=await open(dir,constants.O_RDONLY|constants.O_DIRECTORY|constants.O_NOFOLLOW);
 try{await parent.sync();}finally{await parent.close();}
 return next;
}
