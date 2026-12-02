import test from 'node:test';
import assert from 'node:assert/strict';
import {createCodec} from '../research/xlit/decoder.mjs';
import {measureLifecycle} from '../research/xlit/lifecycle.mjs';
import {withResearchSessions,runResearch,runLifecycle,runComparison} from '../research/xlit/run-local.mjs';
const codec=createCodec({src_lang_token_idx:0,src_eos_idx:1,decoder_start_token_idx:2,tgt_pad_idx:0,tgt_unk_idx:1,tgt_eos_idx:2},['<as>','</s>',...'abcdefghijklmnopqrstuvwxyz'],['<pad>','<unk>','</s>','ক','খ']);
function fixture({failDecoderCreate=false,failDecoderRelease=false,change=false}={}){
 const live=new Set(),released=[];let words=0,creates=0;
 class Tensor{constructor(type,data,dims){Object.assign(this,{type,data,dims});live.add(this);}dispose(){assert.ok(live.delete(this));}}
 const encoder={inputNames:['src_tokens'],outputNames:['encoder_out','encoder_padding_mask'],async run(){words++;return {encoder_out:new Tensor('float32',new Float32Array(1),[1]),encoder_padding_mask:new Tensor('int64',new BigInt64Array(1),[1])};},async release(){released.push('encoder');}};
 const decoder={inputNames:['prev_output_tokens','encoder_out','encoder_padding_mask'],outputNames:['logits'],async run({prev_output_tokens}){const a=prev_output_tokens.data.length===1?(change&&words>3?[-20,-20,-20,-20,12]:[-20,-20,-20,12,-20]):[-20,-20,12,-20,-20];return {logits:new Tensor('float32',Float32Array.from(a),[1,5])};},async release(){released.push('decoder');if(failDecoderRelease)throw new Error('release failure');}};
 const ort={env:{wasm:{}},Tensor,InferenceSession:{async create(){creates++;if(creates===2&&failDecoderCreate)throw new Error('create failure');return creates===1?encoder:decoder;}}};
 const bundle={encoder:new Uint8Array(1),decoder:new Uint8Array(1),codec};
 return {ort,bundle,live,released,args:{encoder,decoder,Tensor,codec},get words(){return words;},get creates(){return creates;}};
}
const memory=()=>({rss:10,heapUsed:2,external:3,arrayBuffers:1});
test('lifecycle bounded repeated inference detects changing output and releases tensors',async()=>{
 const f=fixture({change:true});let n=0;
 const result=await measureLifecycle({...f.args,rounds:2,now:()=>++n,sampleMemory:memory});
 assert.equal(result.wordCount,6);assert.equal(result.consistent,false);assert.equal(result.samples.length,2);assert.equal(result.meanWordMs,1/3);assert.equal(f.live.size,0);
});
test('lifecycle validates budget, memory and cancellation before executing',async()=>{
 const f=fixture();
 await assert.rejects(measureLifecycle({...f.args,rounds:33,sampleMemory:memory}),/budget/);
 await assert.rejects(measureLifecycle({...f.args,sampleMemory:()=>({rss:NaN})}),/memory/);
 const c=new AbortController();c.abort();await assert.rejects(measureLifecycle({...f.args,signal:c.signal,sampleMemory:memory}));
 assert.equal(f.words,0);assert.equal(f.live.size,0);
});
test('shared sessions preserve original smoke and release both sessions',async()=>{
 const f=fixture();const result=await runResearch(f.ort,f.bundle);
 assert.equal(result.results.length,3);assert.deepEqual(f.released,['decoder','encoder']);assert.equal(f.live.size,0);assert.equal(f.ort.env.wasm.numThreads,1);
});
test('lifecycle reuses one session pair and measures before load and after release',async()=>{
 const f=fixture();let samples=0;
 const result=await runLifecycle(f.ort,f.bundle,{rounds:2,sampleMemory:()=>{samples++;return memory();}});
 assert.equal(f.creates,2);assert.equal(f.words,6);assert.equal(result.lifecycle.consistent,true);assert.equal(samples,5);assert.deepEqual(f.released,['decoder','encoder']);assert.equal(f.live.size,0);
});
test('shared sessions release encoder on partial initialization and decoder release failure',async()=>{
 for(const opts of [{failDecoderCreate:true},{failDecoderRelease:true}]){
  const f=fixture(opts);await assert.rejects(withResearchSessions(f.ort,f.bundle,async()=>1),/failure/);
  assert.deepEqual(f.released,opts.failDecoderCreate?['encoder']:['decoder','encoder']);
 }
});
test('comparison mode uses one session pair and labels draft evidence',async()=>{
 const f=fixture();const result=await runComparison(f.ort,f.bundle,{width:1,maxSteps:2});
 assert.equal(result.comparison.referenceStatus,'agent-draft-unreviewed');assert.equal(result.comparison.evaluationRows,61);assert.equal(f.creates,2);assert.deepEqual(f.released,['decoder','encoder']);assert.equal(f.live.size,0);
});
