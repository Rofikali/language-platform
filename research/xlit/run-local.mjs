// Operator-controlled, offline research execution only; no auto-install or network requests.
import {realpath,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join,relative,isAbsolute,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
import {loadBundle,outsideRepo,parseJson,readBounded,MODEL_REVISION} from './local-bundle.mjs';
import {decodeWord} from './decoder.mjs';
import {withOwnedResources,releaseSessions} from './ownership.mjs';
import {compareDraft} from './compare-draft.mjs';
import {measureLifecycle} from './lifecycle.mjs';
export const RUNTIME_VERSION='1.23.2'; // evaluation pin, not a production dependency or latest-version assertion
const WORDS=Object.freeze(['moi','axomiya','namaskar']);
function sameNames(actual,expected){return Array.isArray(actual)&&actual.length===expected.length&&[...actual].sort().join('|')===[...expected].sort().join('|');}
export async function withResearchSessions(ort,bundle,task){
 if(!ort?.env?.wasm||!ort?.InferenceSession||typeof ort.Tensor!=='function')throw new Error('Invalid ONNX Runtime Web API');
 ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
 const opts={executionProviders:['wasm'],graphOptimizationLevel:'all'};
 let encoder,decoder;const begin=performance.now();
 return withOwnedResources(async()=>{
  encoder=await ort.InferenceSession.create(bundle.encoder,opts);
  decoder=await ort.InferenceSession.create(bundle.decoder,opts);
  if(!sameNames(encoder.inputNames,['src_tokens'])||!sameNames(encoder.outputNames,['encoder_out','encoder_padding_mask'])||!sameNames(decoder.inputNames,['prev_output_tokens','encoder_out','encoder_padding_mask'])||!sameNames(decoder.outputNames,['logits']))throw new Error('Unexpected ONNX session signature');
  return await task({encoder,decoder,Tensor:ort.Tensor,codec:bundle.codec,sessionLoadMs:performance.now()-begin});
 },errors=>releaseSessions([decoder,encoder],errors));
}
const identity=()=>({revision:MODEL_REVISION,runtime:RUNTIME_VERSION,provider:'wasm',threads:1});
export async function runResearch(ort,bundle){
 return withResearchSessions(ort,bundle,async({sessionLoadMs,...args})=>{
  const results=[];for(const word of WORDS){const t=performance.now();const text=await decodeWord({...args,word});results.push({word,text,elapsedMs:performance.now()-t});}
  return {...identity(),sessionLoadMs,results,note:'Fixed synthetic words, not language accuracy or browser/mobile validation'};
 });
}
export async function runComparison(ort,bundle,options={}){
 return withResearchSessions(ort,bundle,async({sessionLoadMs,...args})=>({...identity(),sessionLoadMs,comparison:await compareDraft({...options,...args}),note:'Unreviewed draft reference comparison, not production accuracy'}));
}
export async function runLifecycle(ort,bundle,options={}){
 const sampleMemory=options.sampleMemory??(()=>process.memoryUsage());
 const beforeLoad=sampleMemory();
 const result=await withResearchSessions(ort,bundle,async({sessionLoadMs,...args})=>({...identity(),sessionLoadMs,lifecycle:await measureLifecycle({...options,...args,sampleMemory})}));
 return {...result,beforeLoad,afterRelease:sampleMemory(),note:'Memory snapshots in bytes; no GC, leak, device or whole-process bound claim'};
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
 const [bundleArg,runtimeArg,mode,...extra]=process.argv.slice(2);
 if(process.env.CI)throw new Error('Actual local model execution is prohibited in CI');
 if(!bundleArg||!runtimeArg||extra.length||(mode!==undefined&&!['--compare','--lifecycle'].includes(mode)))throw new Error('Usage: pnpm model:xlit <external-bundle-dir> <external-reviewed-runtime-dir> [--compare|--lifecycle]');
 const root=fileURLToPath(new URL('../../',import.meta.url));
 const bundleDir=await outsideRepo(bundleArg,root),runtimeDir=await outsideRepo(runtimeArg,root);
 const manifest=parseJson(await readBounded(join(bundleDir,'manifest.json'),65536));
 // Inspect the reviewed external runtime before graph allocation. This is not a sandbox
 // or an attestation of the dependency graph; the operator must keep the directory immutable.
 const runtime=await inspectRuntime(runtimeDir);
 const bundle=await loadBundle(bundleDir,manifest);
 const mod=await import(pathToFileURL(runtime.entry).href);
 const ort=mod.InferenceSession?mod:mod.default;
 const run=mode==='--compare'?runComparison:mode==='--lifecycle'?runLifecycle:runResearch;
 console.log(JSON.stringify({...await run(ort,bundle),runtimeLockSha256:runtime.lockSha256},null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
