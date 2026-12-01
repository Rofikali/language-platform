import {captureFrames,pcm16Wav} from './microphone-pcm.js';
// Inject browser resources for deterministic lifecycle tests. No file persistence.
export function createMicrophoneController({lock,getStream,createContext,createNode,onState,onData,schedule=setTimeout,unschedule=clearTimeout}){
 let job=null,phase='idle',message='Microphone is off.';
 const state=()=>Object.freeze({phase,message,busy:phase!=='idle',canFinish:phase==='recording',canCancel:phase==='starting'||phase==='recording'||phase==='finishing'});
 function publish(p,m){phase=p;message=m;onState(state());}
 function stopTracks(stream){for(const t of stream?.getTracks()||[])try{t.stop();}catch{}}
 async function close(j,m,bytes){
  if(job!==j||j.closing)return;
  j.closing=true;unschedule(j.timer);
  if(j.node){j.node.port.onmessage=null;j.node.onprocessorerror=null;try{j.node.port.close();}catch{}try{j.node.disconnect();}catch{}}
  try{j.source?.disconnect();}catch{}
  stopTracks(j.stream);
  publish('draining',m);
  try{await j.context?.close();}catch{/* tracks already stopped */}
  if(job!==j)return;
  j.release();job=null;
  if(j.cancelled){publish('idle',j.cancelled);return;}
  publish('idle',m);
  if(bytes)onData(bytes);
 }
 function cancel(m='Microphone capture cancelled.'){
  const j=job;if(!j)return;
  j.cancelled=m;unschedule(j.timer);
  if(j.permissionPending){publish('draining',m+' Waiting for microphone permission to settle.');return;}
  void close(j,m);
 }
 function finish(){
  const j=job;if(!j||phase!=='recording')return false;
  unschedule(j.timer);publish('finishing','Finishing local capture…');
  j.timer=schedule(()=>cancel('Microphone finish timed out.'),2000);
  try{j.node.port.postMessage('finish');}catch{cancel('Microphone finish failed.');}
  return true;
 }
 async function initialize(j){
  try{
   const stream=await getStream();j.permissionPending=false;
   if(job!==j){stopTracks(stream);return;}
   j.stream=stream;
   if(j.cancelled){await close(j,j.cancelled);return;}
   const ctx=createContext();j.context=ctx;captureFrames(ctx.sampleRate);
   await ctx.audioWorklet.addModule('/microphone-worklet.js');
   if(job!==j||j.closing)return;
   const node=createNode(ctx);j.node=node;
   node.port.onmessage=e=>{
    if(job!==j||j.closing||j.cancelled)return;
    try{
     const d=e.data,max=captureFrames(ctx.sampleRate);
     if(!d||d.rate!==ctx.sampleRate||!Number.isInteger(d.count)||d.count<1||d.count>max||!(d.buffer instanceof ArrayBuffer)||d.buffer.byteLength!==max*2)throw new Error('Invalid capture');
     const bytes=pcm16Wav(new Int16Array(d.buffer,0,d.count),d.rate);
     void close(j,'Captured locally. See audio analysis below.',bytes);
    }catch{cancel('No valid microphone samples captured.');}
   };
   node.onprocessorerror=()=>cancel('Local microphone processor failed.');
   j.source=ctx.createMediaStreamSource(stream);j.source.connect(node);node.connect(ctx.destination);
   await ctx.resume();
   if(job!==j||j.closing)return;
   if(ctx.state!=='running')throw new Error('Audio context not running');
   unschedule(j.timer);j.timer=schedule(()=>cancel('Microphone capture timed out.'),7000);
   publish('recording','Recording microphone locally (maximum 5 seconds)…');
  }catch{
   j.permissionPending=false;
   if(job===j)await close(j,j.cancelled||'Microphone unavailable, denied or unsupported.');
  }
 }
 function start(){
  if(job)return false;
  const release=lock.acquire();if(!release){publish('idle','Microphone already in use by local speech.');return false;}
  const j={release,permissionPending:true,cancelled:null,closing:false};job=j;
  j.timer=schedule(()=>cancel('Microphone permission or setup timed out.'),10000);
  publish('starting','Requesting microphone permission…');
  void initialize(j);return true;
 }
 return Object.freeze({start,cancel,finish,state});
}
