import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {inspectPackage} from '../infra/cloudflare-license-inventory.mjs';
const root=new URL('../docs/releases/free/',import.meta.url);
test('owner provenance is source-bound evidence, not rights or deployment approval',async()=>{
 const p=JSON.parse(await readFile(new URL('owner-provenance-2026-12-03.json',root),'utf8'));
 const m=JSON.parse(await readFile(new URL('observed-candidate-0074.json',root),'utf8'));
 const r=JSON.parse(await readFile(new URL('scope-register.json',root),'utf8'));
 assert.equal(p.evidenceType,'OWNER_DECLARATION');assert.equal(p.project,'Rofikali/language-platform');
 assert.equal(p.observedPublicTreeSha256,m.treeSha256);assert.match(p.observedSourceCommit,/^[a-f0-9]{40}$/);
 assert.match(p.statement,/not knowingly copied/);assert.match(p.statement,/not deployment/);
 assert.equal(p.independentRightsReview,'PENDING');assert.equal(p.sourceLicenseDecision,'PENDING');
 assert.equal(p.deploymentAuthorization,'NOT_AUTHORIZED');assert.equal(r.authorization,'NOT_AUTHORIZED');
 assert.equal(r.gates.find(g=>g.id==='rights').state,'PENDING');
});
test('license inventory hashes notice bytes and reports unknown metadata without declaring rights',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'lp-license-test-'));
 try{
  await writeFile(join(dir,'package.json'),JSON.stringify({name:'@test/example',version:'1.2.3',license:'MIT'}));
  await writeFile(join(dir,'LICENSE'),'synthetic notice');
  const p=await inspectPackage(dir);
  assert.deepEqual(p,{name:'@test/example',version:'1.2.3',declaredLicense:'MIT',notices:[{name:'LICENSE',bytes:16,sha256:createHash('sha256').update('synthetic notice').digest('hex')}]});
  await writeFile(join(dir,'package.json'),JSON.stringify({name:'@test/example',version:'1.2.3'}));
  assert.equal((await inspectPackage(dir)).declaredLicense,null);
 }finally{await rm(dir,{recursive:true,force:true});}
});
