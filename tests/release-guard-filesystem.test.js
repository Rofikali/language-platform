// Real Git/source guard against disposable synthetic checkouts; no network or deployment.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdtemp,mkdir,writeFile,readFile,rm,rename,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {PUBLIC_FILES} from '../public/static-assets.js';
const guard=fileURLToPath(new URL('../infra/cloudflare-git-preflight.mjs',import.meta.url));
const build=fileURLToPath(new URL('../infra/cloudflare-build-prepare.mjs',import.meta.url));
const readiness=fileURLToPath(new URL('../infra/release-readiness.mjs',import.meta.url));
const cfg=JSON.parse(await readFile('wrangler.jsonc','utf8'));
const reg=JSON.parse(await readFile('docs/releases/free/scope-register.json','utf8'));
const digest=b=>createHash('sha256').update(b).digest('hex');
async function fixture(fn){
 const root=await mkdtemp(join(tmpdir(),'lp-guard-fixture-'));
 try{
  const git=(args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  for(const p of ['public','docs/releases/free','infra/cloudflare-toolchain'])await mkdir(join(root,p),{recursive:true});
  await writeFile(join(root,'.gitignore'),'.env*\n.dev.vars*\n.npmrc\nnode_modules/\n*.log\n');
  const rows=[];
  for(const p of PUBLIC_FILES){const bytes=Buffer.from('synthetic asset '+p);await writeFile(join(root,'public',p),bytes);rows.push({path:p,bytes:bytes.length,sha256:digest(bytes)});}
  await writeFile(join(root,'wrangler.jsonc'),JSON.stringify({...cfg,workers_dev:true}));
  const register={...reg,authorization:'AUTHORIZED',gates:reg.gates.map(g=>({...g,state:'APPROVED',evidence:'Synthetic fixture only; not actual release evidence.'}))};
  await writeFile(join(root,'docs/releases/free/scope-register.json'),JSON.stringify(register));
  await writeFile(join(root,'infra/cloudflare-toolchain/package.json'),'{"private":true}');
  await writeFile(join(root,'infra/cloudflare-toolchain/pnpm-lock.yaml'),'# synthetic lock only\n');
  git(['init','-q']);git(['add','.']);git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','-c','commit.gpgsign=false','commit','-qm','synthetic review fixture']);
  const commit=git(['rev-parse','HEAD']),tree=digest(JSON.stringify(rows));
  const env={PATH:process.env.PATH,HOME:process.env.HOME,WORKERS_CI_BRANCH:'production/free',WORKERS_CI_COMMIT_SHA:commit,LP_APPROVED_COMMIT:commit,LP_APPROVED_TREE_SHA256:tree};
  const run=(args=[guard],overrides={})=>{const r=spawnSync(process.execPath,args,{cwd:root,env:{...env,...overrides},encoding:'utf8',timeout:15000});assert.ifError(r.error);return r;};
  const refuses=(pattern,args=[guard],overrides={})=>{const r=run(args,overrides);assert.equal(r.status,1,r.stdout+' '+r.stderr);assert.match(r.stderr,pattern);};
  await fn({root,git,run,refuses});
 }finally{await rm(root,{recursive:true,force:true,maxRetries:3,retryDelay:100});}
}
test('actual Git guard accepts only matching synthetic source and approval',()=>fixture(async({run,refuses})=>{
 assert.equal(run().status,0);refuses(/No matching exact-source owner approval/,[guard],{LP_APPROVED_COMMIT:''});
 refuses(/Wrong production branch/,[guard],{WORKERS_CI_BRANCH:'main'});
}));
test('actual Git guard rejects ignored public payload and hidden tracked byte changes',()=>fixture(async({root,git,refuses})=>{
 const path=join(root,'public','untracked.log');await writeFile(path,'synthetic unexpected payload');assert.equal(git(['status','--porcelain']),'');refuses(/Unexpected actual public asset/);await rm(path);
 git(['update-index','--assume-unchanged','wrangler.jsonc']);await writeFile(join(root,'wrangler.jsonc'),JSON.stringify({...cfg,workers_dev:false}));assert.equal(git(['status','--porcelain']),'');refuses(/Control file differs/);
}));
test('actual Git guard rejects ignored local configuration',()=>fixture(async({root,git,refuses})=>{
 for(const path of ['.env.local','infra/cloudflare-toolchain/.npmrc','.dev.vars.production']){
  await writeFile(join(root,path),'synthetic fixture');assert.equal(git(['status','--porcelain']),'');refuses(/Unexpected local build override/);await rm(join(root,path));
 }
}));
test('actual Git guard rejects a symlinked public ancestor',()=>fixture(async({root,refuses})=>{
 await rename(join(root,'public'),join(root,'public-copy'));await symlink('public-copy',join(root,'public'),'dir');
 // A normal dirty-worktree check is sufficient; if Git hides the change the directory check still refuses.
 refuses(/Expected regular directory|Clean checkout required/);
}));
test('actual build preparation refuses stale ignored dependencies before package manager work',()=>fixture(async({root,git,refuses})=>{
 await mkdir(join(root,'infra/cloudflare-toolchain/node_modules'));assert.equal(git(['status','--porcelain']),'');
 refuses(/Pristine deployment toolchain required/,[build]);
}));

test('read-only report uses exact checkout but never accepts external approval variables as authority',()=>fixture(async({run,git,root})=>{
 const r=run([readiness]);assert.equal(r.status,0,r.stderr);
 const packet=JSON.parse(r.stdout);assert.equal(packet.sourceCommit,git(['rev-parse','HEAD']));
 assert.equal(packet.registerAuthorization,'AUTHORIZED');assert.equal(packet.deploymentAuthority,'NONE');
 assert.equal(packet.externalApproval,'NOT_EVALUATED');assert.equal(packet.providerAccountAndHostedChecks,'NOT_EVALUATED');
 assert.deepEqual(packet.pendingGates,[]);assert.deepEqual(packet.blockers,[]);
 assert.equal(git(['status','--porcelain']),'');
 git(['update-index','--assume-unchanged','wrangler.jsonc']);
 await writeFile(join(root,'wrangler.jsonc'),JSON.stringify({...cfg,workers_dev:false}));
 const bad=run([readiness]);assert.equal(bad.status,1);assert.equal(bad.stdout,'');
 assert.equal(JSON.parse(bad.stderr).status,'SOURCE_OR_CONFIGURATION_REFUSED');
}));
