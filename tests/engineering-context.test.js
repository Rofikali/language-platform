import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
test('prior contract is preserved at exact Git blob identity',async()=>{
 const b=await readFile(new URL('docs/engineering/history/agents-0093.md',root));
 const hash=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
 assert.equal(hash,'953d684671d8de7e127ad2d590189b75fd916114');
});
test('root entry point stays bounded and retains critical policy routes',async()=>{
 const b=await readFile(new URL('AGENTS.md',root)); const s=b.toString('utf8');
 assert.ok(b.length<24*1024);
 for(const phrase of ['## Manual continuation','## Package manager and WASM policy','## Current owner-approved writing-only scope','## Current owner-led release governance','## Release candidate control','## Offline and model gates','## Review lenses','no force pushes','both CI checks','no permission expansion by omission','ENG-02 independent handoff evidence is recorded','prior ADR-0023','Owner-operated Codespaces research section','0063','0071–0076','Routes are non-exhaustive'])assert.ok(s.includes(phrase),phrase);
 for(const p of ['SPEC.md','next.md','docs/engineering/continuation-roadmap.md','docs/engineering/autonomous-methodology.md','docs/engineering/context-routing.md','docs/engineering/handoff-checkpoint.md','docs/releases/free/evidence-matrix.md','docs/releases/free/remaining-acceptance-handoff.md','docs/releases/free/owner-led-release-assessment.md','docs/releases/free/owner-notice-policy-2026-12-03.md','SOURCE-LICENSE.md','docs/engineering/history/agents-0093.md'])await access(new URL(p,root));
});
