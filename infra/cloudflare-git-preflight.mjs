// Local-only guard for future Git-connected Cloudflare build. Does not upload or deploy.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile,readdir,lstat,realpath} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {PUBLIC_FILES} from '../public/static-assets.js';
const sha=/^[a-f0-9]{40}$/,hash=/^[a-f0-9]{64}$/;
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const gateIds=['scope','source','language','devices','privacy','rights','security','hosting','support','authorization'];
export const RELEASE_BRANCH='production/free';
export function assertStaticConfiguration(config){
 assert.deepEqual(Object.keys(config).sort(),['assets','compatibility_date','name','observability','preview_urls','workers_dev'].sort(),'Unexpected Worker configuration');
 assert.equal(config.name,'language-platform');
 assert.match(config.compatibility_date,/^\d{4}-\d{2}-\d{2}$/);
 assert.equal(config.preview_urls,false);
 assert.deepEqual(config.observability,{enabled:false},'Optional Workers observability must remain explicitly disabled in this review configuration');
 assert.equal(typeof config.workers_dev,'boolean');
 assert.deepEqual(config.assets,{directory:'./public',html_handling:'auto-trailing-slash',not_found_handling:'none',run_worker_first:false},'Static assets only; no script, bindings or fallback');
}
export function assertReleaseState(register,config){
 assertStaticConfiguration(config);
 assert.equal(register.schema,1);
 assert.equal(register.scope,'owner-approved-writing-only-static-preview');
 assert.ok(['NOT_AUTHORIZED','AUTHORIZED'].includes(register.authorization),'Invalid release authorization state');
 assert.ok(Array.isArray(register.gates),'Missing release gates');
 assert.deepEqual(register.gates.map(g=>g.id),gateIds);
 for(const gate of register.gates){
  assert.ok(['PENDING','APPROVED'].includes(gate.state),'Invalid gate state: '+gate.id);
  assert.ok(typeof gate.evidence==='string'&&gate.evidence.trim().length>20,'Missing gate evidence: '+gate.id);
 }
 assert.equal(register.gates[0].state,'APPROVED','Scope must remain approved');
 if(register.authorization==='NOT_AUTHORIZED'){
  assert.equal(register.gates.at(-1).state,'PENDING','Authorization gate must remain pending');
  assert.equal(config.workers_dev,false,'Unapproved endpoint must remain disabled');
 }else{
  for(const gate of register.gates)assert.equal(gate.state,'APPROVED','Publication blocked: '+gate.id);
  assert.equal(config.workers_dev,true,'Publication endpoint requires reviewed enablement');
 }
}
export function assertApprovedBuild({register,config,commit,tree,env}){
 assertReleaseState(register,config);
 assert.equal(register.authorization,'AUTHORIZED','Publication blocked: release register is not authorized');
 assert.equal(env.WORKERS_CI_BRANCH,RELEASE_BRANCH,'Wrong production branch');
 assert.ok(sha.test(commit)&&hash.test(tree),'Invalid source/tree identity');
 assert.equal(env.WORKERS_CI_COMMIT_SHA,commit,'Provider source does not match checkout');
 assert.equal(env.LP_APPROVED_COMMIT,commit,'No matching exact-source owner approval');
 assert.equal(env.LP_APPROVED_TREE_SHA256,tree,'No matching exact-asset owner approval');
}
// Refuse symlinked ancestors and local configuration overrides in a trusted, quiescent checkout.
async function assertRegularDirectory(path){
 const s=await lstat(path);assert.ok(s.isDirectory()&&!s.isSymbolicLink(),'Expected regular directory: '+path);
}
async function assertNoLocalOverrides(){
 for(const dir of ['.','infra','infra/cloudflare-toolchain']){
  const entries=await readdir(dir,{withFileTypes:true});
  for(const e of entries)assert.ok(!/^(?:\.env(?:$|[.-])|\.dev\.vars(?:$|[.-])|\.npmrc$|\.pnpmfile\.(?:c?js|mjs)$|pnpm-workspace\.yaml$)/i.test(e.name),'Unexpected local build override: '+dir+'/'+e.name);
 }
}
export async function assertPristineToolchain(){
 await assertRegularDirectory('infra');await assertRegularDirectory('infra/cloudflare-toolchain');
 const entries=await readdir('infra/cloudflare-toolchain',{withFileTypes:true});
 assert.ok(entries.every(e=>e.isFile()&&!e.isSymbolicLink()),'Pristine deployment toolchain required; do not reuse dependencies');
 assert.deepEqual(entries.map(e=>e.name).sort(),['package.json','pnpm-lock.yaml'],'Pristine deployment toolchain required');
}
export async function verifyCheckout(){
 const git=(args,options={})=>execFileSync('git',args,{maxBuffer:26*1024*1024,...options});
 const commit=git(['rev-parse','HEAD'],{encoding:'utf8'}).trim();
 const top=git(['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim();
 assert.equal(await realpath(top),await realpath(resolve('.')),'Repository root required');
 await assertRegularDirectory('public');
 assert.equal(git(['status','--porcelain','--untracked-files=all'],{encoding:'utf8'}).trim(),'','Clean checkout required');
 const entries=await readdir('public',{withFileTypes:true});
 assert.ok(entries.every(e=>e.isFile()&&!e.isSymbolicLink()),'Regular flat public assets only');
 assert.deepEqual(entries.map(e=>e.name).sort(),[...PUBLIC_FILES].sort(),'Unexpected actual public asset, including ignored files');
 const rows=git(['ls-tree','-r','-z',commit,'--','public/'],{encoding:'utf8'}).split('\0').filter(Boolean);
 const byPath=new Map();
 for(const row of rows){
  const m=/^100644 blob ([a-f0-9]{40})\tpublic\/([a-zA-Z0-9_.-]+)$/.exec(row);
  assert.ok(m&&PUBLIC_FILES.includes(m[2])&&!byPath.has(m[2]),'Unexpected committed public file');
  const bytes=git(['cat-file','blob',m[1]]);
  assert.ok(bytes.length<=25*1024*1024,'Oversized file');
  assert.deepEqual(await readFile('public/'+m[2]),bytes,'Checkout bytes differ: '+m[2]);
  byPath.set(m[2],{path:m[2],bytes:bytes.length,sha256:digest(bytes)});
 }
 assert.deepEqual([...byPath.keys()].sort(),[...PUBLIC_FILES].sort());
 return {commit,tree:digest(JSON.stringify(PUBLIC_FILES.map(p=>byPath.get(p))))};
}
// Draft notice content cannot be published even with matching approval variables.
export function hasDraftNotice(html){
 return /data-release-notice-status\s*=\s*["']draft["']/i.test(html)||html.includes('PRE-LAUNCH DRAFT — NOT APPROVED FOR PUBLICATION');
}
export function assertNoDraftNotice(html){
 assert.ok(!hasDraftNotice(html),'Publication blocked: draft public notice');
}
// Shared exact-source inspection; no authorization or deployment side effects.
export async function readReleaseCheckout(){
 const identity=await verifyCheckout();
 for(const path of ['docs','docs/releases','docs/releases/free','infra','infra/cloudflare-toolchain'])await assertRegularDirectory(path);
 await assertNoLocalOverrides();
 const files=['wrangler.jsonc','docs/releases/free/scope-register.json','infra/cloudflare-toolchain/package.json','infra/cloudflare-toolchain/pnpm-lock.yaml'];
 const verified=new Map();
 for(const path of files){
  const s=await lstat(path);assert.ok(s.isFile()&&!s.isSymbolicLink()&&s.size<=1024*1024,'Invalid control file: '+path);
  const bytes=await readFile(path);
  const row=execFileSync('git',['ls-tree',identity.commit,'--',path],{encoding:'utf8'}).trim();
  assert.ok(/^100644 blob [a-f0-9]{40}\t/.test(row)&&row.split('\t')[1]===path,'Control file is not a committed regular blob: '+path);
  const original=execFileSync('git',['show',identity.commit+':'+path],{maxBuffer:1024*1024+4096});
  assert.deepEqual(bytes,original,'Control file differs from exact Git source: '+path);
  verified.set(path,bytes);
 }
 const register=JSON.parse(verified.get(files[1]).toString('utf8'));
 const config=JSON.parse(verified.get(files[0]).toString('utf8'));
 return {identity,register,config};
}
export async function approvedCheckout(env=process.env){
 const {identity,register,config}=await readReleaseCheckout();
 assertApprovedBuild({register,config,...identity,env});
 assertNoDraftNotice(await readFile('public/index.html','utf8'));
 return identity;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  await approvedCheckout();
  console.log('Exact-source build guard passed; no deployment performed.');
 }catch(e){console.error('Cloudflare build blocked: '+e.message);process.exitCode=1;}
}
