import {SOURCE_RATES,MAX_WAV_BYTES} from './audio-wav.js';
export const CAPTURE_SECONDS=5;
export function captureFrames(rate){
 if(!SOURCE_RATES.includes(rate))throw new RangeError('Unsupported microphone context rate');
 return CAPTURE_SECONDS*rate;
}
export function pcm16Wav(samples,rate){
 const max=captureFrames(rate);
 if(!(samples instanceof Int16Array)||samples.length<1||samples.length>max||44+2*samples.length>MAX_WAV_BYTES)throw new RangeError('Invalid bounded capture');
 const bytes=new Uint8Array(44+2*samples.length),v=new DataView(bytes.buffer);
 for(const [offset,tag] of [[0,'RIFF'],[8,'WAVE'],[12,'fmt '],[36,'data']])for(let i=0;i<4;i++)bytes[offset+i]=tag.charCodeAt(i);
 v.setUint32(4,bytes.length-8,true);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++)v.setInt16(44+2*i,samples[i],true);
 return bytes;
}
