// Runtime-neutral session ownership shared by private Node and browser research.
// Runtime object and model bytes are trusted reviewed inputs, not authenticated by this adapter.
import {withOwnedResources,releaseSessions} from './ownership.mjs';
import {decodeRanked} from './beam.mjs';
import {wordKey} from './worker-protocol.mjs';
function sameNames(actual,expected){return Array.isArray(actual)&&actual.length===expected.length&&expected.every(name=>actual.includes(name));}
export async function openSessionPair(ort,bundle,{signal}={}){
 signal?.throwIfAborted();
 if(!ort?.env?.wasm||typeof ort?.InferenceSession?.create!=='function'||typeof ort.Tensor!=='function')throw new Error('Invalid ONNX Runtime Web API');
 if(!(bundle?.encoder instanceof Uint8Array)||!bundle.encoder.length||!(bundle.decoder instanceof Uint8Array)||!bundle.decoder.length||typeof bundle.codec?.encode!=='function')throw new Error('Invalid research bundle');
 ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
 const opts={executionProviders:['wasm'],graphOptimizationLevel:'all'};
 let encoder,decoder,admitted=false,closing;
 const begin=performance.now();
 return withOwnedResources(async()=>{
  encoder=await ort.InferenceSession.create(bundle.encoder,opts);signal?.throwIfAborted();
  decoder=await ort.InferenceSession.create(bundle.decoder,opts);signal?.throwIfAborted();
  if(!sameNames(encoder?.inputNames,['src_tokens'])||!sameNames(encoder?.outputNames,['encoder_out','encoder_padding_mask'])||!sameNames(decoder?.inputNames,['prev_output_tokens','encoder_out','encoder_padding_mask'])||!sameNames(decoder?.outputNames,['logits'])||typeof encoder.run!=='function'||typeof decoder.run!=='function'||typeof encoder.release!=='function'||typeof decoder.release!=='function')throw new Error('Unexpected ONNX session signature');
  const close=()=>closing??=(withOwnedResources(async()=>{},async errors=>{try{await releaseSessions([decoder,encoder],errors);}finally{encoder=null;decoder=null;}}));
  const pair=Object.freeze({args:Object.freeze({encoder,decoder,Tensor:ort.Tensor,codec:bundle.codec}),sessionLoadMs:performance.now()-begin,close});
  admitted=true;return pair;
 },errors=>admitted?undefined:releaseSessions([decoder,encoder],errors));
}
export async function openRankedSession(ort,bundle,{width=3,maxSteps=40,signal}={}){
 if(!Number.isInteger(width)||width<1||width>5||!Number.isInteger(maxSteps)||maxSteps<1||maxSteps>40)throw new Error('Invalid decoder budget');
 let pair=await openSessionPair(ort,bundle,{signal}),state='ready',closing;
 return Object.freeze({async predict(word,{signal:predictionSignal}={}){
  if(state!=='ready')throw new Error('Session not ready: '+state);
  const key=wordKey(word);predictionSignal?.throwIfAborted();state='predicting';
  try{const result=await decodeRanked({...pair.args,word:key,width,maxSteps,signal:predictionSignal});state='ready';return result;}
  catch(error){state='failed';throw error;}
 },close(){
  if(state==='predicting')return Promise.reject(new Error('Session inference active'));
  if(closing)return closing;
  state='closing';closing=pair.close().then(()=>{state='closed';},error=>{state='failed';throw error;}).finally(()=>{pair=null;});return closing;
 },state:()=>state});
}
