// Plan-only native Codex Goals handoff; no CLI spawn, authentication, or API billing.
import {planContinuation,planSessionContinuation} from './task-state.mjs';
export function buildGoalHandoff(registry,observation,checkpoint=null,session=undefined){
 const plan=session===undefined?planContinuation(registry,observation,checkpoint):planSessionContinuation(registry,observation,checkpoint,session);
 if(plan.action!=='review-task')return plan;
 const {taskId,main}=plan.checkpoint;
 return {action:'owner-starts-codex-goal',checkpoint:plan.checkpoint,...(plan.session?{session:plan.session}:{}),goal:
  '/goal Complete the authorized '+taskId+' milestone for Rofikali/language-platform. Reconcile live main (observed '+main+'), open PRs and exact CI before edits. Read AGENTS.md, SPEC.md, next.md and the engineering roadmap. Implement, test, repair, review and synchronize documentation until the milestone acceptance evidence is satisfied; continue independent eligible work within the approved scope. Preserve both required checks, existing release/security boundaries and zero additional spending. No deployment, paid API, credential changes, recurring automation or automatic dispatcher enablement. Stop at verified completion, actual resource limits or a genuine blocker; checkpoint exact evidence. Never treat a PR merge alone as completion.'};
}
