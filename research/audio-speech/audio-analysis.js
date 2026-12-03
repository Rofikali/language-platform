import {resamplePcm} from './audio-resample.js';
import {RATE,readPcmWav} from './audio-wav.js';
import {createWasmRms,jsRms,MAX_SAMPLES} from './audio-energy.js';
// Pure bounded analysis. The result is descriptive, not a speech/quality judgment.
export function analyzeAudio(bytes,{wasm=true}={}){
 const input=readPcmWav(bytes,{allowResampling:true});const samples=resamplePcm(input.samples,input.sampleRate),sampleRate=RATE;let rms=jsRms,backend='JavaScript';
 if(wasm){try{rms=createWasmRms();backend='WebAssembly';}catch{/* equivalent JS fallback if compilation unavailable */}}
 let squareSum=0,peak=0;
 for(let offset=0;offset<samples.length;offset+=MAX_SAMPLES){const block=samples.subarray(offset,offset+MAX_SAMPLES);const v=rms(block);squareSum+=v*v*block.length;for(const x of block)peak=Math.max(peak,Math.abs(x));}
 return {sampleRate,sourceRate:input.sampleRate,durationSeconds:samples.length/sampleRate,rms:Math.sqrt(squareSum/samples.length),peak,backend};
}
