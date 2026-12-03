# Harness-driven, specification-led, event-driven engineering

Owner approved adoption on 2026-12-03, in this order: Language Platform, IMGENGINE Free, Design Platform, Messy-File-Cleaner. This is a staged pilot; do not transfer product code or claim pilot acceptance before verification. Preserve all existing release, rights, privacy, security and financial boundaries. No paid API, background schedule, release, deployment, new hosting or account changes. ChatGPT Web and Codex (Free or paid, within available tools and quotas) use the same repository contracts.

## Directory map and authority
- AGENTS.md: concise entry point and authority; existing historical evidence retained for now. Read linked docs explicitly when context is truncated.
- SPEC.md: scope index; existing accepted ADRs and release evidence matrix govern individual gates.
- next.md: human-readable checkpoint; do not silently label tasks complete.
- skills.md: workflow index; .agents/skills/engineering-continuation/SKILL.md: reusable procedure.
- docs/engineering/: existing principles, design, verification, and this orchestration contract; docs/adr/: decisions. No duplicate engineering root.
- infra/: existing build/test/preview harness; infra/engineering/: internal advisory event evaluator. tests/: existing Node test suite. public/: unchanged product assets; research/: separate non-shipping experiments.
- .github/workflows/ci.yml: preserve both existing checks and pinned toolchain. No new workflow, permissions or trigger required for this pilot.

## Execution lifecycle
Read current main and all open PRs; reconcile exact revisions and existing CI first. Choose authorized, dependency-ready, non-blocked work. Record specification, hypothesis, acceptance criteria, risks, tests, rollback and scope before implementation. Run applicable existing checks. Review candidate and exact base evidence; merge only under existing rules with unchanged head and current base. Record actual result and continue the next eligible milestone within resources. If a dependency is blocked, preserve it and do independent authorized work only where compatible with one active integration milestone. No fixed PR cap; retries, time, costs and command resources must be bounded. Never fabricate acceptance or infer deployment approval.

## Event contract
The advisory evaluator accepts a trusted caller's normalized snapshot, not raw PR text or arbitrary comments. It has no network, credentials, scheduling, merge or mutation capability. The caller is responsible for authenticated GitHub retrieval and fresh observation. For ci.completed, live.head/base/candidate are independently observed full commit SHAs, candidate is the synthetic merge revision; evidence binds all three, and the two required jobs must both explicitly succeed. A failure yields repair; missing/stale/nonfinal evidence yields wait/reconcile. Even success yields review, never merge authority. For pr.merged, require subsequent main reconciliation and feature-level acceptance; no automatic next task. For manual.resume, recommend eligible work only. For quota.exhausted, checkpoint and suspend. Treat output as advice, not authorization.

## Pilot acceptance
1. New files stay outside public/ and do not change deployment controls, workflows, dependencies or product scope.
2. Existing root documents reference the methodology and preserve earlier evidence.
3. Pure evaluator tests cover eligible manual work, authorization/dependency refusal, pending/failing/stale CI, successful review, merge reconciliation and quota suspension; existing static CI runs all tests.
4. Both candidate and immutable baseline CI jobs succeed, exact source reviewed, serial integration gate satisfied before merge; record observed postmerge state.
5. Demonstrate a manual handoff from fresh session using checkpoint, then separately evaluate an authenticated dispatcher. Until then, event-driven AI resumption is NOT enabled. No paid service assumed; no runtime credentials stored.
6. Pilot results and limitations guide sequential transfer to IMGENGINE Free, Design Platform and Messy-File-Cleaner. Preserve each repository's own CI, product scope and approvals.

Rollback: revert this isolated methodology change using reviewed PR; do not revert existing bilingual release work or public assets. No release gates may be weakened.

## Remaining engineering implementation (ADR-0093)
See [roadmap and acceptance](continuation-roadmap.md). The registry and CLI are advisory only; no new schedule or AI invocation. Independent-session handoff remains required.

## Scoped context (ADR-0094)
See [context routing](context-routing.md) for the preserved exact prior operating contract, scoped reading and current root controls. No policy expansion by omission.


## Subsequent independent observation (ADR-0095)
ADR-0095 records independent ChatGPT Web handoff against PR #97 and exact main CI, stale checkpoint reconciliation and historical planner replay. ENG-02 acceptance is proposed by this change, effective only after both CI checks and exact revision review/merge; ENG-03 then requires semantic policy review. No dispatcher, release, deployment, spend or recurring schedule. [Evidence](independent-handoff-2026-12-03.md). Earlier checkpoints are historical. Re-fetch current main on every resume; replay does not authenticate GitHub or prove independent reasoning.

## Read-only event intake (ADR-0096)
See [event intake](github-event-intake.md). Metadata observation is advisory and never an execution authorization.
