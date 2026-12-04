import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const load=name=>JSON.parse(readFileSync(new URL('../docs/releases/free/'+name,import.meta.url),'utf8'));
test('shared operational evidence is pinned historical evidence, never imported publication authority',()=>{
 const e=load('shared-operator-evidence-2026-12-04.json');
 assert.equal(e.kind,'SHARED_OPERATIONAL_EVIDENCE_REVIEW_ONLY');
 assert.equal(e.source.repository,'Rofikali/imgengine');assert.match(e.source.commit,/^[a-f0-9]{40}$/);
 assert.equal(e.source.files.length,5);assert.equal(new Set(e.source.files.map(x=>x.path)).size,5);
 for(const f of e.source.files){assert.match(f.path,/^docs\/releases\/free\/v1\.0\.0\/[A-Za-z0-9_.-]+$/);assert.match(f.blob,/^[a-f0-9]{40}$/);}
 assert.equal(e.target.repository,'Rofikali/language-platform');
 assert.equal(e.target.publicTreeSha256,load('observed-candidate-0114.json').treeSha256);
 assert.equal(e.target.sourceAuthorization,'NOT_AUTHORIZED');
 assert.equal(e.account.latestAccountStateVerified,false);assert.equal(e.account.billableCharges,null);
 assert.equal(e.mailbox.liveRehearsal,'PARTIAL');assert.equal(e.mailbox.caseG.reminderDeliveryLocated,true);
 assert.equal(e.mailbox.caseG.trashTransitionTime,null);assert.equal(e.mailbox.caseG.dueDateOperatorReview,null);assert.equal(e.mailbox.caseG.permanentDeletion,null);
 assert.equal(e.mailbox.languagePlatformRoutingVerified,false);assert.equal(e.legal.targetLegalClearance,false);
 assert.equal(e.boundaries.reuseSharedFactsOnly,true);
 for(const k of ['copyProductAssets','copyHostingMethod','copyReleaseApproval','copyPrivateMailOrAccountIds','gatePromotion','deploy','additionalSpend'])assert.equal(e.boundaries[k],false);
});
test('rights delta reuses unchanged asset evidence and isolates actual changed files',()=>{
 const d=load('public-rights-delta-0115.json'),a=load(d.baselineManifest),b=load(d.currentManifest);
 assert.equal(a.treeSha256,d.baselinePublicTreeSha256);assert.equal(b.treeSha256,d.currentPublicTreeSha256);
 const old=new Map(a.assets.map(x=>[x.path,x.sha256])),now=new Map(b.assets.map(x=>[x.path,x.sha256]));
 assert.deepEqual([...now.keys()].filter(p=>!old.has(p)),d.newAssets);
 assert.deepEqual([...old.keys()].filter(p=>!now.has(p)),d.removedAssets);
 assert.deepEqual([...now].filter(([p,h])=>old.has(p)&&old.get(p)!==h).map(([p])=>p),d.changed.map(x=>x.path));
 assert.equal([...now].filter(([p,h])=>old.get(p)===h).length,d.unchangedCount);
 assert.equal(d.rightsClearance,'PENDING');assert.equal(d.authorization,'REVIEW_ONLY_NOT_DEPLOYABLE');
});
