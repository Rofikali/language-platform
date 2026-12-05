import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {summarizeReleaseReadiness} from '../infra/release-readiness.mjs';
const cfg=JSON.parse(await readFile('wrangler.jsonc','utf8'));
const reg=JSON.parse(await readFile('docs/releases/free/scope-register.json','utf8'));
const identity={commit:'a'.repeat(40),tree:'b'.repeat(64)};
const gateIds=reg.gates.map(g=>g.id);
function input(){return {identity,config:{...cfg,workers_dev:false},register:{...reg,authorization:'NOT_AUTHORIZED',gates:reg.gates.map((g,i)=>({...g,state:i===0?'APPROVED':'PENDING',evidence:'Synthetic private review string must not be emitted.'}))},html:'<section data-release-notice-status="draft">'};}
test('review report lists all pending gates, draft and disabled endpoint before approval refusal',()=>{
 const x=input(),report=summarizeReleaseReadiness(x);
 assert.deepEqual(report.pendingGates,gateIds.slice(1));
 assert.deepEqual(report.blockers,['register-not-authorized',...gateIds.slice(1).map(g=>'gate:'+g),'draft-public-notice','public-endpoint-disabled']);
 assert.equal(report.kind,'REVIEW_ONLY_NOT_DEPLOYABLE');assert.equal(report.deploymentAuthority,'NONE');
 assert.equal(report.externalApproval,'NOT_EVALUATED');assert.equal(report.providerAccountAndHostedChecks,'NOT_EVALUATED');
 assert.equal(report.productionBranch,'production/free');assert.equal(report.previewUrlsConfigured,false);
 assert.ok(!JSON.stringify(report).includes('Synthetic private review string'));
});
test('partial gate acceptance changes only the recorded pending gate list',()=>{
 const x=input();x.register.gates[1].state='APPROVED';
 const report=summarizeReleaseReadiness(x);
 assert.deepEqual(report.pendingGates,gateIds.slice(2));assert.equal(report.deploymentAuthority,'NONE');
 assert.equal(report.registerAuthorization,'NOT_AUTHORIZED');
});
test('report distinguishes approved register from actual deployment authorization and retains draft refusal',()=>{
 const x=input();x.register.authorization='AUTHORIZED';x.register.gates.forEach(g=>g.state='APPROVED');x.config.workers_dev=true;
 const draft=summarizeReleaseReadiness(x);assert.deepEqual(draft.blockers,['draft-public-notice']);
 x.html='<section>Reviewed fixture</section>';const clean=summarizeReleaseReadiness(x);
 assert.deepEqual(clean.blockers,[]);assert.equal(clean.deploymentAuthority,'NONE');assert.equal(clean.externalApproval,'NOT_EVALUATED');
});
test('review report refuses inconsistent release controls and invalid source identities',()=>{
 for(const mutate of [x=>x.config.workers_dev=true,x=>x.config.preview_urls=true,x=>x.register.gates.reverse(),x=>x.identity={...identity,tree:'invalid'}]){
  const x=input();mutate(x);assert.throws(()=>summarizeReleaseReadiness(x));
 }
});
