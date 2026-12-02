import test from 'node:test';
import assert from 'node:assert/strict';
import {createCodec,decodeWord} from '../research/xlit/decoder.mjs';
import {decodeRanked} from '../research/xlit/beam.mjs';
import {DRAFT_REFERENCES} from '../research/xlit/draft-references.mjs';
import {compareDraft} from '../research/xlit/compare-draft.mjs';
import {scoreRows} from '../research/xlit/score.mjs';
const codec=createCodec({src_lang_token_idx:0,src_eos_idx:1,decoder_start_token_idx:2,tgt_pad_idx:0,tgt_unk_idx:1,tgt_eos_idx:2},['<as>','</s>','a'],['<pad>','<unk>','</s>','ক','খ','গ','x']);
function fixture(fn){
 const live=new Set();let calls=0;
 class Tensor{constructor(type,data,dims){Object.assign(this,{type,data,dims});live.add(this);}dispose(){assert.ok(live.delete(this),'double disposal');}}
 const encoder={async run(){return {encoder_out:new Tensor('float32',new Float32Array(1),[1]),encoder_padding_mask:new Tensor('int64',new BigInt64Array(1),[1])};}};
 const decoder={async run({prev_output_tokens}){calls++;return {logits:new Tensor('float32',Float32Array.from(fn(Array.from(prev_output_tokens.data,Number))),[1,7])};}};
 return {args:{encoder,decoder,Tensor,codec,word:'a'},live,get calls(){return calls;}};
}
test('beam finds a better complete sequence than greedy on a controlled tree',async()=>{
 const f=fixture(p=>p.length===1?[-20,-20,-20,2,1.9,-20,-20]:p[1]===3&&p.length===2?[-20,-20,0,0,0,0,-20]:[-20,-20,12,-20,-20,-20,-20]);
 assert.equal(await decodeWord({...f.args,maxSteps:4}),'ক');
 const b=await decodeRanked({...f.args,width:3,maxSteps:4});
 assert.equal(b.candidates[0].text,'খ');assert.ok(b.candidates[0].logProbability>b.candidates[1].logProbability);assert.ok(b.decoderCalls<=12);assert.equal(f.live.size,0);
});
test('ranked decoding deterministic tie order, filters invalid tokens and counts full softmax mass',async()=>{
 const f=fixture(p=>p.length===1?[-20,-20,99,2,2,-20,3]:[-20,-20,10,-20,-20,-20,-20]);
 const b=await decodeRanked({...f.args,width:2,maxSteps:2});
 assert.deepEqual(b.candidates.map(x=>x.text),['ক','খ']);assert.ok(b.candidates[0].logProbability<-90);assert.equal(f.live.size,0);
});
test('beam rejects nonfinite logits, invalid budgets and pre-abort; disposes all owned tensors',async()=>{
 const f=fixture(()=>[0,0,0,NaN,0,0,0]);
 await assert.rejects(decodeRanked(f.args),/Nonfinite/);assert.equal(f.live.size,0);
 await assert.rejects(decodeRanked({...f.args,width:6}),/budget/);
 const c=new AbortController();c.abort();await assert.rejects(decodeRanked({...f.args,signal:c.signal}));assert.equal(f.live.size,0);
});
test('beam budget refusal on no terminating path',async()=>{
 const f=fixture(()=>[0,0,0,1,2,3,0]);
 await assert.rejects(decodeRanked({...f.args,maxSteps:1}),/No terminated/);assert.equal(f.calls,1);assert.equal(f.live.size,0);
});
test('draft reference inventory is bounded, distinct and diagnostic split explicit',()=>{
 assert.equal(DRAFT_REFERENCES.length,64);assert.equal(DRAFT_REFERENCES.filter(x=>x.split==='diagnostic').length,3);
 const score=scoreRows(DRAFT_REFERENCES.map(x=>({...x,candidates:x.references})));
 assert.equal(score.top1,1);assert.equal(score.cer,0);assert.ok(Object.isFrozen(DRAFT_REFERENCES[0].references));
});

test('draft comparison uses both algorithms, excludes diagnostics and disposes tensors',async()=>{
 const f=fixture(p=>p.length===1?[-20,-20,-20,12,-20,-20,-20]:[-20,-20,12,-20,-20,-20,-20]);
 const all=createCodec({src_lang_token_idx:0,src_eos_idx:1,decoder_start_token_idx:2,tgt_pad_idx:0,tgt_unk_idx:1,tgt_eos_idx:2},['<as>','</s>',...'abcdefghijklmnopqrstuvwxyz'],codec.target);
 let tick=0;const result=await compareDraft({...f.args,codec:all,width:1,maxSteps:2,now:()=>++tick});
 assert.equal(result.referenceStatus,'agent-draft-unreviewed');assert.equal(result.diagnosticRows,3);assert.equal(result.evaluationRows,61);assert.equal(result.greedy.rows,61);assert.equal(result.ranked.rows,61);assert.equal(result.rows.length,64);assert.ok(result.rows.every(x=>x.greedy==='ক'&&x.ranked[0]==='ক'&&x.greedyMs===1&&x.rankedMs===1));assert.equal(f.live.size,0);
});
test('abort during decoder execution releases result and encoder tensors',async()=>{
 const controller=new AbortController();const f=fixture(()=>{controller.abort();return [-20,-20,0,1,2,3,0];});
 await assert.rejects(decodeRanked({...f.args,signal:controller.signal}));assert.equal(f.live.size,0);
});
