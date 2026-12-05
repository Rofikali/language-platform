// Review only: frozen, audited isolated deployment toolchain and real CLI dry run. Never deploy.
import {spawnSync} from 'node:child_process';
import {mkdtemp,cp,rm,readFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {readReleaseCheckout,verifyCheckout,RELEASE_BRANCH} from './cloudflare-git-preflight.mjs';
import {summarizeReleaseReadiness} from './release-readiness.mjs';
import {PUBLIC_FILES} from '../public/static-assets.js';
import {verifyLocalCloudflare} from './cloudflare-local-smoke.mjs';
import {inventoryInstalledToolchain} from './cloudflare-license-inventory.mjs';
import {assertZeroAuditResult} from './cloudflare-build-prepare.mjs';
import {collectRegistryNoticeLeads} from './cloudflare-registry-notice-leads.mjs';
const version='4.169.1';
const registry='--registry=https://registry.npmjs.org';
const checkout=await readReleaseCheckout();
const {identity:{commit,tree},register}=checkout;
// Retain every pending gate before the expected guarded refusal.
const readiness=summarizeReleaseReadiness({...checkout,html:await readFile('public/index.html','utf8')});
console.log('LP_RELEASE_READINESS '+JSON.stringify(readiness));
const blocked=spawnSync(process.execPath,['infra/cloudflare-git-preflight.mjs'],{
 env:{PATH:process.env.PATH,WORKERS_CI_BRANCH:RELEASE_BRANCH,WORKERS_CI_COMMIT_SHA:commit,LP_APPROVED_COMMIT:'',LP_APPROVED_TREE_SHA256:''},encoding:'utf8',timeout:30000
});
assert.ifError(blocked.error);assert.equal(blocked.status,1);assert.match(blocked.stderr,register.authorization==='NOT_AUTHORIZED'?/Publication blocked: release register is not authorized/:/No matching exact-source owner approval/);
console.log('Actual build preflight PASS: exact checkout without external approval refuses publication.');
const refusedBuild=spawnSync(process.execPath,['infra/cloudflare-build-prepare.mjs'],{
 env:{PATH:process.env.PATH,WORKERS_CI_BRANCH:RELEASE_BRANCH,WORKERS_CI_COMMIT_SHA:commit,LP_APPROVED_COMMIT:'',LP_APPROVED_TREE_SHA256:''},encoding:'utf8',timeout:30000
});
assert.ifError(refusedBuild.error);assert.equal(refusedBuild.status,1);
assert.match(refusedBuild.stderr,register.authorization==='NOT_AUTHORIZED'?/Publication blocked: release register is not authorized/:/No matching exact-source owner approval/);
assert.doesNotMatch(refusedBuild.stdout,/package manager|registry audit|frozen install/);
console.log('Actual Cloudflare build preparation PASS: refuses without external approval before toolchain work.');

const root=await mkdtemp(join(tmpdir(),'lp-wrangler-review-'));
try{
 const tool=join(root,'infra/cloudflare-toolchain'),home=join(root,'home');
 await mkdir(tool,{recursive:true});await mkdir(home);await mkdir(join(root,'public'));
 for(const p of PUBLIC_FILES)await cp('public/'+p,join(root,'public',p),{errorOnExist:true,force:false});
 await cp('wrangler.jsonc',join(root,'wrangler.jsonc'),{errorOnExist:true,force:false});
 for(const p of ['package.json','pnpm-lock.yaml'])await cp('infra/cloudflare-toolchain/'+p,join(tool,p),{errorOnExist:true,force:false});
 const locked=await readFile(join(tool,'pnpm-lock.yaml'));
 const manifest=JSON.parse(await readFile(join(tool,'package.json'),'utf8'));
 assert.equal(manifest.devDependencies.wrangler,version);assert.equal(manifest.pnpm.overrides['miniflare>ws'],'8.23.0');
 assert.match(locked.toString('utf8'),/ws@8\.23\.0/);assert.doesNotMatch(locked.toString('utf8'),/ws@8\.21\.0|tarball:|git\+/);
 // Isolated HOME and config; no provider token, account ID, API key, GitHub token or inherited NODE_OPTIONS.
 const env={PATH:process.env.PATH,HOME:home,XDG_CONFIG_HOME:join(home,'config'),CI:'true',WRANGLER_SEND_METRICS:'false'};
 for(const key of ['COREPACK_HOME','PNPM_HOME','SSL_CERT_FILE','SSL_CERT_DIR','NODE_EXTRA_CA_CERTS'])if(process.env[key])env[key]=process.env[key];
 if(!env.COREPACK_HOME&&process.env.HOME)env.COREPACK_HOME=join(process.env.HOME,'.cache','node','corepack');
 function run(command,args,cwd=tool,timeout=90000){
  const r=spawnSync(command,args,{cwd,env,encoding:'utf8',timeout,maxBuffer:4*1024*1024});
  assert.ifError(r.error);return r;
 }
 const pin=run('pnpm',['--version'],tool,30000);
 assert.equal(pin.status,0,pin.stderr);assert.equal(pin.stdout.trim(),'10.32.0');
 const report=run('pnpm',['audit','--json',registry],tool,60000);
 const audit=assertZeroAuditResult(report);
 console.log('Deployment toolchain registry audit: '+JSON.stringify(audit));
 const install=run('pnpm',['install','--frozen-lockfile','--ignore-scripts',registry],tool,120000);
 console.log(install.stdout);assert.equal(install.status,0,install.stderr);
 const installed=JSON.parse(await readFile(join(tool,'node_modules','wrangler','package.json'),'utf8'));assert.equal(installed.version,version);
 const inventory=await inventoryInstalledToolchain(tool);
 for(const row of inventory.packages)console.log('LP_TOOL_LICENSE '+JSON.stringify(row));
 console.log('Deployment toolchain license inventory (review only): '+JSON.stringify(inventory.summary));
 for(const row of inventory.supplementary)console.log('LP_TOOL_SUPPLEMENTARY_NOTICE '+JSON.stringify(row));
 console.log('Supplementary notice review (not clearance): '+JSON.stringify({packages:inventory.supplementary.length,withFindings:inventory.supplementary.filter(x=>x.findings.length>0).length,withoutFindings:inventory.supplementary.filter(x=>!x.findings.length).map(x=>x.package),truncated:inventory.supplementary.filter(x=>x.truncated).map(x=>x.package)}));
 const leads=await collectRegistryNoticeLeads(inventory,locked.toString('utf8'));
 for(const row of leads)console.log('LP_TOOL_UPSTREAM_LEAD '+JSON.stringify(row));
 console.log('Exact registry notice leads (not clearance): '+JSON.stringify({total:leads.length,matched:leads.filter(x=>x.state==='METADATA_MATCH').length,unresolved:leads.filter(x=>x.state!=='METADATA_MATCH').map(x=>({package:x.package,state:x.state})),sourceRevisionReported:leads.filter(x=>x.gitHead).length}));
 const result=run(join(tool,'node_modules','.bin','wrangler'),['deploy','--dry-run','--config','wrangler.jsonc','--outdir','out'],root,120000);
 console.log(result.stdout);if(result.stderr)console.log(result.stderr);assert.equal(result.status,0,'Wrangler dry run failed');
 await verifyLocalCloudflare({root,wrangler:join(tool,'node_modules','.bin','wrangler'),env});
 assert.deepEqual(await readFile(join(tool,'pnpm-lock.yaml')),locked,'Frozen lock changed');
 console.log('Frozen Wrangler '+version+' dry run PASS: SHA-256 '+createHash('sha256').update(locked).digest('hex')+'; isolated HOME, no live deployment.');
}finally{await rm(root,{recursive:true,force:true,maxRetries:3,retryDelay:100});}
assert.deepEqual(await verifyCheckout(),{commit,tree},'Source changed during review');
console.log('Source unchanged after disposable review; no production authorization.');
