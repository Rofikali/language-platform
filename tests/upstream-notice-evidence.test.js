import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {lockedIntegrity} from '../infra/cloudflare-registry-notice-leads.mjs';
test('historical exact registry and upstream sources remain review-only and lock-bound',async()=>{
 const r=JSON.parse(await readFile('docs/licensing/observed-upstream-notice-sources-0082.json','utf8'));
 const lock=await readFile('infra/cloudflare-toolchain/pnpm-lock.yaml','utf8');
 const historical=JSON.parse(await readFile('docs/licensing/observed-supplementary-notices-0081.json','utf8'));
 assert.equal(r.authorization,'REVIEW_ONLY');assert.equal(r.independentRightsReview,'PENDING');assert.equal(r.lockSha256,historical.lockSha256);
 assert.equal(r.registryLeads.length,11);assert.equal(r.sourceObservations.length,11);
 const ids=r.registryLeads.map(x=>x.package).sort();
 assert.deepEqual(ids,historical.packages.map(x=>x.package).sort());assert.deepEqual(ids,r.sourceObservations.map(x=>x.package).sort());
 for(const lead of r.registryLeads){assert.equal(lead.state,'METADATA_MATCH');assert.equal(lead.integrity,lockedIntegrity(lock,lead.package));}
 for(const row of r.sourceObservations){assert.match(row.commit,/^[a-f0-9]{40}$/);assert.ok(row.limitation.length>20);assert.ok(row.files.length>0);for(const f of row.files)assert.match(f.blob,/^[a-f0-9]{40}$/);}
 const sharp=r.sourceObservations.find(x=>x.package.startsWith('@img/sharp-libvips-'));
 assert.ok(sharp.files.some(x=>x.path==='THIRD-PARTY-NOTICES.md'));assert.match(sharp.limitation,/does not relicense/);
 assert.match(r.sourceObservations.find(x=>x.package==='tr46@0.0.3').limitation,/unresolved/);
});
