// Actual headless Chromium module worker integration on a separate ephemeral origin.
// Explicit test-only asset allowlist; not the application server or deployable tree.
import http from 'node:http';
import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
const assets=new Map([['/',['text/html;charset=utf-8','<!doctype html><meta charset="utf-8"><title>Research worker fixture</title><script type="module" src="/fixture-page.mjs"></script>']],['/favicon.ico',['image/x-icon',Buffer.alloc(0)]]]);
for(const [path,file] of [['/fixture-page.mjs','../research/xlit/browser-fixture-page.mjs'],['/fixture-worker.mjs','../research/xlit/browser-fixture-worker.mjs'],['/worker-client.mjs','../research/xlit/worker-client.mjs'],['/worker-protocol.mjs','../research/xlit/worker-protocol.mjs'],['/persistent-worker.mjs','../research/xlit/persistent-worker.mjs'],['/fixture-session-worker.mjs','../research/xlit/browser-fixture-session-worker.mjs'],["/fixture-verified-worker.mjs","../research/xlit/browser-fixture-verified-worker.mjs"],["/browser-session-fixture.mjs","../research/xlit/browser-session-fixture.mjs"],["/browser-bundle.mjs","../research/xlit/browser-bundle.mjs"],["/decoder.mjs","../research/xlit/decoder.mjs"],["/ownership.mjs","../research/xlit/ownership.mjs"],["/session-pair.mjs","../research/xlit/session-pair.mjs"],["/beam.mjs","../research/xlit/beam.mjs"],["/model-store.mjs","../research/xlit/model-store.mjs"],["/model-store-fixture.mjs","../research/xlit/model-store-fixture.mjs"],["/model-lifecycle.mjs","../research/xlit/model-lifecycle.mjs"],["/model-lifecycle-fixture.mjs","../research/xlit/model-lifecycle-fixture.mjs"],["/model-lease.mjs","../research/xlit/model-lease.mjs"],["/fixture-lease-worker.mjs","../research/xlit/browser-fixture-lease-worker.mjs"],["/editor-fixture.mjs","../research/xlit/editor-fixture.mjs"],["/editor-suggestions.mjs","../research/xlit/editor-suggestions.mjs"],["/hybrid.mjs","../research/xlit/hybrid.mjs"],["/public/transliteration.js","../public/transliteration.js"],["/public/text.js","../public/text.js"]])assets.set(path,['text/javascript;charset=utf-8',await readFile(new URL(file,import.meta.url))]);
const served=[];const headers={'Content-Security-Policy':"default-src 'none'; script-src 'self'; worker-src 'self'; connect-src 'none'; base-uri 'none'; object-src 'none'",'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'};
const server=http.createServer((req,res)=>{
 served.push(req.url);const asset=req.method==='GET'&&assets.get(req.url);
 if(!asset){res.writeHead(404,headers);res.end('Not found');return;}
 res.writeHead(200,{...headers,'Content-Type':asset[0]});res.end(asset[1]);
});
const profile=await mkdtemp(join(tmpdir(),'lp-xl-browser-'));let browser,ws,sequence=0;const pending=new Map();
async function until(fn,label,timeout=20000){const end=Date.now()+timeout;let last;while(Date.now()<end){try{const value=await fn();if(value)return value;}catch(e){last=e;}await delay(100);}throw new Error(label+' timed out'+(last?': '+last.message:''));}
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>{pending.delete(id);reject(new Error('CDP timeout: '+method));},10000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result.value;}
try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const origin='http://127.0.0.1:'+server.address().port,chrome=process.env.CHROME_BIN||'google-chrome';
 console.log(execFileSync(chrome,['--version'],{encoding:'utf8'}).trim());
 browser=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--disable-sync','--no-first-run','--no-default-browser-check','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
 browser.on('error',()=>{});
 const port=await until(async()=>{const p=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0];return /^\d+$/.test(p)?p:null;},'Chromium startup');
 const target=await until(async()=>{const a=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();return a.find(x=>x.type==='page')?.webSocketDebuggerUrl;},'Chromium target');
 ws=new WebSocket(target);await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',()=>reject(new Error('CDP socket failed')),{once:true});});
 const requests=[],exceptions=[];
 ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result);}}else if(m.method==='Network.requestWillBeSent')requests.push(m.params.request.url);else if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params.exceptionDetails.text);});
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Page.navigate',{url:origin+'/'});
 const result=await until(()=>evaluate('globalThis.lpWorkerResult'),'synthetic module worker exercise');
 assert.deepEqual(result,{ok:true,created:6,terminated:6,persistent:{created:4,terminated:4},verified:{creates:2,words:2,releases:2,live:0,corruptRefused:true,storage:{atomicInstall:true,verifiedRestore:true,corruptionRefused:true,queuedAbort:true,removed:true,actualNamespaceUntouched:true},lifecycle:{creates:2,words:2,releases:2,live:0,removed:true,actualNamespaceUntouched:true}},lease:{crossWorkerContention:true,released:true,recoveredAfterTermination:true},editor:{dictionaryFastPath:true,explicitInsert:true,staleSelectionRefused:true,cancelledResultRefused:true,recovered:true,compositionRefused:true}});assert.deepEqual(exceptions,[]);
 assert.ok(served.includes('/fixture-worker.mjs'));assert.ok(served.includes('/fixture-session-worker.mjs'));assert.ok(served.includes('/persistent-worker.mjs'));assert.ok(served.includes('/worker-protocol.mjs'));assert.ok(served.every(x=>assets.has(x)));
 assert.deepEqual(requests.filter(url=>/^https?:/.test(url)&&new URL(url).origin!==origin),[]);
 console.log('Xlit synthetic Chromium module worker PASS: structured clone, failure and invalid identity refusal, active request refusal, abort, timeout, recovery and six termination requests. No ONNX, real model, mobile or physical memory claim.');
 console.log('Xlit persistent Chromium worker PASS: session state reuse, graceful close, cancellation, failure retirement, fresh state after reopen and four termination requests. Synthetic only.');
 console.log('Xlit browser verified-session PASS: actual Web Crypto File digest, corruption refusal, synthetic ranked session pair, two predictions and release. No actual ONNX.');
 console.log('Xlit private synthetic model store PASS: atomic install, verified restore, corruption refusal, queued abort, explicit removal; actual model namespace untouched.');
 console.log('Xlit synthetic model lifecycle PASS: verified storage restore, reused session pair, two ranked predictions, release before removal; actual namespace untouched.');
 console.log('Xlit synthetic origin lease PASS: separate Chromium workers contend, release and recover after worker termination; no real model.');
 console.log('Xlit synthetic editor suggestion PASS: dictionary fast path, real worker transport, explicit single-use insertion, stale selection refusal, cancellation, recovery and composition refusal.');
}finally{
 if(ws){for(const p of pending.values()){clearTimeout(p.timer);p.reject(new Error('CDP closed'));}ws.close();}
 if(browser&&browser.exitCode===null&&browser.signalCode===null){browser.kill();await until(()=>browser.exitCode!==null||browser.signalCode!==null,'browser cleanup',5000).catch(()=>browser.kill('SIGKILL'));}
 server.closeAllConnections();await new Promise(resolve=>server.close(()=>resolve()));
 await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100});
}
