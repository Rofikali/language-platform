import {MAX_WAV_BYTES,MAX_SECONDS,RATE,SOURCE_RATES} from './audio-wav.js';
const TIMEOUT_MS=10000;
export function validAudioResult(r){
 if(!r||r.sampleRate!==RATE||!SOURCE_RATES.includes(r.sourceRate)||!['WebAssembly','JavaScript'].includes(r.backend)||![r.durationSeconds,r.rms,r.peak].every(Number.isFinite))return false;
 const samples=r.durationSeconds*RATE;
 return samples>=1&&samples<=MAX_SECONDS*RATE&&Math.abs(samples-Math.round(samples))<1e-7&&r.rms>=0&&r.peak>=0&&r.peak<=1&&r.rms<=r.peak+1e-12;
}
// One admitted read or worker per controller. Noninterruptible reads retain ownership until settlement.
export function createAudioController({makeWorker,onState,schedule=setTimeout,unschedule=clearTimeout}){
 let job=null,phase='idle',message='Choose a WAV file.';
 const state=()=>Object.freeze({phase,message,busy:phase!=='idle',cancellable:phase==='reading'||phase==='running'});
 function publish(p,m){phase=p;message=m;onState(state());}
 function release(j,m){if(job!==j)return;unschedule(j.timer);if(j.worker){j.worker.onmessage=null;j.worker.onerror=null;j.worker.onmessageerror=null;j.worker.terminate();j.worker=null;}job=null;publish('idle',m);}
 function cancel(m='Analysis cancelled.'){
  const j=job;if(!j){publish('idle',m);return;}
  if(phase==='reading'||phase==='draining'){unschedule(j.timer);j.reason=m;publish('draining',m+' Waiting for file read to finish.');return;}
  release(j,m);
 }
 async function read(j,file){
  let buffer;
  try{buffer=await file.arrayBuffer();}catch{if(job===j)release(j,j.reason||'Unable to read the local file.');return;}
  if(job!==j)return;
  if(j.reason){release(j,j.reason);return;}
  if(!(buffer instanceof ArrayBuffer)||buffer.byteLength!==j.size){release(j,'Invalid or changed file size.');return;}
  try{
   const w=makeWorker();j.worker=w;
   w.onmessage=event=>{
    if(job!==j)return;
    const r=event.data?.result;
    if(event.data?.ok!==true||!validAudioResult(r)){release(j,'Unsupported or invalid WAV. Use supported-rate PCM16, mono or stereo, up to 30 seconds and 2 MiB.');return;}
    release(j,r.backend+' · '+r.sampleRate+' Hz · '+r.durationSeconds.toFixed(3)+' s · RMS '+r.rms.toFixed(4)+' · peak '+r.peak.toFixed(4)+(r.sourceRate!==RATE?' · resampled from '+r.sourceRate+' Hz':''));
   };
   w.onerror=()=>release(j,'Local worker failed; no audio was submitted.');
   w.onmessageerror=()=>release(j,'Invalid local worker response.');
   publish('running','Analyzing locally…');
   if(job===j)w.postMessage(buffer,[buffer]);
  }catch{release(j,'Unable to start or send to local worker.');}
 }
 function start(file){
  if(job)return false;
  if(!file||!Number.isSafeInteger(file.size)||file.size<12||file.size>MAX_WAV_BYTES||typeof file.arrayBuffer!=='function'){publish('idle','Choose a valid WAV file of 12 bytes to 2 MiB.');return false;}
  const j={size:file.size,worker:null,timer:null,reason:null};job=j;
  j.timer=schedule(()=>{if(job===j)cancel('Analysis timed out.');},TIMEOUT_MS);
  publish('reading','Reading local WAV…');
  void read(j,file);return true;
 }
 return Object.freeze({start,cancel,state});
}
