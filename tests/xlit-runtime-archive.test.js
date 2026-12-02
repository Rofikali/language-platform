import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {auditArchive,RUNTIME_ARCHIVE_PIN} from '../research/xlit/audit-runtime-archive.mjs';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
async function fixture({missing=false,wrongVersion=false}={}){
 const root=await mkdtemp(join(tmpdir(),'lp-runtime-fixture-'));
 try{
  await mkdir(join(root,'package','dist'),{recursive:true});
  const pkg={name:'onnxruntime-web',version:wrongVersion?'0.0.0':'1.23.2',license:'MIT',exports:{'./wasm':{import:'./dist/ort.wasm.min.mjs'}}};
  await writeFile(join(root,'package','package.json'),JSON.stringify(pkg));
  await writeFile(join(root,'package','dist','ort.wasm.min.mjs'),'synthetic entry, not executable');
  await writeFile(join(root,'package','dist','ort-wasm-simd-threaded.wasm'),'synthetic wasm');
  if(!missing)await writeFile(join(root,'package','dist','ort-wasm-simd-threaded.mjs'),'synthetic loader');
  await writeFile(join(root,'package','dist','ignored.js'),'not admitted');
  const bytes=execFileSync('/usr/bin/tar',['-czf','-','-C',root,'package']);
  return {bytes,pin:{name:'onnxruntime-web',version:'1.23.2',integrity:'sha512-'+createHash('sha512').update(bytes).digest('base64'),wasm:{'ort-wasm-simd-threaded.wasm':hash('synthetic wasm')}}};
 }finally{await rm(root,{recursive:true,force:true});}
}
test('runtime archive audit uses immutable recorded registry and WASM identities',()=>{
 assert.equal(RUNTIME_ARCHIVE_PIN.version,'1.23.2');assert.equal(RUNTIME_ARCHIVE_PIN.wasm['ort-wasm-simd-threaded.wasm'],'45eaee27761ad883742a8d4b8fce1538d60ce43b51adf1726fafccc59b8c1a15');assert.ok(Object.isFrozen(RUNTIME_ARCHIVE_PIN.wasm));
});
test('read-only synthetic archive inventory hashes admitted entry, loader and WASM',async()=>{
 const {bytes,pin}=await fixture();const report=auditArchive(bytes,pin);
 assert.equal(report.integrity,pin.integrity);assert.equal(report.artifacts.length,3);
 assert.deepEqual(report.artifacts.map(x=>x.name),['ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm','ort.wasm.min.mjs']);
 assert.equal(report.artifacts[1].ownerDigestMatched,true);assert.equal(report.artifacts[1].sha256,hash('synthetic wasm'));
 assert.equal(report.wasmExport.import,'./dist/ort.wasm.min.mjs');
});
test('archive SRI mismatch fails before tar parsing, and known WASM mismatch fails',async()=>{
 const {bytes,pin}=await fixture();
 await assert.rejects(async()=>auditArchive(Buffer.from('not tar'),pin),/SHA-512/);
 assert.throws(()=>auditArchive(bytes,{...pin,wasm:{'ort-wasm-simd-threaded.wasm':'0'.repeat(64)}}),/WASM digest mismatch/);
});
test('incomplete archive inventory and incompatible package version refused',async()=>{
 const a=await fixture({missing:true});assert.throws(()=>auditArchive(a.bytes,a.pin),/Incomplete/);
 const b=await fixture({wrongVersion:true});assert.throws(()=>auditArchive(b.bytes,b.pin),/package identity/);
});
