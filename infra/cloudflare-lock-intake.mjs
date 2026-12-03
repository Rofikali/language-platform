// Temporary PR-only lock intake; remove once frozen lock is reviewed. Never deploy.
import {spawnSync} from 'node:child_process';
import {mkdtemp,copyFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const root=await mkdtemp(join(tmpdir(),'lp-cf-lock-'));
try{
 await copyFile('infra/cloudflare-toolchain/package.json',join(root,'package.json'));
 const env={PATH:process.env.PATH,HOME:process.env.HOME,CI:'true',WRANGLER_SEND_METRICS:'false'};
 for(const key of ['COREPACK_HOME','PNPM_HOME','XDG_CACHE_HOME','SSL_CERT_FILE','SSL_CERT_DIR','NODE_EXTRA_CA_CERTS'])if(process.env[key])env[key]=process.env[key];
 const r=spawnSync('pnpm',['install','--lockfile-only','--ignore-scripts','--registry=https://registry.npmjs.org'],{cwd:root,env,encoding:'utf8',timeout:90000});
 assert.ifError(r.error);console.log(r.stdout);assert.equal(r.status,0,r.stderr);
 const lock=await readFile(join(root,'pnpm-lock.yaml'));assert.ok(lock.length>100&&lock.length<500000);
 console.log('LP_LOCK_BASE64 '+lock.toString('base64'));
 const a=spawnSync('pnpm',['audit','--json','--registry=https://registry.npmjs.org'],{cwd:root,env,encoding:'utf8',timeout:60000});
 assert.ifError(a.error);
 try{const report=JSON.parse(a.stdout);console.log('LP_AUDIT_SUMMARY '+JSON.stringify({status:a.status,metadata:report.metadata,error:report.error??null,advisories:Object.values(report.advisories??{}).map(x=>({module:x.module_name,severity:x.severity,title:x.title,url:x.url}))}));}catch{console.log('LP_AUDIT_UNAVAILABLE');}
}finally{await rm(root,{recursive:true,force:true,maxRetries:3,retryDelay:100});}
