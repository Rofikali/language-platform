import {RATE,SOURCE_RATES,MAX_SECONDS,MAX_WAV_BYTES} from './audio-wav.js';
// Bounded polyphase windowed-sinc resampling. Exact rational phase, 64 taps,
// constant edge extension; clamp only after filtering to normalized PCM range.
const HALF=32,TAPS=64;
function gcd(a,b){while(b){[a,b]=[b,a%b];}return a;}
function table(sourceRate){
 const divisor=gcd(sourceRate,RATE),phases=RATE/divisor,cutoff=.9*Math.min(1,RATE/sourceRate);
 const weights=new Float64Array(phases*TAPS);
 for(let p=0;p<phases;p++){
  const frac=p/phases;let sum=0;
  for(let j=0;j<TAPS;j++){
   const x=j-HALF+1-frac;
   const sinc=x===0?cutoff:Math.sin(Math.PI*cutoff*x)/(Math.PI*x);
   const window=Math.abs(x)>=HALF?0:.42+.5*Math.cos(Math.PI*x/HALF)+.08*Math.cos(2*Math.PI*x/HALF);
   const w=sinc*window;weights[p*TAPS+j]=w;sum+=w;
  }
  for(let j=0;j<TAPS;j++)weights[p*TAPS+j]/=sum;
 }
 return {weights,divisor};
}
export function resamplePcm(samples,sourceRate){
 if(!(samples instanceof Float32Array)||!SOURCE_RATES.includes(sourceRate)||samples.length<1||samples.length>Math.min(MAX_WAV_BYTES/2,MAX_SECONDS*sourceRate))throw new RangeError('PCM input outside resampling budget');
 for(const x of samples)if(!Number.isFinite(x)||Math.abs(x)>1)throw new RangeError('Invalid normalized PCM');
 if(sourceRate===RATE)return samples;
 const count=Math.round(samples.length*RATE/sourceRate);
 if(count<1||count>MAX_SECONDS*RATE)throw new RangeError('Resampled duration outside budget');
 const {weights,divisor}=table(sourceRate),out=new Float32Array(count);
 for(let i=0;i<count;i++){
  const numerator=i*sourceRate,center=Math.floor(numerator/RATE),phase=(numerator%RATE)/divisor,offset=phase*TAPS;
  let sum=0;
  for(let j=0;j<TAPS;j++){const k=Math.max(0,Math.min(samples.length-1,center+j-HALF+1));sum+=samples[k]*weights[offset+j];}
  out[i]=Math.max(-1,Math.min(1,sum));
 }
 return out;
}
