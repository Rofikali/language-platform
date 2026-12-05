// Review-only diagnostic, inspired by IMGENGINE's independent preflight evidence.
// This is not a substitute for approvedCheckout or the external owner decision.
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {assertReleaseState,hasDraftNotice,readReleaseCheckout,RELEASE_BRANCH} from './cloudflare-git-preflight.mjs';
export function summarizeReleaseReadiness({identity,register,config,html}){
 assertReleaseState(register,config);
 assert.ok(typeof identity?.commit==='string'&&/^[a-f0-9]{40}$/.test(identity.commit),'Invalid source commit');
 assert.ok(typeof identity?.tree==='string'&&/^[a-f0-9]{64}$/.test(identity.tree),'Invalid public tree');
 assert.equal(typeof html,'string');
 const pendingGates=register.gates.filter(g=>g.state==='PENDING').map(g=>g.id);
 const draft=hasDraftNotice(html);
 const blockers=[...(register.authorization==='NOT_AUTHORIZED'?['register-not-authorized']:[]),...pendingGates.map(id=>'gate:'+id),...(draft?['draft-public-notice']:[]),...(!config.workers_dev?['public-endpoint-disabled']:[])];
 return {
  schema:1,kind:'REVIEW_ONLY_NOT_DEPLOYABLE',sourceCommit:identity.commit,publicTreeSha256:identity.tree,
  registerAuthorization:register.authorization,productionBranch:RELEASE_BRANCH,
  workersDevConfigured:config.workers_dev,previewUrlsConfigured:config.preview_urls,optionalObservabilityEnabled:config.observability.enabled,
  draftPublicNotice:draft,gateStates:register.gates.map(({id,state})=>({id,state})),pendingGates,blockers,
  externalApproval:'NOT_EVALUATED',providerAccountAndHostedChecks:'NOT_EVALUATED',deploymentAuthority:'NONE'
 };
}
export async function collectReleaseReadiness(){
 const checkout=await readReleaseCheckout();
 const html=await readFile('public/index.html','utf8');
 return summarizeReleaseReadiness({...checkout,html});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  assert.equal(process.argv.length,2);
  console.log(JSON.stringify(await collectReleaseReadiness(),null,2));
 }catch{
  console.error(JSON.stringify({schema:1,kind:'REVIEW_ONLY_NOT_DEPLOYABLE',status:'SOURCE_OR_CONFIGURATION_REFUSED',deploymentAuthority:'NONE'}));
  process.exitCode=1;
 }
}
