// Research-only sustained workload. All inputs fixed; no files, runtime imports or network.
import {decodeWord} from './decoder.mjs';
const WORDS=Object.freeze(['moi','axomiya','namaskar']);
function snapshot(sampleMemory){
 const m=sampleMemory();const out={};
 for(const key of ['rss','heapUsed','external','arrayBuffers']){
  if(!Number.isSafeInteger(m?.[key])||m[key]<0)throw new Error('Invalid memory sample');
  out[key]=m[key];
 }
 return Object.freeze(out);
}
export async function measureLifecycle({encoder,decoder,Tensor,codec,signal,rounds=8,now=()=>performance.now(),sampleMemory=()=>process.memoryUsage()}){
 if(!Number.isInteger(rounds)||rounds<2||rounds>32)throw new RangeError('Lifecycle round budget');
 signal?.throwIfAborted();
 const initial=snapshot(sampleMemory),samples=[],baseline=[];let consistent=true,totalMs=0;
 for(let round=0;round<rounds;round++){
  signal?.throwIfAborted();const begin=now();let wordIndex=0;
  for(const word of WORDS){
   const text=await decodeWord({encoder,decoder,Tensor,codec,word,signal});
   if(round===0)baseline.push(text);else if(text!==baseline[wordIndex])consistent=false;
   wordIndex++;
  }
  const elapsedMs=now()-begin;
  if(!Number.isFinite(elapsedMs)||elapsedMs<0)throw new Error('Invalid elapsed time');
  totalMs+=elapsedMs;
  samples.push(Object.freeze({round:round+1,elapsedMs,memory:snapshot(sampleMemory)}));
 }
 return Object.freeze({rounds,wordCount:rounds*WORDS.length,consistent,meanWordMs:totalMs/(rounds*WORDS.length),initial,samples:Object.freeze(samples),baseline:Object.freeze(WORDS.map((word,i)=>Object.freeze({word,text:baseline[i]})))});
}
