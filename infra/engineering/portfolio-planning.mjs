// ENG-07–11 advisory portfolio reconciliation. No network, credentials, leases or execution.
import {validateRegistry} from './task-state.mjs';
export const PORTFOLIO=Object.freeze([
 Object.freeze({repo:'Rofikali/language-platform',task:'ENG-06',scope:'writing-static'}),
 Object.freeze({repo:'Rofikali/imgengine',task:'ENG-07',scope:'free-static-only'}),
 Object.freeze({repo:'Rofikali/design-platform',task:'ENG-08',scope:'nuxt-rust-wasm'}),
 Object.freeze({repo:'Rofikali/Messy-File-Cleaner',task:'ENG-09',scope:'native-preview-only'})
]);
const sha=v=>typeof v==='string'&&/^[0-9a-f]{40}$/.test(v);
const pos=v=>Number.isSafeInteger(v)&&v>0;
const exact=(v,k)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x));
export function planPortfolio(registry,observations){
 const tasks=validateRegistry(registry);
 if(!Array.isArray(observations)||observations.length!==PORTFOLIO.length)throw Error('invalid-portfolio');
 const byRepo=new Map();
 for(const o of observations){
  if(!exact(o,['repo','main','openIntegrationPRs','blocker','adoption'])||!PORTFOLIO.some(p=>p.repo===o.repo)||byRepo.has(o.repo)||!sha(o.main)
  ||!Array.isArray(o.openIntegrationPRs)||o.openIntegrationPRs.length>32||!o.openIntegrationPRs.every(pos)||new Set(o.openIntegrationPRs).size!==o.openIntegrationPRs.length
  ||!['none','security','owner-environment','unknown'].includes(o.blocker)
  ||!['not-started','candidate','rules-merged','pilot-preparation'].includes(o.adoption))throw Error('invalid-portfolio-observation');
  byRepo.set(o.repo,o);
 }
 const lanes=PORTFOLIO.map(p=>{
  const o=byRepo.get(p.repo),t=tasks.get(p.task);
  if(!t)throw Error('missing-portfolio-task');
  const eligible=t.authorized&&t.status==='ready'&&t.dependsOn.every(d=>tasks.get(d)?.status==='accepted');
  const state=t.status==='accepted'?'accepted':o.blocker!=='none'?'blocked-observed':o.openIntegrationPRs.length?'reconcile-open-pr':eligible?'eligible-review':'dependency-gated';
  return {...p,main:o.main,openIntegrationPRs:[...o.openIntegrationPRs].sort((a,b)=>a-b),adoption:o.adoption,state,blocker:o.blocker};
 });
 // Strict ordered adoption: never choose a later lane merely because an earlier lane is blocked.
 // Independent non-dispatch preparation may still be reviewed by the owner.
 const first=lanes.find(x=>x.state!=='accepted');
 return {action:first?.state==='eligible-review'?'review-next-lane':'hold-or-reconcile',next:first?.state==='eligible-review'?first.repo:null,lanes,
  limits:{additionalSpendPaise:0,activeIntegrationLanes:1,automaticDispatch:false}};
}
