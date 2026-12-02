// Research-only browser-compatible file intake. No network, runtime import or persistence.
import {createCodec} from './decoder.mjs';
export const BROWSER_MODEL_REVISION='c4065f395489f928cec58ca9a1840f68589a4b9b';
// Mirrors the reviewed candidates.json register; exact parity enforced by tests.
export const BROWSER_MODEL_PINS=Object.freeze([
 ['model_config.json',224,'b61f579c7c6d15a7d965c6d8a47fdfce837e04c742c29930a5744bd57566950c'],
 ['src_vocab.json',423,'77a8b1679f5b997c9e4582281918f1ab8b86607e5627951f7d7c9de037565660'],
 ['tgt_vocab.json',5680,'8e966333b4891626f8f0d896fb4a2eca54a26d2c8db761add038c64b20efeae8'],
 ['encoder.int8.onnx',6102527,'d2e15471c23648413facbdb9540144e9e5a6483c60052e8c8890198e665312d6'],
 ['decoder.int8.onnx',8299518,'8dfcc9db399df96ebeb44dff4f676485102c18297c960805127f65945a6e5932']
].map(([name,bytes,sha256])=>Object.freeze({name,bytes,sha256})));
const names=BROWSER_MODEL_PINS.map(p=>p.name);
const LIMIT=25*1024*1024;
const TOTAL_LIMIT=32*1024*1024;
function checkPlan(plan){
 if(!Array.isArray(plan)||plan.length!==5||plan.some((p,i)=>!p||p.name!==names[i]||!Number.isSafeInteger(p.bytes)||p.bytes<1||p.bytes>(i<3?1024*1024:LIMIT)||typeof p.sha256!=='string'||!/^[a-f0-9]{64}$/.test(p.sha256))||plan.reduce((sum,p)=>sum+p.bytes,0)>TOTAL_LIMIT)throw new Error('Invalid file verification plan');
}
function indexFiles(files,plan){
 if(!Array.isArray(files)||files.length!==5)throw new Error('Exactly five model files required');
 const indexed=new Map();
 for(const file of files){
  if(!(file instanceof File)||indexed.has(file.name)||!names.includes(file.name))throw new Error('Invalid or duplicate model file');
  indexed.set(file.name,file);
 }
 for(const p of plan)if(indexed.get(p.name)?.size!==p.bytes)throw new Error('Model file size mismatch: '+p.name);
 return indexed;
}
export async function verifyBlob(file,pin,{signal}={}){
 signal?.throwIfAborted();
 if(!(file instanceof File)||file.name!==pin?.name||!Number.isSafeInteger(pin.bytes)||pin.bytes<1||pin.bytes>LIMIT||file.size!==pin.bytes||typeof pin.sha256!=='string'||!/^[a-f0-9]{64}$/.test(pin.sha256))throw new Error('Invalid bounded file');
 if(!globalThis.crypto?.subtle)throw new Error('Web Crypto unavailable');
 const bytes=new Uint8Array(await Blob.prototype.arrayBuffer.call(file));
 signal?.throwIfAborted();
 if(bytes.length!==pin.bytes)throw new Error('Model file size changed');
 const digest=new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes));
 signal?.throwIfAborted();
 const hex=Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');
 if(hex!==pin.sha256)throw new Error('Model file SHA-256 mismatch: '+pin.name);
 return bytes;
}
// Pure generic verifier for reviewed plans and synthetic tests. Not approval or sandbox.
// Only the fixed-pin entrypoint below is eligible for actual browser model intake.
export async function verifyFileSet(files,plan,{signal}={}){
 signal?.throwIfAborted();checkPlan(plan);
 plan=Object.freeze(Array.from(plan,p=>Object.freeze({name:p.name,bytes:p.bytes,sha256:p.sha256})));
 const indexed=indexFiles(files,plan);
 const read=p=>verifyBlob(indexed.get(p.name),p,{signal});
 const meta=[];
 for(const p of plan.slice(0,3)){
  const bytes=await read(p);
  meta.push(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
 }
 const codec=createCodec(...meta);
 const encoder=await read(plan[3]);
 const decoder=await read(plan[4]);
 signal?.throwIfAborted();
 return {codec,encoder,decoder};
}
export async function loadPinnedBrowserBundle(files,{signal}={}){
 return verifyFileSet(files,BROWSER_MODEL_PINS,{signal});
}
