import {performance} from 'node:perf_hooks';import os from 'node:os';import {jsRms,createWasmRms,wasmBytes,MAX_SAMPLES} from './audio-energy.mjs';
const sample=Float32Array.from({length:MAX_SAMPLES},(_,i)=>Math.sin(i*0.031)*0.75);
const start=performance.now();const wasm=createWasmRms();const coldMs=performance.now()-start;
function measure(fn){for(let i=0;i<30;i++)fn(sample);const times=[];for(let i=0;i<100;i++){const t=performance.now();fn(sample);times.push(performance.now()-t);}times.sort((a,b)=>a-b);return {p50Ms:times[49],p95Ms:times[94]};}
console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,cpu:os.cpus()[0]?.model,samples:sample.length,wasmBytes:wasmBytes.length,linearMemoryBytes:65536,coldCompileMs:coldMs,js:measure(jsRms),wasm:measure(wasm),note:'Synthetic Node-only RMS experiment including validation and copy. No speed assertion.'},null,2));
