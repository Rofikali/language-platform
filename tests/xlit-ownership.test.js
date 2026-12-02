import test from 'node:test';
import assert from 'node:assert/strict';
import {withOwnedResources,disposeOwned,releaseSessions} from '../research/xlit/ownership.mjs';
import {createCodec,decodeWord} from '../research/xlit/decoder.mjs';
import {decodeRanked} from '../research/xlit/beam.mjs';
const primary=new Error('operation'),first=new Error('first cleanup'),second=new Error('second cleanup');
test('cleanup attempts distinct resources and preserves primary and secondary errors',async()=>{
 const attempted=[];const a={dispose(){attempted.push('a');throw first;}},b={async dispose(){attempted.push('b');throw second;}},c={dispose(){attempted.push('c');}};
 await assert.rejects(withOwnedResources(async()=>{throw primary;},errors=>disposeOwned([a,b,a,c],errors)),e=>e instanceof AggregateError&&e.cause===primary&&e.errors[0]===primary&&e.errors[1]===first&&e.errors[2]===second);
 assert.deepEqual(attempted,['a','b','c']);
});
test('successful task still rejects cleanup failures and deduplicates sessions',async()=>{
 const calls=[];const a={release(){calls.push('a');throw first;}},b={async release(){calls.push('b');}};
 await assert.rejects(withOwnedResources(async()=>42,errors=>releaseSessions([a,b,a],errors)),e=>e===first);
 assert.deepEqual(calls,['a','b']);
 assert.equal(await withOwnedResources(async()=>42,errors=>disposeOwned([],errors)),42);
});
const codec=createCodec({src_lang_token_idx:0,src_eos_idx:1,decoder_start_token_idx:2,tgt_pad_idx:0,tgt_unk_idx:1,tgt_eos_idx:2},['<as>','</s>','a'],['<pad>','<unk>','</s>','ক']);
function fixture({failLogits=false,nonfinite=false}={}){
 const live=new Set(),disposed=[];let id=0;
 class Tensor{constructor(type,data,dims){Object.assign(this,{type,data,dims,id:++id});live.add(this);}dispose(){assert.ok(live.delete(this),'double disposal');disposed.push(this.id);if(failLogits&&this.type==='float32'&&this.dims.length===2)throw first;}}
 const encoder={async run(){return {encoder_out:new Tensor('float32',new Float32Array(1),[1]),encoder_padding_mask:new Tensor('int64',new BigInt64Array(1),[1])};}};
 const decoder={async run({prev_output_tokens,encoder_out}){const data=prev_output_tokens.data.length===1?[-20,-20,-20,12]:[-20,-20,12,-20];if(nonfinite)data[0]=NaN;return {logits:new Tensor('float32',Float32Array.from(data),[1,4]),borrowed:encoder_out};}};
 return {args:{encoder,decoder,Tensor,codec,word:'a',maxSteps:2},live,disposed};
}
for(const [label,decode] of [['greedy',decodeWord],['ranked',decodeRanked]]){
 test(label+' retains borrowed encoder output until outer disposal',async()=>{const f=fixture();await decode(f.args);assert.equal(f.live.size,0);assert.equal(new Set(f.disposed).size,f.disposed.length);});
 test(label+' attempts outer cleanup after step disposal failure',async()=>{const f=fixture({failLogits:true});await assert.rejects(decode(f.args),e=>e===first);assert.equal(f.live.size,0);});
 test(label+' preserves invalid logits error and cleanup failure',async()=>{const f=fixture({failLogits:true,nonfinite:true});await assert.rejects(decode(f.args),e=>e instanceof AggregateError&&/Nonfinite/.test(e.cause.message)&&e.errors[1]===first);assert.equal(f.live.size,0);});
}
