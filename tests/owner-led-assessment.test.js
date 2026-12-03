import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {assertReleaseState,assertApprovedBuild,assertNoDraftNotice} from '../infra/cloudflare-git-preflight.mjs';
const root=new URL('../docs/releases/free/',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');
test('owner-led policy retains obligations and current release controls',async()=>{
 const [policy,register,config]=await Promise.all([read('owner-led-release-assessment.md'),read('scope-register.json'),readFile('wrangler.jsonc','utf8')]);
 const r=JSON.parse(register),c=JSON.parse(config);
 assert.match(policy,/I approve the proposed owner-led release assessment/);
 assert.match(policy,/unresolved material risks remain blocking/);
 assert.match(policy,/No fabricated PASS/);
 assertReleaseState(r,c);
 assert.equal(r.gates.length,10);
 assert.equal(c.preview_urls,false);
 const unapproved={...r,authorization:'NOT_AUTHORIZED',gates:r.gates.map(g=>g.id==='authorization'?{...g,state:'PENDING'}:g)};
 assert.throws(()=>assertApprovedBuild({register:unapproved,config:{...c,workers_dev:false},commit:'a'.repeat(40),tree:'b'.repeat(64),env:{}}),/not authorized/);
 assert.throws(()=>assertNoDraftNotice('<section data-release-notice-status="draft">'),/draft public notice/);
});
test('observed v26 manifest is historical exact source evidence, not approval',async()=>{
 const m=JSON.parse(await read('observed-candidate-0086.json'));
 const hash=b=>createHash('sha256').update(b).digest('hex');
 assert.equal(m.sourceCommit,'38cafd882ee10be9f00124734f041685760b3d67');
 assert.equal(m.authorization,'REVIEW_ONLY_NOT_DEPLOYABLE');
 assert.equal(m.assets.length,18);
 assert.equal(m.treeSha256,'dc94d904d4955eb69add653a6854a7cd5e5bd24df756dafb6f99ce9ccb08a497');
 assert.equal(hash(JSON.stringify(m.assets)),m.treeSha256);
 for(const a of m.assets){
  const bytes=execFileSync('git',['show',m.sourceCommit+':public/'+a.path],{maxBuffer:26*1024*1024});
  assert.equal(bytes.length,a.bytes);
  assert.equal(hash(bytes),a.sha256);
 }
});
