// Actual local workerd/Miniflare static asset serving; never remote or deploy.
import {spawn,spawnSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {HTTP_TYPES} from '../public/static-assets.js';
const removed=['audio-analysis.js','audio-controller.js','audio-energy.js','audio-resample.js','audio-ui.js','audio-wav.js','audio-worker.js','microphone-controller.js','microphone-lock.js','microphone-pcm.js','microphone-worklet.js','speech.js'];
export async function verifyLocalCloudflare({root,wrangler,env}){
 assert.equal(process.platform,'linux','Isolated Linux process group required');
 const child=spawn(wrangler,['dev','--local','--ip','127.0.0.1','--port','0','--inspector-port','0','--persist-to',join(root,'state'),'--config','wrangler.jsonc'],{
  cwd:root,env,detached:true,stdio:['ignore','pipe','pipe']
 });
 let output='',error;child.on('error',e=>{error=e;});
 for(const stream of [child.stdout,child.stderr])stream.on('data',c=>{output=(output+c).slice(-128000);});
 try{
  let origin;const deadline=Date.now()+30000;
  while(Date.now()<deadline){
   if(error)throw error;
   assert.equal(child.exitCode,null,'Local Wrangler exited before readiness');
   const m=output.match(/Ready on http:\/\/127\.0\.0\.1:([1-9]\d{0,4})/i);
   if(m){origin='http://127.0.0.1:'+m[1];try{const r=await fetch(origin+'/',{redirect:'manual',signal:AbortSignal.timeout(1000)});if(r.status===200){await r.arrayBuffer();break;}}catch{}origin=undefined;}
   await delay(100);
  }
  assert.ok(origin,'Local Wrangler startup timed out');
  const request=p=>fetch(origin+p,{redirect:'manual',signal:AbortSignal.timeout(5000)});
  const headers=Object.fromEntries((await readFile(join(root,'public/_headers'),'utf8')).split('\n').filter(l=>l.startsWith('  ')&&l.includes(':')).map(l=>{const i=l.indexOf(':');return [l.slice(0,i).trim().toLowerCase(),l.slice(i+1).trim()];}));
  let count=0,total=0;
  for(const [path,type] of Object.entries(HTTP_TYPES)){
   if(path==='/index.html')continue;
   const r=await request(path);assert.equal(r.status,200,path);
   for(const [key,value] of Object.entries(headers))assert.equal(r.headers.get(key),value,path+' header '+key);
   const actual=(r.headers.get('content-type')||'').split(';')[0].trim().toLowerCase(),expected=type.split(';')[0];
   if(expected==='text/javascript')assert.ok(['text/javascript','application/javascript'].includes(actual),path+' JavaScript MIME');
   else if(expected==='application/manifest+json')assert.ok(['application/manifest+json','application/json'].includes(actual),path+' manifest MIME');
   else assert.equal(actual,expected,path+' MIME');
   const bytes=Buffer.from(await r.arrayBuffer());assert.deepEqual(bytes,await readFile(join(root,'public',path==='/'?'index.html':path.slice(1))),path+' body');
   count++;total+=bytes.length;
  }
  const alias=await request('/index.html');assert.equal(alias.status,307);assert.equal(new URL(alias.headers.get('location'),origin).href,origin+'/');await alias.arrayBuffer();
  for(const path of [...removed.map(p=>'/'+p),'/_headers','/README.md','/package.json','/wrangler.jsonc','/infra/cloudflare-review-check.mjs','/research/audio-speech/speech.js','/missing','/favicon.ico']){
   const r=await request(path);assert.equal(r.status,404,path);await r.arrayBuffer();
  }
  console.log('Actual local Cloudflare asset HTTP PASS: '+count+' canonical GETs, '+total+' response bytes equal source, security headers/MIME, canonical redirect, denied research/metadata/unknown paths.');
  const browser=spawnSync(process.execPath,['infra/browser-smoke.mjs','--loopback-origin',origin],{env:{...env,...(process.env.CHROME_BIN?{CHROME_BIN:process.env.CHROME_BIN}:{})},encoding:'utf8',timeout:90000,maxBuffer:4*1024*1024});
  assert.ifError(browser.error);console.log(browser.stdout);if(browser.stderr)console.log(browser.stderr);assert.equal(browser.status,0,'Actual local Cloudflare browser smoke failed');
  console.log('Actual local Cloudflare browser PASS: writing, accessibility, integrity-checked offline install/reload and removal. Not hosted or physical-device evidence.');
 }catch(e){console.error(output);throw e;}
 finally{
  if(child.pid){try{process.kill(-child.pid,'SIGTERM');}catch(e){if(e.code!=='ESRCH')throw e;}
   const deadline=Date.now()+5000;while(child.exitCode===null&&child.signalCode===null&&Date.now()<deadline)await delay(50);
   try{process.kill(-child.pid,'SIGKILL');}catch(e){if(e.code!=='ESRCH')throw e;}
  }
 }
}
