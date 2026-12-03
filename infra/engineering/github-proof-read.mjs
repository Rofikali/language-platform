// Explicit, read-only acquisition from fixed GitHub endpoints. No token forwarding.
import {createHash} from 'node:crypto';
import {createGithubReader} from './github-read.mjs';
const API='https://api.github.com/repos/Rofikali/language-platform';
const sha=v=>typeof v==='string'&&/^[0-9a-f]{40}$/.test(v);
const pos=n=>Number.isSafeInteger(n)&&n>0;
async function bounded(response,limit){
 if(!response.ok||!response.body)throw Error('evidence-response-refused');
 const reader=response.body.getReader(),chunks=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw Error('evidence-response-too-large');}chunks.push(Buffer.from(value));}}finally{reader.releaseLock();}
 return Buffer.concat(chunks);
}
function logDestination(value){
 if(typeof value!=='string'||value.length>8192)throw Error('log-destination-refused');
 const url=new URL(value);
 if(url.protocol!=='https:'||url.username||url.password||url.port||url.hash||!url.search||
 !/^(?:[a-z0-9]+\.blob\.core\.windows\.net|[a-z0-9-]+\.actions\.githubusercontent\.com)$/.test(url.hostname))throw Error('log-destination-refused');
 return url;
}
export function createGithubEvidenceTransport(token,{fetchImpl=fetch,signal=AbortSignal.timeout(60000)}={}){
 const fetchBound=(url,opts)=>fetchImpl(url,{...opts,signal:AbortSignal.any([signal,opts.signal??AbortSignal.timeout(12000)])});
 const read=createGithubReader(token,{fetchImpl:fetchBound});
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'language-platform-engineering-readonly'};
 async function workflowBlob(ref){
  if(!sha(ref))throw Error('workflow-ref-refused');
  const response=await fetchBound(API+'/contents/.github/workflows/ci.yml?ref='+ref,{method:'GET',redirect:'error',headers});
  const obj=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await bounded(response,262144)));
  if(obj?.type!=='file'||obj.path!=='.github/workflows/ci.yml'||obj.encoding!=='base64'||!sha(obj.sha)||!Number.isSafeInteger(obj.size)||obj.size<1||obj.size>65536||typeof obj.content!=='string')throw Error('workflow-content-refused');
  const encoded=obj.content.replace(/\r?\n/g,'');
  const bytes=Buffer.from(encoded,'base64');
  if(bytes.length!==obj.size||bytes.toString('base64')!==encoded)throw Error('workflow-encoding-refused');
  const digest=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  if(digest!==obj.sha)throw Error('workflow-blob-mismatch');
  return digest;
 }
 async function jobLog(id){
  if(!pos(id))throw Error('job-id-refused');
  const first=await fetchBound(API+'/actions/jobs/'+id+'/logs',{method:'GET',redirect:'manual',headers});
  if(first.status!==302)throw Error('log-redirect-required');
  const url=logDestination(first.headers.get('location'));
  if(first.body)await first.body.cancel();
  // Do not send API headers or credentials to the signed storage destination.
  const response=await fetchBound(url.href,{method:'GET',redirect:'error',credentials:'omit',headers:{Accept:'text/plain'}});
  return new TextDecoder('utf-8',{fatal:true}).decode(await bounded(response,8*1024*1024));
 }
 return {read,workflowBlob,jobLog};
}
