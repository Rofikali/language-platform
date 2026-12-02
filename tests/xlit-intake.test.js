import test from 'node:test';import assert from 'node:assert/strict';
import {readFile,mkdtemp,writeFile,rm,symlink,mkdir} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import {createHash} from 'node:crypto';
import {planBundle,readVerified,readBounded,parseJson,loadBundle,outsideRepo,MODEL_FILES,MODEL_REVISION} from '../research/xlit/local-bundle.mjs';
import {runResearch,inspectRuntime,RUNTIME_VERSION} from '../research/xlit/run-local.mjs';
const register=JSON.parse(await readFile('research/models/candidates.json','utf8')),c=register.candidates.find(x=>x.id==='assamese-xlit');
const cfg={src_lang_token_idx:0,src_eos_idx:1,decoder_start_token_idx:2,tgt_pad_idx:0,tgt_unk_idx:1,tgt_eos_idx:2};
const source=['__as__','</s>',...Array.from('abcdefghijklmnopqrstuvwxyz')],target=['<pad>','<unk>','</s>','ম','ই'];
const jsons={'model_config.json':cfg,'src_vocab.json':source,'tgt_vocab.json':target};
const manifest=()=>({schema:1,repo:c.repo,revision:c.revision,files:Object.fromEntries(MODEL_FILES.map(name=>[name,{bytes:[...c.artifacts,...c.metadata].find(a=>a.path===name)?.bytes||1,sha256:[...c.artifacts,...c.metadata].find(a=>a.path===name)?.sha256||'a'.repeat(64)}]))});
test('strict five-file manifest, immutable revision and pinned weight hashes',()=>{assert.equal(planBundle(manifest()).length,5);assert.equal(MODEL_REVISION,c.revision);for(const change of [m=>m.revision='main',m=>delete m.files['src_vocab.json'],m=>m.files['extra.bin']={bytes:1,sha256:'a'.repeat(64)},m=>m.files['encoder.int8.onnx'].sha256='b'.repeat(64),m=>m.files['tgt_vocab.json'].bytes=1024*1024+1]){const m=manifest();change(m);assert.throws(()=>planBundle(m));}});
test('descriptor reader hashes exact returned bytes and refuses size, digest and symlink mismatch',async()=>{const d=await mkdtemp(join(tmpdir(),'xlit-bundle-'));try{const p=join(d,'a'),data=Buffer.from('abc'),spec={bytes:3,limit:3,sha256:createHash('sha256').update(data).digest('hex')};await writeFile(p,data);assert.deepEqual(await readVerified(p,spec),Uint8Array.from(data));await assert.rejects(readVerified(p,{...spec,bytes:2}));await assert.rejects(readVerified(p,{...spec,sha256:'0'.repeat(64)}));await symlink(p,join(d,'link'));await assert.rejects(readVerified(join(d,'link'),spec));}finally{await rm(d,{recursive:true,force:true});}});
test('JSON rejects malformed UTF-8 and local directory must be outside repo',async()=>{assert.throws(()=>parseJson(Uint8Array.of(255)));assert.throws(()=>parseJson(new TextEncoder().encode('{')));await assert.rejects(outsideRepo('.', '.'));await assert.rejects(outsideRepo('research','.'));});
test('invalid metadata stops before graph read; complete injected bundle preserves exact graph buffers',async()=>{const seen=[];const bytes=Uint8Array.of(7);const read=async(_path,item)=>{seen.push(item.name);return item.name.endsWith('.json')?new TextEncoder().encode(JSON.stringify(jsons[item.name])):bytes;};const b=await loadBundle('/tmp',manifest(),{read,verifyMetadata:()=>{}});assert.equal(b.encoder,bytes);assert.equal(b.decoder,bytes);assert.deepEqual(seen.slice(0,3),['model_config.json','src_vocab.json','tgt_vocab.json']);const bad=[];await assert.rejects(loadBundle('/tmp',manifest(),{read:async(_p,i)=>{bad.push(i.name);return new TextEncoder().encode('{}');},verifyMetadata:()=>{}}));assert.ok(bad.every(x=>x.endsWith('.json')));});
test('research runner uses WASM sessions and releases both on success and signature failure',async()=>{const {createCodec}=await import('../research/xlit/decoder.mjs');const bundle={codec:createCodec(cfg,source,target),encoder:Uint8Array.of(1),decoder:Uint8Array.of(2)};for(const invalid of [false,true]){let releases=0,calls=0;class Tensor{constructor(type,data,dims){Object.assign(this,{type,data,dims});}dispose(){}}const encoder={inputNames:['src_tokens'],outputNames:['encoder_out','encoder_padding_mask'],async run(){return {encoder_out:new Tensor('float32',new Float32Array(1),[1]),encoder_padding_mask:new Tensor('bool',new Uint8Array(1),[1])};},async release(){releases++;}};const decoder={inputNames:invalid?['wrong']:['prev_output_tokens','encoder_out','encoder_padding_mask'],outputNames:['logits'],async run(){const logits=Float32Array.of(0,0,0,0,0);logits[[3,4,2][calls++%3]]=10;return {logits:new Tensor('float32',logits,[1,5])};},async release(){releases++;}};const ort={env:{wasm:{}},Tensor,InferenceSession:{async create(bytes,opts){assert.deepEqual(opts.executionProviders,['wasm']);return bytes===bundle.encoder?encoder:decoder;}}};if(invalid)await assert.rejects(runResearch(ort,bundle),/signature/);else{const r=await runResearch(ort,bundle);assert.equal(r.results.length,3);assert.ok(r.results.every(x=>x.text==='মই'));assert.equal(ort.env.wasm.numThreads,1);}assert.equal(releases,2);}});

