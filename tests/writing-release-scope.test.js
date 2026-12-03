import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PUBLIC_FILES,HTTP_TYPES,SHELL_PATHS} from '../public/static-assets.js';
import {cachePath} from '../public/offline-policy.js';
const excluded=["audio-analysis.js","audio-controller.js","audio-energy.js","audio-resample.js","audio-ui.js","audio-wav.js","audio-worker.js","microphone-controller.js","microphone-lock.js","microphone-pcm.js","microphone-worklet.js","speech.js"];
test('excluded modules preserved as research and absent from all three static inventories',async()=>{
 for(const path of excluded){
  assert.ok(!PUBLIC_FILES.includes(path));
  assert.ok(!Object.hasOwn(HTTP_TYPES,'/'+path));
  assert.ok(!SHELL_PATHS.includes('/'+path));
  assert.equal(cachePath('https://example.test/'+path,'GET','https://example.test'),null);
  assert.ok((await readFile('research/audio-speech/'+path)).length>0);
 }
});
test('writing UI and entry point contain no executable audio or speech path',async()=>{
 const html=await readFile('public/index.html','utf8'),app=await readFile('public/app.js','utf8');
 assert.doesNotMatch(html,/id="(?:speech-heading|audio-heading|start|stop|mic-start|audio-file)"|src="[^"]*(?:audio-|microphone-|speech\.js)/);
 assert.doesNotMatch(app,/SpeechRecognition|localRecognition|microphoneLock|getUserMedia|AudioWorklet|\.\/speech\.js/);
 for(const id of ['editor','keyboard','roman','download','download-docx','print','enable-offline'])assert.ok(html.includes('id="'+id+'"'));
});
test('writing release headers prohibit microphone and dynamic evaluation',async()=>{
 const headers=await readFile('public/_headers','utf8');
 assert.match(headers,/Permissions-Policy: microphone=\(\), camera=\(\), geolocation=\(\)/);
 assert.match(headers,/script-src 'self';/);
 assert.doesNotMatch(headers,/wasm-unsafe-eval|'unsafe-eval'/);
});
