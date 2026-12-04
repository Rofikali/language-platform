import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {assertStaticConfiguration,assertReleaseState,assertApprovedBuild,RELEASE_BRANCH} from '../infra/cloudflare-git-preflight.mjs';
const config=JSON.parse(await readFile('wrangler.jsonc','utf8'));
const register=JSON.parse(await readFile('docs/releases/free/scope-register.json','utf8'));
const commit='a'.repeat(40),tree='b'.repeat(64);
const env={WORKERS_CI_BRANCH:RELEASE_BRANCH,WORKERS_CI_COMMIT_SHA:commit,LP_APPROVED_COMMIT:commit,LP_APPROVED_TREE_SHA256:tree};
function fixture(){return {register:{...register,authorization:'AUTHORIZED',gates:register.gates.map(g=>({...g,state:'APPROVED'}))},config:{...config,workers_dev:true},commit,tree,env:{...env}};}
test('current static configuration and register agree',()=>{assertReleaseState(register,config);assert.equal(config.preview_urls,false);});
test('unapproved register refuses even matching supplied IDs',()=>{const x=fixture();x.register.authorization='NOT_AUTHORIZED';x.register.gates.at(-1).state='PENDING';x.config.workers_dev=false;assert.throws(()=>assertApprovedBuild(x),/not authorized/);});
test('configuration refuses script, bindings, preview or SPA fallback',()=>{for(const c of [{...config,main:'worker.js'},{...config,kv_namespaces:[]},{...config,preview_urls:true},{...config,assets:{...config.assets,not_found_handling:'single-page-application'}}])assert.throws(()=>assertStaticConfiguration(c));});
test('synthetic fully approved exact source can pass pure guard; no upload',()=>{assert.doesNotThrow(()=>assertApprovedBuild(fixture()));});
test('each missing gate or mismatching branch/source/tree refuses independently',()=>{
 for(const id of register.gates.map(g=>g.id)){const x=fixture();x.register.gates.find(g=>g.id===id).state='PENDING';assert.throws(()=>assertApprovedBuild(x));}
 for(const key of Object.keys(env)){const x=fixture();x.env[key]='mismatch';assert.throws(()=>assertApprovedBuild(x));}
 const x=fixture();x.config.workers_dev=false;assert.throws(()=>assertApprovedBuild(x));
});

test('partial gate approvals are reviewable but cannot publish',()=>{
 const x=fixture();x.register.authorization='NOT_AUTHORIZED';x.register.gates.at(-1).state='PENDING';x.config.workers_dev=false;
 for(const id of ['source','language','devices','privacy','rights','security','hosting','support']){
  const g=x.register.gates.find(g=>g.id===id);g.state='PENDING';assert.doesNotThrow(()=>assertReleaseState(x.register,x.config));g.state='APPROVED';
 }
 assert.doesNotThrow(()=>assertReleaseState(x.register,x.config));assert.throws(()=>assertApprovedBuild(x),/not authorized/);
 x.config.workers_dev=true;assert.throws(()=>assertReleaseState(x.register,x.config),/endpoint/);
 x.config.workers_dev=false;x.register.gates.at(-1).state='APPROVED';assert.throws(()=>assertReleaseState(x.register,x.config),/pending/);
});
test('invalid state, reordered gates, missing evidence and unapproved scope refuse',()=>{
 for(const mutate of [x=>x.register.authorization='UNKNOWN',x=>x.register.gates.reverse(),x=>x.register.gates[1].state='DONE',x=>x.register.gates[1].evidence='',x=>x.register.gates[0].state='PENDING']){
  const x=fixture();mutate(x);assert.throws(()=>assertReleaseState(x.register,x.config));
 }
});
test('approved committed gate state is insufficient without external approval',()=>{
 const x=fixture();delete x.env.LP_APPROVED_COMMIT;delete x.env.LP_APPROVED_TREE_SHA256;
 assert.throws(()=>assertApprovedBuild(x),/No matching exact-source owner approval/);
});

test('static release explicitly disables optional Workers observability; no implicit defaults or exports',()=>{
 assert.deepEqual(config.observability,{enabled:false});
 for(const c of [{...config,observability:{enabled:true}},{...config,observability:{enabled:false,logs:{enabled:true}}},{...config,observability:{enabled:false,traces:{enabled:true}}},{...config,observability:{}},{...config,observability:null}]){
  assert.throws(()=>assertStaticConfiguration(c));
 }
 const missing={...config};delete missing.observability;assert.throws(()=>assertStaticConfiguration(missing));
});