test('bounded metadata uses regular descriptor, rejects empty, oversize, symlinks and FIFO without blocking',async()=>{
 const d=await mkdtemp(join(tmpdir(),'xlit-metadata-'));try{
  const p=join(d,'manifest.json');await writeFile(p,'{}');assert.deepEqual(await readBounded(p,2),Uint8Array.of(123,125));await assert.rejects(readBounded(p,1));await assert.rejects(readBounded(p,3,3));await symlink(p,join(d,'link'));await assert.rejects(readBounded(join(d,'link'),10));await assert.rejects(readBounded(d,10));await writeFile(p,'');await assert.rejects(readBounded(p,10));const {execFileSync}=await import('node:child_process');execFileSync('mkfifo',[join(d,'fifo')]);await assert.rejects(readBounded(join(d,'fifo'),10));
 }finally{await rm(d,{recursive:true,force:true});}
});
async function runtimeFixture(root){
 const pkg=join(root,'node_modules','.pnpm','fixture','node_modules','onnxruntime-web');
 await mkdir(pkg,{recursive:true});await symlink(pkg,join(root,'node_modules','onnxruntime-web'));
 await writeFile(join(pkg,'package.json'),JSON.stringify({name:'onnxruntime-web',version:RUNTIME_VERSION,exports:{'./wasm':'./entry.cjs'}}));
 await writeFile(join(pkg,'entry.cjs'),'throw Error("inspection must not execute module");');
 await writeFile(join(root,'pnpm-lock.yaml'),'synthetic lock');return pkg;
}
test('reviewed runtime inspection allows internal pnpm symlink without executing module and reports lock hash',async()=>{
 const d=await mkdtemp(join(tmpdir(),'xlit-runtime-'));try{
  const p=await runtimeFixture(d),r=await inspectRuntime(d);assert.equal(r.entry,join(p,'entry.cjs'));assert.equal(r.lockSha256,createHash('sha256').update('synthetic lock').digest('hex'));
  await writeFile(join(p,'package.json'),JSON.stringify({name:'onnxruntime-web',version:'0.0.0',exports:{'./wasm':'./entry.cjs'}}));await assert.rejects(inspectRuntime(d),/version/);
 }finally{await rm(d,{recursive:true,force:true});}
});
test('runtime inspection rejects external package target and parent fallback',async()=>{
 const d=await mkdtemp(join(tmpdir(),'xlit-escape-'));try{
  const parent=join(d,'parent'),child=join(parent,'child'),pkg=await runtimeFixture(parent);await mkdir(join(child,'node_modules'),{recursive:true});await writeFile(join(child,'pnpm-lock.yaml'),'fixture');
  await assert.rejects(inspectRuntime(child));await symlink(pkg,join(child,'node_modules','onnxruntime-web'));await assert.rejects(inspectRuntime(child),/escapes reviewed directory/);
 }finally{await rm(d,{recursive:true,force:true});}
});
test('runtime inspection rejects entry symlink escape, lock symlink and oversized package metadata',async()=>{
 const d=await mkdtemp(join(tmpdir(),'xlit-entry-'));try{
  const pkg=await runtimeFixture(d),entry=join(pkg,'entry.cjs'),outside=join(d,'outside.cjs');await writeFile(outside,'fixture');await rm(entry);await symlink(outside,entry);await assert.rejects(inspectRuntime(d),/entry escapes/);
  await rm(entry);await writeFile(entry,'fixture');await rm(join(d,'pnpm-lock.yaml'));await symlink(outside,join(d,'pnpm-lock.yaml'));await assert.rejects(inspectRuntime(d));await rm(join(d,'pnpm-lock.yaml'));await writeFile(join(d,'pnpm-lock.yaml'),'fixture');
  await writeFile(join(pkg,'package.json'),' '.repeat(65537));await assert.rejects(inspectRuntime(d),/size/);
 }finally{await rm(d,{recursive:true,force:true});}
});

test('owner-observed pinned target vocabulary size and SHA256 are mandatory',()=>{const m=manifest();assert.equal(m.files['tgt_vocab.json'].bytes,5680);assert.equal(m.files['tgt_vocab.json'].sha256,'8e966333b4891626f8f0d896fb4a2eca54a26d2c8db761add038c64b20efeae8');assert.equal(planBundle(m).length,5);for(const change of [x=>x.bytes=5679,x=>x.sha256='f'.repeat(64)]){const bad=manifest();change(bad.files['tgt_vocab.json']);assert.throws(()=>planBundle(bad),/registered/);}});
