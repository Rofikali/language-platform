import {withOwnedResources,disposeOwned} from './ownership.mjs';
// Original adapter based on the documented IndicXlit tensor contract.
// Research only. Sessions and Tensor constructor supplied by a locally reviewed runtime.
const MAX_VOCAB=65536, MAX_WORD=32, MAX_STEPS=40;
const configKeys=['src_lang_token_idx','src_eos_idx','decoder_start_token_idx','tgt_pad_idx','tgt_unk_idx','tgt_eos_idx'];
function requireIndex(i,size,key){if(!Number.isInteger(i)||i<0||i>=size)throw new RangeError('Invalid '+key);return i;}
function validateVocab(v){if(!Array.isArray(v)||v.length===0||v.length>MAX_VOCAB||v.some(t=>typeof t!=='string'||!t.length||t.length>128)||new Set(v).size!==v.length)throw new Error('Invalid index-ordered vocabulary');return [...v];}
export function createCodec(config,source,target){
 const src=validateVocab(source),tgt=validateVocab(target);const ids=new Map(src.map((t,i)=>[t,i]));const c={};
 for(const key of configKeys)c[key]=requireIndex(config?.[key],key.startsWith('src_')?src.length:tgt.length,key);
 if(new Set([c.tgt_pad_idx,c.tgt_unk_idx,c.tgt_eos_idx]).size!==3||c.src_lang_token_idx===c.src_eos_idx||c.decoder_start_token_idx===c.tgt_pad_idx||c.decoder_start_token_idx===c.tgt_unk_idx)throw new Error('Conflicting special tokens');
 return Object.freeze({config:Object.freeze(c),target:Object.freeze(tgt),encode(word){
  if(typeof word!=='string'||!new RegExp('^[A-Za-z]{1,'+MAX_WORD+'}$').test(word))throw new Error('Expected one bounded Roman word');
  const tokens=Array.from(word.toLowerCase(),ch=>{const id=ids.get(ch);if(id===undefined||id===c.src_lang_token_idx||id===c.src_eos_idx)throw new Error('Unsupported source character');return id;});
  return [c.src_lang_token_idx,...tokens,c.src_eos_idx];
 }});
}
function select(logits,codec){
 const {target,config:c}=codec;
 if(!logits||logits.type!=='float32'||!(logits.data instanceof Float32Array)||logits.data.length!==target.length||!Array.isArray(logits.dims)||logits.dims.length!==2||logits.dims[0]!==1||logits.dims[1]!==target.length)throw new Error('Unexpected decoder logits');
 let best=-1,value=-Infinity;for(let i=0;i<logits.data.length;i++){const x=logits.data[i];if(!Number.isFinite(x))throw new Error('Nonfinite logits');if(i===c.tgt_pad_idx||i===c.tgt_unk_idx||(i===c.decoder_start_token_idx&&i!==c.tgt_eos_idx))continue;if(x>value){value=x;best=i;}}
 if(best<0)throw new Error('No valid candidate');return best;
}
export async function decodeWord({encoder,decoder,Tensor,codec,word,signal,maxSteps=MAX_STEPS}){
 if(!Number.isInteger(maxSteps)||maxSteps<1||maxSteps>MAX_STEPS)throw new RangeError('Decode step budget');
 const check=()=>signal?.throwIfAborted();check();
 const tensor=ids=>new Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]);
 const input=tensor(codec.encode(word));let encoded;
 return withOwnedResources(async()=>{
  encoded=await encoder.run({src_tokens:input});check();
  if(!encoded?.encoder_out||!encoded?.encoder_padding_mask)throw new Error('Unexpected encoder outputs');
  const c=codec.config,prev=[c.decoder_start_token_idx],out=[];
  for(let step=0;step<maxSteps;step++){
   check();const prefix=tensor(prev);let result,n;
   await withOwnedResources(async()=>{result=await decoder.run({prev_output_tokens:prefix,encoder_out:encoded.encoder_out,encoder_padding_mask:encoded.encoder_padding_mask});check();n=select(result?.logits,codec);},errors=>disposeOwned([prefix,...Object.values(result||{})].filter(t=>t!==input&&!Object.values(encoded).includes(t)),errors));
   if(n===c.tgt_eos_idx){if(!out.length)throw new Error('Empty candidate');return out.join('');}
   const token=codec.target[n];if(!/^[\u0980-\u09FF\u200C\u200D]+$/u.test(token))throw new Error('Unexpected non-Assamese-script or special output token');
   out.push(token);prev.push(n);
  }
  throw new Error('Decoder did not terminate within budget');
 },errors=>disposeOwned([input,...Object.values(encoded||{})],errors));
}
