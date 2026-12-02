// Synthetic runtime only. Neither graph is a valid ONNX model.
import {BROWSER_MODEL_PINS,verifyFileSet} from './browser-bundle.mjs';
import {openRankedSession} from './session-pair.mjs';
import {createSessionEndpoint} from './persistent-worker.mjs';
const config={src_lang_token_idx:0,src_eos_idx:1,decoder_start_token_idx:2,tgt_pad_idx:0,tgt_unk_idx:1,tgt_eos_idx:2};
export async function fixtureBundle(){
 const values=[JSON.stringify(config),JSON.stringify(['<as>','</s>',...'abcdefghijklmnopqrstuvwxyz']),JSON.stringify(['<pad>','<unk>','</s>','ম','ই']),'synthetic encoder','synthetic decoder'];
 const files=values.map((x,i)=>new File([x],BROWSER_MODEL_PINS[i].name));
 const plan=await Promise.all(values.map(async(x,i)=>({name:files[i].name,bytes:files[i].size,sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),b=>b.toString(16).padStart(2,'0')).join('')})));
 return {files,plan};
}
export function fixtureRuntime({failCreate=false,failRelease=false,badSignature=false,failPredict=false}={}){
 let creates=0,words=0,releases=0;const live=new Set();
 class Tensor{constructor(type,data,dims){Object.assign(this,{type,data,dims});live.add(this);}dispose(){if(!live.delete(this))throw new Error('Duplicate tensor disposal');}}
 const encoder={inputNames:['src_tokens'],outputNames:['encoder_out','encoder_padding_mask'],async run(){words++;return {encoder_out:new Tensor('float32',new Float32Array(1),[1]),encoder_padding_mask:new Tensor('int64',new BigInt64Array(1),[1])};},async release(){releases++;}};
 const decoder={inputNames:['prev_output_tokens','encoder_out','encoder_padding_mask'],outputNames:badSignature?['invalid']:['logits'],async run({prev_output_tokens}){if(failPredict)throw new Error('Synthetic inference failure');const n=prev_output_tokens.data.length;const values=n===1?[-20,-20,-20,12,-20]:n===2?[-20,-20,-20,-20,12]:[-20,-20,12,-20,-20];return {logits:new Tensor('float32',Float32Array.from(values),[1,5])};},async release(){releases++;if(failRelease)throw new Error('Synthetic release failure');}};
 const ort={env:{wasm:{}},Tensor,InferenceSession:{async create(){creates++;if(creates===2&&failCreate)throw new Error('Synthetic creation failure');return creates===1?encoder:decoder;}}};
 return {ort,stats:()=>({creates,words,releases,live:live.size})};
}
export async function runBrowserSessionFixture(){
 const {files,plan}=await fixtureBundle();
 const corrupt=[...files];corrupt[4]=new File(['x'.repeat(plan[4].bytes)],plan[4].name);
 let refused=false;try{await verifyFileSet(corrupt,plan);}catch(e){refused=/SHA-256 mismatch/.test(e.message);}
 if(!refused)throw new Error('Corrupt fixture not refused');
 const f=fixtureRuntime();
 const receive=createSessionEndpoint(async()=>openRankedSession(f.ort,await verifyFileSet(files,plan),{width:1,maxSteps:3}));
 const msg=(id,kind)=>({version:1,id,kind});
 if((await receive(msg(1,'open'))).kind!=='ready')throw new Error('Open failed');
 for(const id of [2,3]){
  const result=await receive({...msg(id,'predict'),word:'moi'});
  if(result.prediction?.candidates[0]?.text!=='মই')throw new Error('Synthetic prediction failed');
 }
 if((await receive(msg(4,'close'))).kind!=='closed')throw new Error('Close failed');
 const stats=f.stats();if(stats.creates!==2||stats.words!==2||stats.releases!==2||stats.live!==0)throw new Error('Synthetic lifecycle mismatch');
 return {...stats,corruptRefused:true};
}
