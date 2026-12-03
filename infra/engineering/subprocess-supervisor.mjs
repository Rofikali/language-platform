// Preparatory supervisor for a trusted executable/args chosen by the local operator.
// No shell, no inherited credentials, no automatic retries; not a sandbox.
import {spawn} from 'node:child_process';
import {isAbsolute} from 'node:path';
const bounded=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export async function superviseProcess({executable,args,cwd,maxMillis,maxOutputBytes,signal}={}){
 if(process.platform!=='linux'||typeof executable!=='string'||!isAbsolute(executable)||typeof cwd!=='string'||!isAbsolute(cwd)||!Array.isArray(args)||args.length>32||args.some(v=>typeof v!=='string'||v.length>4096||v.includes('\0'))||!bounded(maxMillis,1,900000)||!bounded(maxOutputBytes,1,1048576))throw Error('invalid-supervisor-request');
 if(signal?.aborted)return {outcome:'cancelled',workerStopped:true,elapsedMillis:0,outputBytes:0};
 return new Promise(resolve=>{
  const started=process.hrtime.bigint();
  let child,deadline,escalation,settled=false,reason=null,bytes=0,exited=false,exitCode=null;
  const groupSignal=sig=>{if(!child?.pid)return false;try{process.kill(-child.pid,sig);return true;}catch(e){return e.code==='ESRCH'?false:null;}};
  function finish(stopped){
   if(settled)return;settled=true;clearTimeout(deadline);clearTimeout(escalation);signal?.removeEventListener('abort',cancel);
   // Never return raw stdout/stderr. A child that is not confirmed stopped retains its lease.
   resolve({outcome:stopped?(reason??(exitCode===0?'success':'failure')):'unknown',workerStopped:stopped,elapsedMillis:Number((process.hrtime.bigint()-started)/1000000n),outputBytes:bytes});
  }
  function confirm(){
   if(!exited)return false;
   return groupSignal(0)===false;
  }
  function stop(why){
   if(reason||settled)return;reason=why;groupSignal('SIGTERM');
   escalation=setTimeout(()=>{groupSignal('SIGKILL');escalation=setTimeout(()=>finish(confirm()),1000);},250);
  }
  function cancel(){stop('cancelled');}
  try{child=spawn(executable,args,{cwd,shell:false,detached:true,stdio:['ignore','pipe','pipe'],env:{PATH:'/usr/bin:/bin',LANG:'C.UTF-8'}});}catch{finish(true);return;}
  function count(data){bytes=Math.min(Number.MAX_SAFE_INTEGER,bytes+data.length);if(bytes>maxOutputBytes)stop('output-limit');}
  child.stdout.on('data',count);child.stderr.on('data',count);
  child.once('error',()=>{if(!child.pid){exited=true;finish(true);}else stop('failure');});
  child.once('exit',code=>{exited=true;exitCode=code;});
  child.once('close',()=>{if(confirm())finish(true);else stop(reason??'failure');});
  deadline=setTimeout(()=>stop('timeout'),maxMillis);
  signal?.addEventListener('abort',cancel,{once:true});if(signal?.aborted)cancel();
 });
}
