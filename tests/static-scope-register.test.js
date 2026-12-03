import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {assertReleaseState} from '../infra/cloudflare-git-preflight.mjs';
const root=new URL('../docs/releases/free/',import.meta.url);
test('approved writing scope and current release gate state are consistent',async()=>{
 const s=JSON.parse(await readFile(new URL('scope-register.json',root),'utf8'));
 const config=JSON.parse(await readFile('wrangler.jsonc','utf8'));assertReleaseState(s,config);
 assert.deepEqual(s.gates.map(g=>g.id),['scope','source','language','devices','privacy','rights','security','hosting','support','authorization']);
 assert.ok(s.excluded.includes('ONNX model weights'));assert.ok(s.excluded.includes('neural transliteration'));
 assert.deepEqual(s.conditional,[]);for(const feature of ['browser-local speech experiment','local WAV signal analysis','microphone signal analysis'])assert.ok(s.excluded.includes(feature));assert.ok(s.included.includes('manual Assamese/English editor'));
});
test('unapproved privacy and terms remain review documents outside staged public assets',async()=>{
 for(const name of ['privacy-draft.md','terms-support-draft.md']){
  const text=await readFile(new URL(name,root),'utf8');
  assert.match(text,/NOT APPROVED FOR PUBLICATION/);
 }
});
