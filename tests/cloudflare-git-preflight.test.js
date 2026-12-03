import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {assertStaticConfiguration,assertApprovedBuild,RELEASE_BRANCH} from '../infra/cloudflare-git-preflight.mjs';
const config=JSON.parse(await readFile('wrangler.jsonc','utf8'));
const register=JSON.parse(await readFile('docs/releases/free/scope-register.json','utf8'));
const commit='a'.repeat(40),tree='b'.repeat(64);
const env={WORKERS_CI_BRANCH:RELEASE_BRANCH,WORKERS_CI_COMMIT_SHA:commit,LP_APPROVED_COMMIT:commit,LP_APPROVED_TREE_SHA256:tree};
function fixture(){return {register:{...register,authorization:'AUTHORIZED',gates:register.gates.map(g=>({...g,state:'APPROVED'}))},config:{...config,workers_dev:true},commit,tree,env:{...env}};}
test('review configuration is static only with endpoints disabled',()=>{assertStaticConfiguration(config);assert.equal(config.workers_dev,false);assert.equal(config.preview_urls,false);});
test('actual unapproved register refuses even matching supplied IDs',()=>{assert.throws(()=>assertApprovedBuild({register,config,commit,tree,env}),/not authorized/);});
test('configuration refuses script, bindings, preview or SPA fallback',()=>{for(const c of [{...config,main:'worker.js'},{...config,kv_namespaces:[]},{...config,preview_urls:true},{...config,assets:{...config.assets,not_found_handling:'single-page-application'}}])assert.throws(()=>assertStaticConfiguration(c));});
test('synthetic fully approved exact source can pass pure guard; no upload',()=>{assert.doesNotThrow(()=>assertApprovedBuild(fixture()));});
test('each missing gate or mismatching branch/source/tree refuses independently',()=>{
 for(const id of register.gates.map(g=>g.id)){const x=fixture();x.register.gates.find(g=>g.id===id).state='PENDING';assert.throws(()=>assertApprovedBuild(x));}
 for(const key of Object.keys(env)){const x=fixture();x.env[key]='mismatch';assert.throws(()=>assertApprovedBuild(x));}
 const x=fixture();x.config.workers_dev=false;assert.throws(()=>assertApprovedBuild(x));
});
