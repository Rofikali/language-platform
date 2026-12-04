# Remaining autonomous engineering implementation

Owner authorized adding the remaining components on 2026-12-03. Adoption order remains Language Platform → IMGENGINE Free → Design Platform → Messy-File-Cleaner. This roadmap is engineering scope approval, not release/spend/credential/schedule authorization. Keep one active integration milestone and both required CI jobs.

| ID | Deliverable | Acceptance evidence |
|---|---|---|
| ENG-02 | Durable task registry, dependency selection and portable checkpoint | Strict bounded validation, restart and stale-state refusal tests; real fresh ChatGPT/Codex handoff separately recorded |
| ENG-03 | Context optimization | Inventory active rules versus historical records; compact entry point, preserve all active restrictions and historical bytes/links; verify no governance regression |
| ENG-04 | Authenticated event intake | Validate GitHub identity, repository, run attempt, head/base/candidate and required job evidence; reject stale and duplicate observations; no execution from untrusted PR content |
| ENG-05 | Bounded local dispatcher | Durable exclusive execution lease, crash recovery, finite attempts/time, cancellation, explicit quota/spend controls; supported Codex login and local workspace verification before enabling actual agent invocation |
| ENG-06 | End-to-end execution | One approved bounded objective across independent sessions, real CI failure/repair/review/merge and resume; measure manual interventions; no release or paid service |
| ENG-07 | IMGENGINE Free adoption | Adapt only validated methodology, preserve static product boundary and existing CI, reconcile active PRs |
| ENG-08 | Design Platform adoption | Adapt Nuxt/Vue and Rust/WASM scope, visual verification and existing dependencies |
| ENG-09 | Messy-File-Cleaner adoption | Preserve native C, read-only/destructive boundaries, 13 required checks and exact benchmark evidence |
| ENG-10 | Multi-repository coordination | Enforce ordered adoption, per-repo scope, independent workspaces and fair resource bounds; no cross-repo credentials or product imports |
| ENG-11 | Operational observability | Verified task/CI outcomes, retry counts, manual intervention count and quota/cost evidence; no fabricated metrics |

## Current implementation slice
A pure registry and checkpoint reader plus a bounded, read-only local CLI form the deterministic planning portion of ENG-02. The CLI receives a JSON snapshot over stdin and writes advice to stdout. It does not authenticate GitHub, create leases, persist files, spawn AI, merge or deploy. Registry entries are explicit owner-approved task IDs, not PR instructions. Checkpoints bind an observed main SHA and selected task; caller must obtain independent current SHA and reconcile before acting. Persist the returned checkpoint only through an authorized review/handoff. New-process tests simulate restart, not independent AI reasoning. Real fresh-session handoff and authenticated dispatch are still required. No paid API or schedule is enabled.

## Fresh-session procedure
Read AGENTS.md, SPEC.md, next.md, this roadmap, and current task registry. Independently fetch current main/open PRs/CI and record exact evidence. Evaluate the saved checkpoint against current main; stale checkpoints require reconciliation, not replay. Report the selected task and actual constraints before coding. Compare result to the originating checkpoint; independent session evidence must identify the agent/environment and observed revision. Do not claim independent verification from a synthetic subprocess test.

## Dispatcher boundaries
Use supported local Codex authentication only after validation in an authorized environment. Do not collect tokens in repo, use subscription credentials as API keys, or trigger model execution from untrusted workflow events. No new cron/autopilot; event-based dispatch requires a real available runner and explicit bounded execution configuration. Default disabled; quota/credential failure must checkpoint and stop. GitHub Actions remains deterministic CI, not implicit AI execution.

## Preparatory context slice (ADR-0094)
[Context routing](context-routing.md) and [handoff packet](handoff-checkpoint.md) are independent preparatory work; ENG-02 acceptance and ENG-03 dependency remain unchanged. No runtime dispatcher enabled.


## Subsequent independent observation (ADR-0095)
ADR-0095 records independent ChatGPT Web handoff against PR #97 and exact main CI, stale checkpoint reconciliation and historical planner replay. ENG-02 acceptance is proposed by this change, effective only after both CI checks and exact revision review/merge; ENG-03 then requires semantic policy review. No dispatcher, release, deployment, spend or recurring schedule. [Evidence](independent-handoff-2026-12-03.md). Earlier checkpoints are historical. Re-fetch current main on every resume; replay does not authenticate GitHub or prove independent reasoning.

## Context review and preparatory ENG-04 slice (ADR-0096)
ENG-02 accepted by merged PR #98. [Context semantic review](../adr/0096-context-acceptance-and-event-intake.md) proposes ENG-03 acceptance on verified integration. [Read-only intake](github-event-intake.md) adds metadata identity, attempt and staleness checks and bounded GET transport. Checkout proof, durable deduplication and live owner-environment verification remain outstanding. ENG-04 not accepted; ENG-05 blocked. No automatic execution.

## ENG-04 checkout and reservation slice (ADR-0097)
[Evidence/journal contract](event-evidence-journal.md) adds exact log binding and explicit durable local reservation. ENG-04 remains ready, ENG-05 blocked pending live acquisition/integration. No dispatch.

