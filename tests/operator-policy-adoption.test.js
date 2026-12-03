import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../docs/releases/free/',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');
test('inherited operator policy distinguishes retention and Trash without claiming acceptance',async()=>{
 const [policy,privacy,terms,handoff,register]=await Promise.all(['operator-policy-adoption.md','privacy-draft.md','terms-support-draft.md','remaining-acceptance-handoff.md','scope-register.json'].map(read));
 assert.match(policy,/58a80e7b925235c283e1b9eaa86cc1b3480cba6a/);
 assert.match(policy,/12 calendar months after the \*\*last support interaction\*\*/);
 assert.match(policy,/Gmail Trash's normal additional lifecycle/);
 assert.match(policy,/NOT RUN/);
 assert.match(privacy,/12 calendar months after the last support interaction/);
 assert.match(terms,/12-calendar-month/);
 assert.match(handoff,/POLICY SELECTED; VERIFICATION PENDING/);
 const s=JSON.parse(register);
 assert.match(s.gates.find(g=>g.id==='support').evidence,/12 calendar months/);
 assert.match(s.gates.find(g=>g.id==='privacy').evidence,/Gmail Trash separate/);
});
