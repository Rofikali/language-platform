import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,writeFile,mkdir,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {inspectSupplementaryNotices} from '../infra/cloudflare-license-inventory.mjs';
const root=new URL('../docs/releases/free/',import.meta.url);
test('separate source-license decision records retained rights without granting release',async()=>{
 const p=JSON.parse(await readFile(new URL('owner-source-license-2026-12-03.json',root),'utf8'));
 const m=JSON.parse(await readFile(new URL('observed-candidate-0074.json',root),'utf8'));
 const historical=JSON.parse(await readFile(new URL('owner-provenance-2026-12-03.json',root),'utf8'));
 assert.equal(p.project,'Rofikali/language-platform');assert.equal(p.observedPublicTreeSha256,m.treeSha256);
 assert.equal(p.sourceLicenseDecision,'RETAIN_PROJECT_OWNED_RIGHTS_NO_GENERAL_OPEN_SOURCE_LICENSE');
 assert.equal(p.websiteUseIntent,'FREE_TO_USE');assert.equal(p.independentRightsReview,'PENDING');assert.equal(p.deploymentAuthorization,'NOT_AUTHORIZED');
 assert.equal(historical.sourceLicenseDecision,'PENDING');
 const policy=await readFile(new URL('../SOURCE-LICENSE.md',import.meta.url),'utf8');
 assert.match(policy,/No general open-source license is granted/);assert.match(policy,/Third-party material remains subject/);assert.match(policy,/No deployment authorized/);
});
test('supplementary notice scan records nested metadata and skips linked and dependency content',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'lp-notice-test-'));
 try{
  await mkdir(join(dir,'dist','licenses'),{recursive:true});await mkdir(join(dir,'node_modules'));
  await writeFile(join(dir,'dist','licenses','lib.txt'),'synthetic license');await writeFile(join(dir,'dist','THIRD_PARTY_NOTICES.txt'),'notice');
  await writeFile(join(dir,'node_modules','LICENSE'),'do not inspect');await writeFile(join(dir,'ordinary.txt'),'unrelated');
  await symlink('ordinary.txt',join(dir,'LICENSE'));
  const r=await inspectSupplementaryNotices(dir);
  assert.deepEqual(r.findings.map(x=>x.path).sort(),['dist/THIRD_PARTY_NOTICES.txt','dist/licenses/lib.txt']);
  assert.equal(r.findings.find(x=>x.path.endsWith('lib.txt')).sha256,createHash('sha256').update('synthetic license').digest('hex'));assert.equal(r.truncated,false);
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('supplementary notice scan flags oversized evidence rather than silently clearing it',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'lp-notice-bound-'));
 try{await writeFile(join(dir,'NOTICE'),Buffer.alloc(2*1024*1024+1));const r=await inspectSupplementaryNotices(dir);assert.equal(r.truncated,true);assert.deepEqual(r.findings,[]);}
 finally{await rm(dir,{recursive:true,force:true});}
});
