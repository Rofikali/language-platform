// Operator-controlled, offline research execution only; no auto-install or network requests.
import {readFile,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
import {loadBundle,outsideRepo,parseJson,MODEL_REVISION} from './local-bundle.mjs';
import {decodeWord} from './decoder.mjs';
export const RUNTIME_VERSION='1.23.2'; // evaluation pin, not a production dependency or latest-version assertion
const WORDS=Object.freeze(['moi','axomiya','namaskar']);
function sameNames(actual,expected){return Array.isArray(actual)&&actual.length===expected.length&&[...actual].sort().join('|')===[...expected].sort().join('|');}
export async function runResearch(ort,bundle){
 if(!ort?.env?.wasm||!ort?.InferenceSession||typeof ort.Tensor!=='function')throw new Error('Invalid ONNX Runtime Web API');
 ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
 const opts={executionProviders:['wasm'],graphOptimizationLevel:'all'};
 let encoder,decoder;const begin=performance.now();
 try{
  encoder=await ort.InferenceSession.create(bundle.encoder,opts);
  decoder=await ort.InferenceSession.create(bundle.decoder,opts);
  if(!sameNames(encoder.inputNames,['src_tokens'])||!sameNames(encoder.outputNames,['encoder_out','encoder_padding_mask'])||!sameNames(decoder.inputNames,['prev_output_tokens','encoder_out','encoder_padding_mask'])||!sameNames(decoder.outputNames,['logits']))throw new Error('Unexpected ONNX session signature');
  const loadMs=performance.now()-begin,results=[];
  for(const word of WORDS){const t=performance.now();const text=await decodeWord({encoder,decoder,Tensor:ort.Tensor,codec:bundle.codec,word});results.push({word,text,elapsedMs:performance.now()-t});}
  return {revision:MODEL_REVISION,runtime:RUNTIME_VERSION,provider:'wasm',threads:1,sessionLoadMs:loadMs,results,note:'Fixed synthetic words, not language accuracy or browser/mobile validation'};
 }finally{try{await decoder?.release();}finally{await encoder?.release();}}
}
async function main(){
 const [bundleArg,runtimeArg,...extra]=process.argv.slice(2);
 if(!bundleArg||!runtimeArg||extra.length)throw new Error('Usage: pnpm model:xlit <external-bundle-dir> <external-reviewed-runtime-dir>');
 const root=fileURLToPath(new URL('../../',import.meta.url));
 const bundleDir=await outsideRepo(bundleArg,root),runtimeDir=await outsideRepo(runtimeArg,root);
 const manifestPath=join(bundleDir,'manifest.json');
 if((await stat(manifestPath)).size>65536)throw new Error('Manifest too large');
 const manifest=parseJson(await readFile(manifestPath));
 const bundle=await loadBundle(bundleDir,manifest);
 // Trust boundary: operator must review external package graph, generated frozen lock, audit and license before invoking.
 const require=createRequire(join(runtimeDir,'package.json'));
 const pkg=parseJson(await readFile(join(runtimeDir,'node_modules/onnxruntime-web/package.json')));
 if(pkg.name!=='onnxruntime-web'||pkg.version!==RUNTIME_VERSION)throw new Error('Unexpected research runtime version');
 if(!(await stat(join(runtimeDir,'pnpm-lock.yaml'))).isFile())throw new Error('Reviewed pnpm lockfile required');
 const mod=await import(pathToFileURL(require.resolve('onnxruntime-web/wasm')).href);
 const ort=mod.InferenceSession?mod:mod.default;
 console.log(JSON.stringify(await runResearch(ort,bundle),null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
