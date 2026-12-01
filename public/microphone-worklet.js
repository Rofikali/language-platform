import {captureFrames} from './microphone-pcm.js';
// Runs only after explicit local capture admission. Output stays silent.
class BoundedPcmCapture extends AudioWorkletProcessor{
 constructor(){
  super();this.samples=new Int16Array(captureFrames(sampleRate));this.count=0;this.done=false;
  this.port.onmessage=e=>{if(e.data==='finish')this.finish();};
 }
 finish(){
  if(this.done)return;this.done=true;
  const n=this.count,pcm=this.samples;this.samples=null;
  this.port.postMessage({rate:sampleRate,count:n,buffer:pcm.buffer},[pcm.buffer]);
 }
 process(inputs,outputs){
  for(const output of outputs)for(const channel of output)channel.fill(0);
  if(this.done)return false;
  const mono=inputs[0]?.[0];if(!mono)return true;
  for(const x of mono){
   if(!Number.isFinite(x)){this.done=true;this.samples=null;this.port.postMessage({error:true});return false;}
   this.samples[this.count++]=Math.max(-32768,Math.min(32767,Math.round(x*32768)));
   if(this.count===this.samples.length){this.finish();return false;}
  }
  return true;
 }
}
registerProcessor('bounded-pcm-capture',BoundedPcmCapture);
