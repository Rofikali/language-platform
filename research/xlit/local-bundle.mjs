// Local research only. No downloading, no browser assets, no unverified graph execution.
import {constants} from 'node:fs';
import {open,realpath,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join,relative,isAbsolute,sep} from 'node:path';
import {createCodec} from './decoder.mjs';
const register=JSON.parse(await readFile(new URL('../models/candidates.json',import.meta.url),'utf8'));
const candidate=register.candidates.find(c=>c.id==='assamese-xlit');
const metadata=['model_config.json','src_vocab.json','tgt_vocab.json'];
const SHA=/^[a-f0-9]{64}$/;
export const MODEL_FILES=Object.freeze([...candidate.artifacts.map(a=>a.path),...metadata]);
export const MODEL_REVISION=candidate.revision;
export function planBundle(manifest){
 if(!manifest||manifest.schema!==1||manifest.repo!==candidate.repo||manifest.revision!==candidate.revision||!manifest.files||typeof manifest.files!=='object'||Array.isArray(manifest.files))throw new Error('Unexpected bundle identity');
 if(Object.keys(manifest.files).sort().join('|')!==[...MODEL_FILES].sort().join('|'))throw new Error('Exactly five bundle files required');
 return MODEL_FILES.map(name=>{
  const record=manifest.files[name];const pinned=candidate.artifacts.find(a=>a.path===name);
  const limit=pinned?25*1024*1024:1024*1024;
  if(!record||typeof record.sha256!=='string'||!SHA.test(record.sha256)||!Number.isSafeInteger(record.bytes)||record.bytes<1||record.bytes>limit)throw new Error('Invalid bounded artifact metadata: '+name);
  if(pinned&&record.sha256!==pinned.sha256)throw new Error('Model digest differs from registered upstream digest: '+name);
  return Object.freeze({name,sha256:record.sha256,bytes:record.bytes,limit});
 });
}
// Bounded single-descriptor read; optional exact size. Not an adversarial filesystem sandbox.
export async function readBounded(path,limit,expectedBytes){
 if(typeof constants.O_NOFOLLOW!=='number'||typeof constants.O_NONBLOCK!=='number')throw new Error('Linux no-follow/nonblocking required');
 if(!Number.isSafeInteger(limit)||limit<1||limit>25*1024*1024||
 (expectedBytes!==undefined&&(!Number.isSafeInteger(expectedBytes)||expectedBytes<1||expectedBytes>limit)))throw new Error('Invalid read budget');
 const fd=await open(path,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
 try{
  const before=await fd.stat({bigint:true});
  if(!before.isFile()||before.size<1n||before.size>BigInt(limit)||(expectedBytes!==undefined&&before.size!==BigInt(expectedBytes)))throw new Error('Artifact size or file type mismatch');
  const bytes=Number(before.size),data=new Uint8Array(bytes);let pos=0;
  while(pos<bytes){const {bytesRead}=await fd.read(data,pos,Math.min(65536,bytes-pos),pos);if(!bytesRead)throw new Error('Truncated artifact');pos+=bytesRead;}
  const extra=new Uint8Array(1);if((await fd.read(extra,0,1,bytes)).bytesRead)throw new Error('Artifact grew');
  const after=await fd.stat({bigint:true});for(const k of ['size','mtimeNs','ctimeNs'])if(before[k]!==after[k])throw new Error('Artifact changed while reading');
  return data;
 }finally{await fd.close();}
}
export async function readVerified(path,{sha256,bytes,limit}){
 if(typeof sha256!=='string'||!SHA.test(sha256)||!Number.isSafeInteger(bytes)||bytes<1)throw new Error('Invalid verified read budget');
 const data=await readBounded(path,limit,bytes);
 if(createHash('sha256').update(data).digest('hex')!==sha256)throw new Error('Artifact SHA-256 mismatch');
 return data;
}
export function parseJson(bytes){return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}
export async function outsideRepo(directory,repository){
 const dir=await realpath(directory),root=await realpath(repository),rel=relative(root,dir);
 if(rel===''||(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep)))throw new Error('Research inputs must be outside repository');
 return dir;
}
export async function loadBundle(directory,manifest,{read=readVerified}={}){
 const plans=planBundle(manifest),data=new Map();
 // Metadata first, fail closed before graph reads on invalid codec.
 for(const item of plans.filter(p=>metadata.includes(p.name)))data.set(item.name,parseJson(await read(join(directory,item.name),item)));
 const codec=createCodec(data.get('model_config.json'),data.get('src_vocab.json'),data.get('tgt_vocab.json'));
 const graphs=[];
 for(const item of plans.filter(p=>!metadata.includes(p.name)))graphs.push(await read(join(directory,item.name),item));
 return {codec,encoder:graphs[0],decoder:graphs[1]};
}
