# Revision-bound session continuation

Owner requests maximum eligible work in a session, not one PR per prompt. Existing authorization is sufficient for serial implementation, CI repair, review, merge and documentation within scope. A successful PR is not a stop condition. Use the registry for dependency/authorization admission and independently reconcile live main, active PRs and exact CI.

The existing planner remains backward-compatible. Optional trusted input `session: {version:1,main,blockers:[{taskId,reason}]}` reports current-session blockers. Allowed reason codes: owner-environment, owner-authorization, security, quota-exhausted, quota-unknown, execution-limit, external-evidence. No arbitrary commands or secret text. Bind to current observed main; stale state or a blocker for an ineligible task requires reconciliation. A valid blocked selected task may be skipped only for another independently eligible authorized registry task. Otherwise return hold / eligible-tasks-blocked with a canonical blocker report, not a fake completion or a fabricated new task. Existing stale checkpoint and active PR refusal preserved. The optional native Goal handoff uses this same advisory result. Without an explicit session report the legacy planner remains unchanged. Do not treat absent reports as proof of worker readiness; callers must supply actual known constraints. No session report persists itself, modifies registry, executes an agent or grants authority.

Actual current constraint: owner deferred live Codex testing (ADR-0106). ENG-04 accepted; ENG-05 ready in registry, blocked in this execution environment; ENG-06–11 acceptance gated. No available local Codex execution tool. Re-fetch current observations and verify before reporting that this blocker persists. Do not create repetitive PRs solely to simulate progress. Independent substantive preparation can continue when it addresses a real scoped gap; no bypass or automatic cross-repository adoption.

Example in an authorized checkout (replace SHA with independently observed current main; no credentials):

```json
{"observation":{"main":"04dd4b516afa64c6f664859d388aa9eaed23cf25","openIntegrationPRs":0},"session":{"version":1,"main":"04dd4b516afa64c6f664859d388aa9eaed23cf25","blockers":[{"taskId":"ENG-05","reason":"owner-environment"}]}}
```

Pass to `node infra/engineering/plan-continuation.mjs` on stdin. Expected advisory hold at the recorded state, not proof of current state. No paid service, recurring schedule, release, credential changes or dispatcher enablement. Continue eligible independent work within actual execution limits.
