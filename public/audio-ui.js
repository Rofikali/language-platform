import {MAX_WAV_BYTES} from './audio-wav.js';
const input=document.getElementById('audio-file'),run=document.getElementById('audio-run'),cancel=document.getElementById('audio-cancel'),status=document.getElementById('audio-status');
let worker=null,epoch=0,timer=null;
function stop(){epoch++;if(worker){worker.terminate();worker=null;}clearTimeout(timer);timer=null;run.disabled=!input.files?.length||typeof Worker!=='function';cancel.disabled=true;}
function finish(message){stop();status.textContent=message;}
input.addEventListener('change',()=>{stop();status.textContent=input.files?.length?'Ready for local analysis.':'Choose a WAV file.';});
if(typeof Worker!=='function'){run.disabled=true;status.textContent='Local worker unavailable.';}
cancel.addEventListener('click',()=>finish('Analysis cancelled.'));
run.addEventListener('click',async()=>{
 const file=input.files?.[0];if(!file)return;stop();
 if(file.size>MAX_WAV_BYTES){finish('File exceeds 2 MiB.');return;}
 const token=epoch;run.disabled=true;cancel.disabled=false;status.textContent='Analyzing locally…';
 timer=setTimeout(()=>{if(token===epoch)finish('Analysis timed out.');},10000);
 try{const buffer=await file.arrayBuffer();if(token!==epoch)return;
  worker=new Worker('/audio-worker.js',{type:'module'});
  worker.onmessage=event=>{if(token!==epoch)return;const r=event.data?.result;
   if(!event.data?.ok||!r||!Number.isFinite(r.durationSeconds)||!Number.isFinite(r.rms)||!Number.isFinite(r.peak)||!['WebAssembly','JavaScript'].includes(r.backend)){finish('Unsupported or invalid WAV. Use 16 kHz PCM16, mono or stereo, up to 30 seconds.');return;}
   finish(r.backend+' · '+r.sampleRate+' Hz · '+r.durationSeconds.toFixed(3)+' s · RMS '+r.rms.toFixed(4)+' · peak '+r.peak.toFixed(4));
  };
  worker.onerror=()=>{if(token===epoch)finish('Local worker failed; no audio was submitted.');};
  worker.postMessage(buffer,[buffer]);
 }catch{if(token===epoch)finish('Unable to read or analyze the local file.');}
});
window.addEventListener('pagehide',stop);
