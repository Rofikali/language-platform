// Review only: actual Wrangler CLI dry run in a disposable directory; never deploy.
import {spawnSync} from 'node:child_process';
import {mkdtemp,cp,rm,readFile,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {assertStaticConfiguration,verifyCheckout,RELEASE_BRANCH} from './cloudflare-git-preflight.mjs';
import {PUBLIC_FILES} from '../public/static-assets.js';
const version='4.169.1';
const {commit,tree}=await verifyCheckout();
const config=JSON.parse(await readFile('wrangler.jsonc','utf8'));
assertStaticConfiguration(config);assert.equal(config.workers_dev,false);
const blocked=spawnSync(process.execPath,['infra/cloudflare-git-preflight.mjs'],{
 env:{PATH:process.env.PATH,WORKERS_CI_BRANCH:RELEASE_BRANCH,WORKERS_CI_COMMIT_SHA:commit,LP_APPROVED_COMMIT:commit,LP_APPROVED_TREE_SHA256:tree},encoding:'utf8',timeout:30000
});
assert.ifError(blocked.error);assert.equal(blocked.status,1);assert.match(blocked.stderr,/Publication blocked: release register is not authorized/);
console.log('Actual build preflight PASS: exact checkout and matching synthetic identity still refuse unauthorized publication.');
const root=await mkdtemp(join(tmpdir(),'lp-wrangler-review-'));
try{
 await mkdir(join(root,'public'));
 for(const p of PUBLIC_FILES)await cp('public/'+p,join(root,'public',p),{errorOnExist:true,force:false});
 for(const p of ['wrangler.jsonc','package.json','pnpm-lock.yaml'])await cp(p,join(root,p),{errorOnExist:true,force:false});
 // Explicit env allowlist: no provider token, account ID, API key, GitHub token or inherited NODE_OPTIONS.
 const env={PATH:process.env.PATH,HOME:process.env.HOME,CI:'true',WRANGLER_SEND_METRICS:'false'};
 for(const key of ['COREPACK_HOME','PNPM_HOME','XDG_CACHE_HOME','SSL_CERT_FILE','SSL_CERT_DIR','NODE_EXTRA_CA_CERTS'])if(process.env[key])env[key]=process.env[key];
 const pin=spawnSync('pnpm',['--version'],{cwd:root,env,encoding:'utf8',timeout:30000});
 assert.ifError(pin.error);assert.equal(pin.status,0);assert.equal(pin.stdout.trim(),'10.32.0');
 const result=spawnSync('pnpm',['dlx','wrangler@'+version,'deploy','--dry-run','--config','wrangler.jsonc','--outdir','out'],{
  cwd:root,env,stdio:'inherit',timeout:150000
 });
 assert.ifError(result.error);assert.equal(result.status,0,'Wrangler dry run failed');
 console.log('Wrangler '+version+' dry run PASS: isolated static configuration, no live deployment.');
}finally{await rm(root,{recursive:true,force:true,maxRetries:3,retryDelay:100});}
assert.deepEqual(await verifyCheckout(),{commit,tree},'Source changed during review');
console.log('Source unchanged after disposable review; no production authorization.');
