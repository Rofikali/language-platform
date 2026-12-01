// HTTP integration smoke, not a browser or microphone test.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const child=spawn(process.execPath,['infra/serve.mjs'],{env:{...process.env,PREVIEW_PORT:'0'},stdio:['ignore','pipe','pipe']});
let timeout;
try{
 const base=await new Promise((resolve,reject)=>{let data='';timeout=setTimeout(()=>reject(Error('Preview startup timeout')),5000);child.once('error',reject);child.once('exit',code=>reject(Error('Preview exited: '+code)));child.stdout.on('data',chunk=>{data+=chunk;const m=/http:\/\/127\.0\.0\.1:\d+/.exec(data);if(m)resolve(m[0]);});});
 clearTimeout(timeout);
 for(const path of ['/','/index.html','/app.js','/text.js','/keyboard.js','/documents.js','/speech.js','/style.css','/offline.js','/offline-policy.js','/sw.js','/manifest.webmanifest','/icon.svg','/audio-energy.js','/audio-wav.js','/audio-analysis.js','/audio-worker.js','/audio-ui.js']){
  const r=await fetch(base+path,{signal:AbortSignal.timeout(5000)});
  assert.equal(r.status,200,path);assert.match(r.headers.get('content-security-policy'),/connect-src 'self'/);assert.match(r.headers.get('x-robots-tag'),/noindex/);assert.equal(r.headers.get('x-content-type-options'),'nosniff');const body=await r.text();assert.ok(body.length>0,path);
  if(path.endsWith('.js'))assert.match(r.headers.get('content-type'),/javascript/);
 }
 for(const path of ['/missing','/research/wasm/audio-energy.mjs','/../AGENTS.md','/package.json','/_headers']){const r=await fetch(base+path,{signal:AbortSignal.timeout(5000)});assert.equal(r.status,404,path);await r.text();}
 console.log('HTTP smoke passed: allowlisted assets, headers, denied nonpublic routes. No browser execution implied.');
}finally{clearTimeout(timeout);if(child.exitCode===null&&child.signalCode===null){child.kill();await once(child,'exit');}}
