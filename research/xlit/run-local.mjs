// Operator-controlled, offline research execution only; no auto-install or network requests.
import {realpath,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join,relative,isAbsolute,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
import {loadBundle,outsideRepo,parseJson,readBounded,MODEL_REVISION} from './local-bundle.mjs';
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
function within(root,path){
 const rel=relative(root,path);
 return rel!==''&&!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep);
}
export async function inspectRuntime(directory){
 const root=await realpath(directory);
 // pnpm's package symlink is allowed only when its resolved target stays in the reviewed directory.
 const pkgRoot=await realpath(join(root,'node_modules/onnxruntime-web'));
 if(!within(root,pkgRoot)||!(await stat(pkgRoot)).isDirectory())throw new Error('Runtime package escapes reviewed directory');
 const pkg=parseJson(await readBounded(join(pkgRoot,'package.json'),65536));
 if(pkg.name!=='onnxruntime-web'||pkg.version!==RUNTIME_VERSION)throw new Error('Unexpected research runtime version');
 const lock=await readBounded(join(root,'pnpm-lock.yaml'),4*1024*1024);
 const require=createRequire(join(root,'package.json'));
 const entry=await realpath(require.resolve('onnxruntime-web/wasm'));
 if(!within(pkgRoot,entry))throw new Error('Runtime entry escapes reviewed package');
 if(!(await stat(entry)).isFile())throw new Error('Runtime entry is not regular');
 return Object.freeze({entry,lockSha256:createHash('sha256').update(lock).digest('hex')});
}
async function main(){
 const [bundleArg,runtimeArg,...extra]=process.argv.slice(2);
 if(!bundleArg||!runtimeArg||extra.length)throw new Error('Usage: pnpm model:xlit <external-bundle-dir> <external-reviewed-runtime-dir>');
 const root=fileURLToPath(new URL('../../',import.meta.url));
 const bundleDir=await outsideRepo(bundleArg,root),runtimeDir=await outsideRepo(runtimeArg,root);
 const manifest=parseJson(await readBounded(join(bundleDir,'manifest.json'),65536));
 // Inspect the reviewed external runtime before graph allocation. This is not a sandbox
 // or an attestation of the dependency graph; the operator must keep the directory immutable.
 const runtime=await inspectRuntime(runtimeDir);
 const bundle=await loadBundle(bundleDir,manifest);
 const mod=await import(pathToFileURL(runtime.entry).href);
 const ort=mod.InferenceSession?mod:mod.default;
 console.log(JSON.stringify({...await runResearch(ort,bundle),runtimeLockSha256:runtime.lockSha256},null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
