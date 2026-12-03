// Review-only exact-version metadata. No credentials, package execution, or deployment.
import assert from 'node:assert/strict';
const identity=/^((?:@[a-zA-Z0-9_.-]+\/)?[a-zA-Z0-9_.-]+)@([0-9][0-9A-Za-z.+-]{0,127})$/;
const integrityPattern=/^sha512-[A-Za-z0-9+/]{86}==$/;
const MAX=1024*1024;
// Deliberately narrow reader for the current pnpm v9 lock shape, not a general YAML parser.
export function lockedIntegrity(lock,key){
 assert.match(key,identity);
 const lines=lock.split(/\r?\n/),start=lines.indexOf('packages:'),end=lines.indexOf('snapshots:',start+1);
 if(start<0||end<=start||!lines.includes("lockfileVersion: '9.0'"))return null;
 const rows=lines.slice(start+1,end),matches=[];
 for(let i=0;i<rows.length;i++){
  if(rows[i]==='  '+key+':'||rows[i]==="  '"+key+"':"){
   const m=/^    resolution: \{integrity: (sha512-[A-Za-z0-9+/]+={0,2})\}$/.exec(rows[i+1]||'');
   matches.push(m&&integrityPattern.test(m[1])?m[1]:null);
  }
 }
 return matches.length===1?matches[0]:null;
}
function safeRepo(value){
 const raw=typeof value==='string'?value:value?.url;
 if(typeof raw!=='string'||raw.length>512)return null;
 try{
  const u=new URL(raw.replace(/^git\+https:/,'https:'));
  if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.port)return null;
  if(!/^[A-Za-z0-9.-]+$/.test(u.hostname)||!/^\/[A-Za-z0-9._~/-]+$/.test(u.pathname))return null;
  return u.href;
 }catch{return null;}
}
function safeDirectory(value){
 return typeof value==='string'&&value.length<=256&&/^[A-Za-z0-9._/-]+$/.test(value)&&!value.startsWith('/')&&!value.split('/').some(x=>x==='..')?value:null;
}
export function compareRegistryMetadata(row,expected,data){
 const key=row.name+'@'+row.version;
 assert.match(key,identity);
 if(!integrityPattern.test(expected??''))return {package:key,state:'LOCK_INTEGRITY_UNRESOLVED'};
 if(data?.name!==row.name||data?.version!==row.version)return {package:key,state:'IDENTITY_MISMATCH'};
 if(data.dist?.integrity!==expected)return {package:key,state:'INTEGRITY_MISMATCH'};
 if(typeof data.license!=='string'||data.license.trim()!==row.declaredLicense)return {package:key,state:'LICENSE_METADATA_MISMATCH'};
 return {package:key,state:'METADATA_MATCH',declaredLicense:row.declaredLicense,integrity:expected,repository:safeRepo(data.repository),repositoryDirectory:safeDirectory(data.repository?.directory),gitHead:typeof data.gitHead==='string'&&/^[a-f0-9]{40}$/.test(data.gitHead)?data.gitHead:null};
}
async function getMetadata(name,version){
 const url='https://registry.npmjs.org/'+encodeURIComponent(name)+'/'+encodeURIComponent(version);
 const r=await fetch(url,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(12000),headers:{accept:'application/json'}});
 if(!r.ok||!r.body)throw Error('REGISTRY_UNAVAILABLE');
 const reader=r.body.getReader();let size=0;const parts=[];
 try{
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX)throw Error('REGISTRY_RESPONSE_LIMIT');parts.push(Buffer.from(value));}
 }finally{await reader.cancel();}
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(parts,size)));
}
export async function collectRegistryNoticeLeads(inventory,lock,fetchMetadata=getMetadata){
 const pending=inventory.packages.filter(p=>!p.notices.some(n=>n.sha256));
 assert.ok(pending.length<=128,'Unexpected notice review size');
 const output=[];
 // Limit in-flight requests; actual current subset is 11.
 for(let i=0;i<pending.length;i+=4){
  const rows=await Promise.all(pending.slice(i,i+4).map(async row=>{
   const key=row.name+'@'+row.version;assert.match(key,identity);
   const expected=lockedIntegrity(lock,key);
   if(!expected)return {package:key,state:'LOCK_INTEGRITY_UNRESOLVED'};
   let data;
   try{data=await fetchMetadata(row.name,row.version);}catch{return {package:key,state:'REGISTRY_UNAVAILABLE'};}
   return compareRegistryMetadata(row,expected,data);
  }));
  output.push(...rows);
 }
 return output;
}
