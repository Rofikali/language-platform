// Authenticated read-only transport for an existing, explicitly supplied token.
const API='https://api.github.com';
const LIMIT=2*1024*1024;
const allowed=/^\/repos\/Rofikali\/language-platform\/(?:pulls\/[1-9]\d*(?:\/commits\?per_page=100)?|git\/ref\/heads\/main|git\/commits\/[0-9a-f]{40}|actions\/runs\/[1-9]\d*(?:\/attempts\/[1-9]\d*\/jobs\?per_page=100)?)$/;
export function createGithubReader(token,{fetchImpl=fetch}={}){
 if(typeof token!=='string'||token.length<8||token.length>4096||/[\s\x00-\x1f\x7f]/.test(token))throw Error('credential-unavailable');
 return async path=>{
  if(typeof path!=='string'||!allowed.test(path))throw Error('endpoint-refused');
  const response=await fetchImpl(API+path,{method:'GET',redirect:'error',signal:AbortSignal.timeout(12000),headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'language-platform-engineering-readonly'}});
  if(!response.ok||!response.body)throw Error('github-read-refused');
  const reader=response.body.getReader(),chunks=[];let size=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>LIMIT){await reader.cancel();throw Error('response-too-large');}chunks.push(Buffer.from(value));}}finally{reader.releaseLock();}
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
 };
}
