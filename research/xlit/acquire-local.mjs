// Explicit operator command only; never invoked by normal CI or browser. No inference.
import {readFile,mkdtemp,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {outsideRepo,parseJson,verifyArtifactIdentity} from './local-bundle.mjs';
import {createCodec} from './decoder.mjs';
const register=JSON.parse(await readFile(new URL('../models/candidates.json',import.meta.url),'utf8'));
const candidate=register.candidates.find(c=>c.id==='assamese-xlit');
export function allowedDownload(url){
 const u=new URL(url);
 return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&(
 u.hostname==='huggingface.co'||u.hostname==='us.aws.cdn.hf.co'||u.hostname==='cas-bridge.xethub.hf.co'||u.hostname==='cdn-lfs.huggingface.co'||u.hostname==='cdn-lfs-us-1.huggingface.co');
}
export async function fetchBounded(url,limit,{fetcher=fetch,signal=AbortSignal.timeout(60000)}={}){
 if(!Number.isSafeInteger(limit)||limit<1||limit>25*1024*1024)throw new Error('Invalid download cap');
 let current=new URL(url);
 for(let redirects=0;redirects<=4;redirects++){
  if(!allowedDownload(current))throw new Error('Unapproved artifact download origin');
  signal.throwIfAborted();
  const response=await fetcher(current.href,{redirect:'manual',credentials:'omit',signal,headers:{'Accept-Encoding':'identity'}});
  if([301,302,303,307,308].includes(response.status)){
   const location=response.headers.get('location');await response.body?.cancel();
   if(!location||redirects===4)throw new Error('Artifact redirect limit or missing location');
   current=new URL(location,current);continue;
  }
  if(response.status!==200||!response.body){await response.body?.cancel();throw new Error('Artifact response not complete HTTP 200');}
  const length=response.headers.get('content-length');
  if(length!==null&&(!/^\d+$/.test(length)||Number(length)>limit)){await response.body.cancel();throw new Error('Artifact advertised size exceeds cap');}
  const reader=response.body.getReader(),chunks=[];let total=0;
  try{while(true){signal.throwIfAborted();const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>limit)throw new Error('Artifact download exceeds cap');chunks.push(value);}
   if(!total)throw new Error('Empty artifact response');
   const data=new Uint8Array(total);let offset=0;for(const part of chunks){data.set(part,offset);offset+=part.byteLength;}return data;
  }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
 }
 throw new Error('Artifact redirect limit');
}
export async function acquire(parent,{download=fetchBounded,repository=fileURLToPath(new URL('../../',import.meta.url))}={}){
 const root=await outsideRepo(parent,repository),dir=await mkdtemp(join(root,'xlit-review-')),files={},metadata=new Map();
 // Retain only successfully verified files in the new private staging directory.
 // A failed attempt never writes an observed manifest and never imports a runtime.
 for(const record of [...candidate.metadata,...candidate.artifacts]){
  const url='https://huggingface.co/'+candidate.repo+'/resolve/'+candidate.revision+'/'+record.path+'?download=true';
  const data=await download(url,record.bytes??1024*1024);
  files[record.path]=verifyArtifactIdentity(data,record);
  if(record.path.endsWith('.json'))metadata.set(record.path,parseJson(data));
  await writeFile(join(dir,record.path),data,{flag:'wx',mode:0o600});
  if(metadata.size===3&&record.path==='tgt_vocab.json')createCodec(metadata.get('model_config.json'),metadata.get('src_vocab.json'),metadata.get('tgt_vocab.json'));
 }
 const observed={schema:1,repo:candidate.repo,revision:candidate.revision,files};
 await writeFile(join(dir,'manifest.observed.json'),JSON.stringify(observed,null,2)+'\n',{flag:'wx',mode:0o600});
 return {directory:dir,observed,notice:'Observed bytes only; review provenance and rights before approving manifest.json. No inference performed.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv.length!==3||process.env.CI)throw new Error('Manual non-CI use only: pnpm model:acquire:xlit <existing-external-directory>');
 try{console.log(JSON.stringify(await acquire(process.argv[2]),null,2));}catch(e){console.error('Acquisition incomplete: '+e.message+'. Any verified partial files remain in a new external staging directory; no inference.');process.exitCode=1;}
}
