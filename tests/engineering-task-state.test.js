import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {validateRegistry,planContinuation as plan} from '../infra/engineering/task-state.mjs';
const t=(id,priority,dependsOn=[],status='ready',authorized=true)=>({id,priority,dependsOn,status,authorized});
const reg=(...tasks)=>({version:1,tasks});
const obs={main:'a'.repeat(40),openIntegrationPRs:0};
test('deterministic ordering and dependency gate',()=>{const r=reg(t('B',2,['A']),t('C',1),t('A',1));assert.equal(plan(r,obs).checkpoint.taskId,'A');r.tasks[2].status='accepted';assert.equal(plan(r,obs).checkpoint.taskId,'C');});
test('reject malformed duplicate unknown and cyclic task records',()=>{for(const r of [reg(t('A',1),t('A',2)),reg(t('A',1,['B'])),reg(t('A',1,['B']),t('B',2,['A'])),reg(t('A',-1)),reg(t('A',1,[],'accepted',false)),reg(t('A',1),t('B',2,['A'],'accepted')),reg({...t('A',1),command:'arbitrary'})])assert.throws(()=>validateRegistry(r));});
test('authorization and explicit blocker prevent selection',()=>assert.equal(plan(reg(t('A',1,[],'ready',false),t('B',2,[],'blocked')),obs).action,'hold'));
test('active integration PR is reconciled before selecting work',()=>assert.equal(plan(reg(t('A',1)),{...obs,openIntegrationPRs:1}).reason,'active-integration-pr'));
test('checkpoint refuses stale SHA or ineligible task',()=>{const r=reg(t('A',1));const cp=plan(r,obs).checkpoint;assert.equal(plan(r,{...obs,main:'b'.repeat(40)},cp).reason,'stale-checkpoint');r.tasks[0].status='blocked';assert.equal(plan(r,obs,cp).reason,'checkpoint-task-not-eligible');});
test('malformed observations and checkpoints fail closed',()=>{const r=reg(t('A',1));for(const o of [{...obs,main:'a'},{...obs,openIntegrationPRs:-1},{...obs,openIntegrationPRs:0.5}])assert.throws(()=>plan(r,o));assert.throws(()=>plan(r,obs,{version:1,main:obs.main,taskId:'B'}));});
const cli=fileURLToPath(new URL('../infra/engineering/plan-continuation.mjs',import.meta.url));
function invoke(input){return spawnSync(process.execPath,[cli],{input,encoding:'utf8',timeout:5000,maxBuffer:65536});}
test('two fresh processes resume same bounded checkpoint and reject stale revision',()=>{const first=invoke(JSON.stringify({observation:obs}));assert.equal(first.status,0,first.stderr);const a=JSON.parse(first.stdout);const actual=JSON.parse(readFileSync(new URL('../infra/engineering/tasks.json',import.meta.url),'utf8'));assert.deepEqual(a,plan(actual,obs));const second=invoke(JSON.stringify({observation:obs,checkpoint:a.checkpoint}));assert.equal(second.status,0,second.stderr);assert.deepEqual(JSON.parse(second.stdout),a);const stale=invoke(JSON.stringify({observation:{...obs,main:'b'.repeat(40)},checkpoint:a.checkpoint}));assert.equal(JSON.parse(stale.stdout).action,a.checkpoint?'reconcile':'hold');});
test('CLI rejects malformed oversized and command-bearing envelopes',()=>{for(const input of ['{',' '.repeat(32769),JSON.stringify({observation:obs,command:'run'})]){const out=invoke(input);assert.equal(out.status,1);assert.equal(out.stdout,'');}});

// Historical replay, not independent agent or authenticated request.
test('recorded handoff refuses stale checkpoint and selects reconciled task',()=>{
 const e=JSON.parse(readFileSync(new URL('../docs/engineering/independent-handoff-2026-12-03.json',import.meta.url),'utf8'));
 assert.notEqual(e.historicalCheckpoint.main,e.observation.main);
 assert.deepEqual(plan(e.registry,e.observation,e.historicalCheckpoint),e.planner.stale);
 assert.deepEqual(plan(e.registry,e.observation),e.planner.reconciled);
 const accepted=structuredClone(e.registry);accepted.tasks.find(t=>t.id==='ENG-02').status='accepted';
 assert.equal(plan(accepted,e.observation).checkpoint.taskId,'ENG-03');
 const current=JSON.parse(readFileSync(new URL('../infra/engineering/tasks.json',import.meta.url),'utf8'));
 assert.equal(validateRegistry(current).get('ENG-02').status,'accepted');
});