## Integrated observation (ADR-0098)
See [integrated event processing](integrated-event-processing.md) for explicit authenticated acquisition and dry-run/optional journal path. Mock verification is not live authentication; ENG-04 acceptance and ENG-05 dependencies unchanged. No new workflow or execution authority.

## Historical replay and preparatory lease (ADR-0099)
See [lease contract](execution-lease.md). Actual connector assertion excerpts replayed as historical evidence; local signed-storage authentication remains unverified. Lease tests cover exclusive reservation, process exit, expiry refusal, private directory and stale owner. ENG-04 ready; ENG-05 blocked; no agent invocation.

## Execution batch (ADR-0100)
See [execution batch](execution-batch.md). Lifecycle, bounded history and trusted synthetic subprocess tests plus plan-only native Goals; live ENG-04/05/06 requirements unchanged. No automatic dispatch. Both required CI jobs remain mandatory.


## Execution history hardening (ADR-0101)
ADR-0101: independently reviewed execution-history resource and schema hardening. Bound all directory entries (4096), selected records (32), reject nonregular matching entries, require exact record/limits fields and strict UTF-8. No automatic deletion or recovery. ENG-04 live CLI remains unverified; ENG-05 preparatory only; ENG-06 gated. No dispatcher, spend, release, schedule or dependency change. Directory ceiling includes unrelated records; stop and reconcile with owner before any retention action. CI exercises synthetic local directory/records only. Re-fetch main, active PR and exact CI on every resume.


## Operator recovery inspection (ADR-0102)
ADR-0102: read-only operator recovery inspection reconciles active lease, exact persisted history, current trusted Git observation and advisory wall-clock expiry. All outcomes require reconciliation; no PID takeover, signal, mutation, release, auto-retry, dispatch or acceptance. ENG-04 live CLI remains outstanding; ENG-05 blocked, ENG-06 gated. See [recovery contract](recovery-inspection.md).


## Live acceptance diagnostics (ADR-0103)
ADR-0103: ENG-04 live acceptance diagnostics: fixed stage-only refusal reasons, explicit CLI exit 0 only for verified review/repair record, 2 for wait/reconcile, 1 for invalid invocation or setup. No credentials, signed URLs, raw logs or exception details in output. Acceptance still requires actual owner-environment dry-run against a completed open PR; no dispatch or merge authority. See [live acceptance runbook](eng04-live-acceptance.md).

## ENG-04 canonical observations and live acceptance hold (ADR-0104)
Owner's actual Codespaces run against #107 returned `pr-identity-or-state`, exit 2; #107 independently confirmed merged at 7ebcbb75d05993ebc0f5ce1b7861f6833dca3fc7. This is observed metadata refusal, not successful log acquisition. Canonical required job order and normalized PR association prevent order-only false stale refusal; malformed nested identities still fail closed. **HOLD MERGE** for this substantive candidate: all agents must retain the open exact-CI-passing PR until owner live dry-run, private journal reservation and duplicate refusal are recorded, or owner explicitly cancels the acceptance attempt. No automatic dispatch, credential changes, spend, release or workflow changes. ENG-04 remains ready, ENG-05 blocked.

## Current accepted evidence (ADR-0105)
[Live ENG-04 evidence](eng04-live-evidence-2026-12-04.md) supersedes pending #108 hold. ENG-04 accepted on integration; ENG-05 ready for preparation, [operator preflight](eng05-operator-preflight.md) next. Earlier checkpoints historical. No actual dispatch, quota enforcement, deployment, schedule or spending.

## Independent preparation (ADR-0106)
Owner deferred Codex verification; ENG-05 still unaccepted. [ENG-06–11 preparation](eng06-11-preparation.md) adds advisory objective evidence validation, ordered portfolio planning and explicit unknown metrics. No acceptance promotion or dispatcher; historical portfolio observations require live reconciliation.

## Combined independent foundation (ADR-0107)
See [final independent batch](final-independent-batch.md). Historical GitHub evidence, workspace path separation, quota refusal and operational receipt preparation are advisory and synthetic-tested only. ENG-05 live acceptance and subsequent dependency gates remain; no dispatcher, spend, release or schedule.


## Historical evidence compatibility (ADR-0108)
ADR-0108: historical collector now matches actual pinned push workflow job set (static-checks success and verify-merged-source skipped with zero steps), validates both identities but evaluates checkout only for executed static job; PRs still require both executed jobs. Receipt admission refuses duplicate run IDs before persisting a new objective. Independent preparatory compatibility fix; no acceptance promotion, live Codex, spend, schedule or release.


## Historical lifecycle replay and CLI (ADR-0109)
ADR-0109: explicit read-only historical lifecycle CLI and PR #101 connector-observed assertion replay; exact failed/repaired/merged/push identities and pinned workflows. Replay is offline evidence, not live transport or independent Codex trial. ENG-05 remains deferred, ENG-06/11 dependency gates unchanged. No dispatch, new credentials, spend, deployment or schedule. See [replay contract](historical-lifecycle-replay.md).


## Explicit session continuation (ADR-0110)
ADR-0110: explicit revision-bound session blocker reports allow the advisory planner to skip only genuinely independent eligible tasks or hold with a precise reason. No registry promotion, dependency bypass, inferred execution authority, persistent automation or automatic retries. Reconcile fresh Git state and owner/environment evidence; no new spend, schedule, credentials or deployment. See [session contract](session-continuation.md).
