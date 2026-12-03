// Deterministic lifecycle. Trusted caller supplies lease, observations and worker outcomes.
const sha=v=>typeof v==='string'&&/^[0-9a-f]{40}$/.test(v);
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const exact=(v,keys)=>plain(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
export function createExecutionState(lease,limits){
 if(!plain(lease)||lease.repository!=='Rofikali/language-platform'||!uuid(lease.leaseId)||!sha(lease.main)||typeof lease.taskId!=='string'||!/^ENG-\d{2}$/.test(lease.taskId)||!integer(lease.maxSeconds,1,900))throw Error('invalid-lease');
 if(!exact(limits,['maxAttempts','maxMillis','maxOutputBytes','additionalSpendPaise'])||!integer(limits.maxAttempts,1,3)||!integer(limits.maxMillis,1,lease.maxSeconds*1000)||!integer(limits.maxOutputBytes,1,1048576)||limits.additionalSpendPaise!==0)throw Error('invalid-resource-policy');
 return {version:1,leaseId:lease.leaseId,taskId:lease.taskId,main:lease.main,limits:{...limits},phase:'reserved',sequence:0,attempts:0,elapsedMillis:0,outputBytes:0,reason:'none'};
}
export function transitionExecution(s,event){
 if(!plain(s)||!plain(event)||!integer(s.sequence,0,31))throw Error('invalid-transition');
 const next={...s,sequence:s.sequence+1};
 if(event.type==='start'&&exact(event,['type','main'])&&['reserved','retry-ready'].includes(s.phase)){
  if(event.main!==s.main)throw Error('stale-execution-source');
  if(s.attempts>=s.limits.maxAttempts||s.elapsedMillis>=s.limits.maxMillis||s.outputBytes>=s.limits.maxOutputBytes)throw Error('resource-limit');
  return {...next,phase:'running',attempts:s.attempts+1,reason:'none'};
 }
 if(event.type==='worker-stopped'&&s.phase==='running'&&exact(event,['type','outcome','elapsedMillis','outputBytes','workerStopped'])){
  if(event.workerStopped!==true||!['success','failure','timeout','cancelled','output-limit'].includes(event.outcome)||!integer(event.elapsedMillis,0,Number.MAX_SAFE_INTEGER-s.elapsedMillis)||!integer(event.outputBytes,0,Number.MAX_SAFE_INTEGER-s.outputBytes))throw Error('invalid-worker-evidence');
  next.elapsedMillis+=event.elapsedMillis;next.outputBytes+=event.outputBytes;
  const exhausted=next.elapsedMillis>=s.limits.maxMillis||next.outputBytes>=s.limits.maxOutputBytes;
  return {...next,phase:exhausted||event.outcome!=='success'?'stopped':'verifying',reason:exhausted?'resource-limit':event.outcome};
 }
 if(event.type==='worker-unknown'&&s.phase==='running'&&exact(event,['type']))return {...next,phase:'reconcile',reason:'worker-not-confirmed-stopped'};
 if(event.type==='retry'&&s.phase==='stopped'&&s.reason==='failure'&&exact(event,['type','main','repairReviewed'])&&event.main===s.main&&event.repairReviewed===true&&s.attempts<s.limits.maxAttempts&&s.elapsedMillis<s.limits.maxMillis&&s.outputBytes<s.limits.maxOutputBytes)return {...next,phase:'retry-ready',reason:'reviewed-retry'};
 if(event.type==='verify'&&s.phase==='verifying'&&exact(event,['type','main','candidate','checksPassed'])&&event.main===s.main&&sha(event.candidate)&&event.checksPassed===true)return {...next,phase:'verified',reason:'external-evidence-reported'};
 if(event.type==='checkpoint'&&['reserved','retry-ready','stopped','verifying','verified'].includes(s.phase)&&exact(event,['type']))return {...next,phase:'checkpointed',reason:'owner-review-required'};
 throw Error('transition-refused');
}
export function replayExecution(lease,limits,events){
 if(!Array.isArray(events)||events.length>32)throw Error('invalid-event-history');
 return events.reduce(transitionExecution,createExecutionState(lease,limits));
}
