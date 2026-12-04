import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {validateRegistry,planContinuation as plan,planSessionContinuation as planSession} from '../infra/engineering/task-state.mjs';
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

import {buildGoalHandoff} from '../infra/engineering/codex-goal-handoff.mjs';

const session=(...blockers)=>({version:1,main:obs.main,blockers});
test('session blocker skips only a genuinely independent eligible task',()=>{
 const r=reg(t('A',1),t('B',2,['A']),t('C',3)),s=session({taskId:'A',reason:'owner-environment'});
 const a=planSession(r,obs,plan(r,obs).checkpoint,s);
 assert.equal(a.reason,'independent-task-after-blocker');assert.equal(a.checkpoint.taskId,'C');assert.deepEqual(a.session,s);assert.equal(r.tasks[0].status,'ready');
 assert.equal(planSession(r,obs,a.checkpoint,s).checkpoint.taskId,'C');
});
test('session planner stops at genuine owner blocker without bypassing dependencies',()=>{
 const r=reg(t('ENG-02',1,[],'accepted'),t('ENG-03',2,['ENG-02'],'accepted'),t('ENG-04',3,['ENG-03'],'accepted'),t('ENG-05',4,['ENG-04']),t('ENG-06',5,['ENG-05']),t('ENG-11',10,['ENG-06']));
 const selected=plan(r,obs).checkpoint;assert.equal(selected.taskId,'ENG-05');
 const s=session({taskId:'ENG-05',reason:'owner-environment'});
 const a=planSession(r,obs,selected,s);
 assert.equal(a.action,'hold');assert.equal(a.reason,'eligible-tasks-blocked');assert.equal(a.checkpoint,null);assert.deepEqual(a.session,s);
 assert.equal(buildGoalHandoff(r,obs,selected,s).action,'hold');
 const live=JSON.parse(readFileSync(new URL('../infra/engineering/tasks.json',import.meta.url),'utf8'));
 const cp=plan(live,obs).checkpoint,report=cp?session({taskId:cp.taskId,reason:'owner-environment'}):session();
 const local=invoke(JSON.stringify({observation:obs,checkpoint:cp,session:report}));assert.equal(local.status,0,local.stderr);assert.deepEqual(JSON.parse(local.stdout),planSession(live,obs,cp,report));
});
test('stale blockers and active PRs never silently authorize a new task',()=>{
 const r=reg(t('A',1),t('B',2)),s=session({taskId:'A',reason:'security'});
 assert.equal(planSession(r,{...obs,main:'b'.repeat(40)},null,s).reason,'stale-session-blockers');
 assert.equal(planSession(r,{...obs,openIntegrationPRs:1},null,s).reason,'active-integration-pr');
 assert.equal(planSession(r,obs,{version:1,main:'b'.repeat(40),taskId:'A'},s).reason,'stale-checkpoint');
 r.tasks[0].status='accepted';assert.equal(planSession(r,obs,null,s).reason,'session-blocker-task-not-eligible');
});
test('session planner rejects arbitrary reason strings, unknown and duplicate task IDs',()=>{
 const r=reg(t('A',1),t('B',2));
 for(const s of [session({taskId:'A',reason:'arbitrary command'}),session({taskId:'Z',reason:'security'}),session({taskId:'A',reason:'security'},{taskId:'A',reason:'quota-unknown'}),{...session(),command:'run'}])assert.throws(()=>planSession(r,obs,null,s));
});
