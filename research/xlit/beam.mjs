import {withOwnedResources,disposeOwned} from './ownership.mjs';
// Original research-only bounded beam search. Injected reviewed sessions; no runtime import.
// Full-vocabulary log-softmax, raw cumulative log probability, deterministic token-ID ties.
const MAX_WIDTH=5,MAX_STEPS=40,MAX_UNITS=128;
const tokenOrder=(a,b)=>{for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]-b[i];return a.length-b.length;};
const order=(a,b)=>b.logProbability-a.logProbability||tokenOrder(a.ids,b.ids);
function keep(list,item,width){list.push(item);list.sort(order);if(list.length>width)list.pop();}
function choices(logits,codec,prefix,width){
 const {target,config:c}=codec;
 if(!logits||logits.type!=='float32'||!(logits.data instanceof Float32Array)||logits.data.length!==target.length||!Array.isArray(logits.dims)||logits.dims.length!==2||logits.dims[0]!==1||logits.dims[1]!==target.length)throw new Error('Unexpected decoder logits');
 let max=-Infinity;for(const x of logits.data){if(!Number.isFinite(x))throw new Error('Nonfinite logits');max=Math.max(max,x);}
 let sum=0;for(const x of logits.data)sum+=Math.exp(x-max);
 const normalizer=Math.log(sum),next=[];let end=null;
 for(let id=0;id<target.length;id++){
  if(id===c.tgt_pad_idx||id===c.tgt_unk_idx||(id===c.decoder_start_token_idx&&id!==c.tgt_eos_idx))continue;
  const logProbability=prefix.logProbability+(logits.data[id]-max)-normalizer;
  if(id===c.tgt_eos_idx){if(prefix.text&&/\p{Script=Bengali}$/u.test(prefix.text))end={...prefix,ids:[...prefix.ids,id],logProbability};continue;}
  // A full per-prefix list cannot admit a strictly worse score (IDs scanned ascending).
  if(next.length===width&&logProbability<next.at(-1).logProbability)continue;
  const token=target[id];
  if(!/^[\p{Script=Bengali}\u200c\u200d]+$/u.test(token))continue;
  const text=prefix.text+token;
  if(text.length>MAX_UNITS||!/^(?:\p{Script=Bengali}+(?:[\u200c\u200d]\p{Script=Bengali}+)*)[\u200c\u200d]?$/u.test(text))continue;
  // Retain only the best width token extensions for this prefix before global pruning.
  keep(next,{ids:[...prefix.ids,id],text,logProbability},width);
 }
 return {next,end};
}
export async function decodeRanked({encoder,decoder,Tensor,codec,word,signal,width=3,maxSteps=MAX_STEPS}){
 if(!Number.isInteger(width)||width<1||width>MAX_WIDTH||!Number.isInteger(maxSteps)||maxSteps<1||maxSteps>MAX_STEPS)throw new RangeError('Beam budget');
 const check=()=>signal?.throwIfAborted();check();
 const tensor=ids=>new Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]);
 const input=tensor(codec.encode(word));let encoded,calls=0;
 return withOwnedResources(async()=>{
  encoded=await encoder.run({src_tokens:input});check();
  if(!encoded?.encoder_out||!encoded?.encoder_padding_mask)throw new Error('Unexpected encoder outputs');
  let active=[{ids:[codec.config.decoder_start_token_idx],text:'',logProbability:0}],completed=[];
  for(let step=0;step<maxSteps&&active.length;step++){
   const next=[];
   for(const prefix of active){
    check();const tokens=tensor(prefix.ids);let result,expansion;
    await withOwnedResources(async()=>{calls++;result=await decoder.run({prev_output_tokens:tokens,encoder_out:encoded.encoder_out,encoder_padding_mask:encoded.encoder_padding_mask});check();expansion=choices(result?.logits,codec,prefix,width);},errors=>disposeOwned([tokens,...Object.values(result||{})].filter(t=>t!==input&&!Object.values(encoded).includes(t)),errors));
    for(const item of expansion.next)keep(next,item,width);
    const item=expansion.end;if(item){const duplicate=completed.findIndex(x=>x.text===item.text);if(duplicate<0)keep(completed,item,width);else if(order(item,completed[duplicate])<0){completed.splice(duplicate,1);keep(completed,item,width);}}
   }
   active=next;
   // Any future token adds a nonpositive log probability; stop only on strict inequality.
   if(completed.length===width&&active.every(p=>p.logProbability<completed.at(-1).logProbability))break;
  }
  if(!completed.length)throw new Error('No terminated nonempty beam candidate');
  return Object.freeze({candidates:Object.freeze(completed.map(({text,logProbability})=>Object.freeze({text,logProbability}))),decoderCalls:calls,budgetLimited:active.length>0&&!(completed.length===width&&active.every(p=>p.logProbability<completed.at(-1).logProbability))});
 },errors=>disposeOwned([input,...Object.values(encoded||{})],errors));
}
