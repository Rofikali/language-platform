// Future approved Git-connected build preparation only. Never invoke a live deploy.
import {spawnSync} from 'node:child_process';
import {mkdtemp,mkdir,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {approvedCheckout,assertPristineToolchain} from './cloudflare-git-preflight.mjs';
export function assertZeroAuditResult(report){
 let a;try{a=JSON.parse(report.stdout);}catch{throw Error('Registry audit returned invalid JSON');}
 const v=a?.metadata?.vulnerabilities,levels=['info','low','moderate','high','critical'];
 assert.ok(v&&levels.every(k=>Number.isSafeInteger(v[k])&&v[k]>=0),'Missing/invalid audit metadata');
 assert.ok(!a.error&&Number.isSafeInteger(a.metadata.totalDependencies)&&a.metadata.totalDependencies>0,'Unknown audit result');
 assert.equal(report.status,0,'Registry audit found vulnerabilities or failed');
 assert.ok(Object.values(v).every(x=>x===0),'Known vulnerability in deployment toolchain');
 assert.ok(!a.advisories||Object.keys(a.advisories).length===0,'Unexpected advisory records');
 return {total:a.metadata.totalDependencies,vulnerabilities:v};
}
// Injectable sequencing for tests. Production CLI uses the actual approvedCheckout, not synthetic fixtures.
export async function prepareBuild(steps){
 const identity=await steps.preflight();
 await steps.checkPin();
 await steps.audit();
 await steps.install();
 await steps.verifyInstalled();
 assert.deepEqual(await steps.preflight(),identity,'Source identity changed during build preparation');
 return identity;
}
async function runApprovedPreparation(){
 // Refuse before creating directories or running any package manager process.
 const identity=await approvedCheckout();
 await assertPristineToolchain();
 assert.equal(process.versions.node.split('.')[0],'22','Node 22 required for approved build');
 const tool=resolve('infra/cloudflare-toolchain'),home=await mkdtemp(join(tmpdir(),'lp-build-home-'));
 try{
  const config=join(home,'config');await mkdir(config);
  const env={PATH:process.env.PATH,HOME:home,XDG_CONFIG_HOME:config,CI:'true',WRANGLER_SEND_METRICS:'false'};
  for(const k of ['COREPACK_HOME','PNPM_HOME','SSL_CERT_FILE','SSL_CERT_DIR','NODE_EXTRA_CA_CERTS'])if(process.env[k])env[k]=process.env[k];
  if(!env.COREPACK_HOME&&process.env.HOME)env.COREPACK_HOME=join(process.env.HOME,'.cache','node','corepack');
  const registry='--registry=https://registry.npmjs.org';
  function run(args,timeout){
   const r=spawnSync('pnpm',args,{cwd:tool,env,encoding:'utf8',timeout,maxBuffer:4*1024*1024});
   assert.ifError(r.error);return r;
  }
  const prepared=await prepareBuild({
   preflight:async()=>{const current=await approvedCheckout();assert.deepEqual(current,identity,'Source changed after initial authorization');return current;},
   checkPin:()=>{const r=run(['--version'],30000);assert.equal(r.status,0,'Pinned package manager unavailable');assert.equal(r.stdout.trim(),'10.32.0');},
   audit:()=>{const a=assertZeroAuditResult(run(['audit','--json',registry],60000));console.log('Approved-build registry audit: '+JSON.stringify(a));},
   install:()=>{const r=run(['install','--frozen-lockfile','--ignore-scripts',registry],120000);assert.equal(r.status,0,'Frozen installation failed');},
   verifyInstalled:async()=>{const p=JSON.parse(await readFile(join(tool,'node_modules','wrangler','package.json'),'utf8'));assert.equal(p.name,'wrangler');assert.equal(p.version,'4.169.1');}
  });
  console.log('Guarded build preparation passed for '+prepared.commit+'; no deployment performed.');
 }finally{await rm(home,{recursive:true,force:true,maxRetries:3,retryDelay:100});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{assert.equal(process.argv.length,2,'Unexpected build arguments');await runApprovedPreparation();}
 catch(e){console.error('Cloudflare build preparation blocked: '+e.message);process.exitCode=1;}
}
