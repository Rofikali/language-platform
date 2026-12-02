import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../docs/releases/free/',import.meta.url);
test('proposed static release register retains explicit unresolved gates and no deployment authorization',async()=>{
 const s=JSON.parse(await readFile(new URL('scope-register.json',root),'utf8'));
 assert.equal(s.schema,1);assert.equal(s.authorization,'NOT_AUTHORIZED');
 assert.deepEqual(s.gates.map(g=>g.id),['scope','source','language','devices','privacy','rights','security','hosting','support','authorization']);
 for(const gate of s.gates){assert.equal(gate.state,'PENDING');assert.ok(gate.evidence.length>20);}
 assert.ok(s.excluded.includes('ONNX model weights'));assert.ok(s.excluded.includes('neural transliteration'));
 assert.ok(s.conditional.includes('browser-local speech experiment'));assert.ok(s.included.includes('manual Assamese/English editor'));
});
test('unapproved privacy and terms remain review documents outside staged public assets',async()=>{
 for(const name of ['privacy-draft.md','terms-support-draft.md']){
  const text=await readFile(new URL(name,root),'utf8');
  assert.match(text,/NOT APPROVED FOR PUBLICATION/);
 }
});
