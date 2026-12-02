import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {BROWSER_MODEL_REVISION,BROWSER_MODEL_PINS,verifyBlob,verifyFileSet,loadPinnedBrowserBundle} from '../research/xlit/browser-bundle.mjs';
const config={src_lang_token_idx:0,src_eos_idx:1,decoder_start_token_idx:2,tgt_pad_idx:0,tgt_unk_idx:1,tgt_eos_idx:2};
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
function fixture(){
 const data=[JSON.stringify(config),JSON.stringify(['<as>','</s>','a']),JSON.stringify(['<pad>','<unk>','</s>','ক']),'synthetic encoder','synthetic decoder'];
 const buffers=data.map(x=>Buffer.from(x));
 const files=buffers.map((x,i)=>new File([x],BROWSER_MODEL_PINS[i].name));
 const plan=buffers.map((x,i)=>({name:files[i].name,bytes:x.length,sha256:sha(x)}));
 return {files,plan};
}
test('browser pins match full reviewed register and exact total',async()=>{
 const register=JSON.parse(await readFile(new URL('../research/models/candidates.json',import.meta.url),'utf8'));
 const model=register.candidates.find(c=>c.id==='assamese-xlit');
 assert.equal(BROWSER_MODEL_REVISION,model.revision);
 assert.deepEqual(BROWSER_MODEL_PINS,[...model.metadata,...model.artifacts].map(p=>({name:p.path,bytes:p.bytes,sha256:p.sha256})));
 assert.equal(BROWSER_MODEL_PINS.reduce((n,p)=>n+p.bytes,0),14408372);
 assert.ok(BROWSER_MODEL_PINS.every(Object.isFrozen));
});
test('browser file verifier accepts synthetic exact identities and builds codec',async()=>{
 const {files,plan}=fixture();const result=await verifyFileSet([...files].reverse(),plan);
 assert.deepEqual(result.codec.encode('A'),[0,2,1]);
 assert.equal(new TextDecoder().decode(result.encoder),'synthetic encoder');
 assert.equal(new TextDecoder().decode(result.decoder),'synthetic decoder');
 await assert.rejects(loadPinnedBrowserBundle(files),/size mismatch/);
});
test('browser file verifier rejects duplicate, missing, renamed, fake and wrong-size files',async()=>{
 const {files,plan}=fixture();
 for(const bad of [files.slice(1),[...files.slice(0,4),files[0]],[...files.slice(0,4),new File(['x'],'other.onnx')],[...files.slice(0,4),{name:files[4].name,size:files[4].size}],[...files.slice(0,4),new File(['x'],files[4].name)]])await assert.rejects(verifyFileSet(bad,plan));
});
test('same-size corruption is refused by digest',async()=>{
 const {files,plan}=fixture();files[4]=new File(['x'.repeat(plan[4].bytes)],plan[4].name);
 await assert.rejects(verifyFileSet(files,plan),/SHA-256 mismatch/);
});
test('invalid metadata codec rejected before graph digest checks',async()=>{
 const {files,plan}=fixture();const bad=Buffer.from(JSON.stringify({...config,src_lang_token_idx:99}));files[0]=new File([bad],plan[0].name);plan[0]={...plan[0],bytes:bad.length,sha256:sha(bad)};plan[3]={...plan[3],sha256:'0'.repeat(64)};
 await assert.rejects(verifyFileSet(files,plan),/Invalid src_lang_token_idx/);
});
test('invalid plan and abort fail closed',async()=>{
 const {files,plan}=fixture();
 await assert.rejects(verifyFileSet(files,[...plan].reverse()),/plan/);
 await assert.rejects(verifyFileSet(files,plan.map((p,i)=>i===3?{...p,bytes:26*1024*1024}:p)),/plan/);
 const c=new AbortController();c.abort();await assert.rejects(verifyBlob(files[0],plan[0],{signal:c.signal}),e=>e.name==='AbortError');
 await assert.rejects(verifyFileSet(files,plan,{signal:c.signal}),e=>e.name==='AbortError');
});
