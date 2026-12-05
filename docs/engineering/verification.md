# CI-first and change-scoped verification

## Read-only readiness report (ADR-0113; 2026-12-05)
ADR-0113: adapt IMGENGINE's retained preflight evidence to a read-only exact-source readiness report before the existing publication refusal. No new gate, no imported Pages/archive authority, no CI workflow change. Current IMGENGINE legal, billing and shared mailbox limitations remain unresolved; do not repeat completed shared checks. [Report and consolidated remaining actions](../releases/free/readiness-report.md).

## Shared operational evidence reuse (ADR-0112; 2026-12-04)
Owner directs reuse of completed IMGENGINE Free work. [Current evidence and shortest remaining path](../releases/free/shared-operator-evidence-2026-12-04.md) supersede duplicate generic rehearsal requests, not actual pending decisions. Historical shared account and mailbox observations reused; no product-specific authority, legal clearance, final notice acceptance or live target deployment inferred. Rights delta isolates four changed assets. No gate promotion or deployment.

## Free publication priority (ADR-0111)
ADR-0111: prioritize Language Platform Free publication independently of deferred ENG-05 Codex testing. Exact current review-only evidence and focused owner handoff; explicitly disable optional Workers observability in the review configuration and guard against default/extra telemetry. Not a statutory logging decision or account change. All ten release gates, draft refusal, disabled public endpoint and separate exact authorization retained. See [current release handoff](../releases/free/publication-final-review-2026-12-04.md).
Adapted from IMGENGINE Free CI-first/change-scoped policies. Preserve all existing static CI gates for every PR. Do not add unrelated C/Rust/FFI, backend or native tests. Focus local checks by changed contract: docs/links and guard; pure algorithms unit/property/boundary tests; UI browser/IME/a11y; worker lifecycle, cancellation, malformed input, privacy and memory; cache update/rollback; dependency freeze/audit/license; release exact source and artifact. All required CI remains mandatory. No path filtering or bypass in this change. Use concise exact SHA, run/job links, PASS/FAIL/PENDING/NOT RUN/SKIPPED; success logs only when needed for evidence, failure excerpts minimal. Distinguish PR head, GitHub synthetic merge test SHA and actual main commit; confirm postmerge run separately. No new PR when same work fails. One integration milestone until accepted, no fixed PR cap. Manual real Android, Firefox/WebKit, OS/AT, language/model and hosting results are not implied by Chromium. Record code review, risk, cost, rollback, test limitations and next eligible work. No background/autonomous scheduling implied.

ADR-0023 supersedes the routine temporary diagnostic method. Connector lists PR runs only; never infer missing or failed push execution. Preserve static-checks and assert checkout against github.sha (synthetic merge revision on PR events, actual source on push). Existing verify-merged-source job runs only for PR events, checks out github.event.pull_request.base.sha, asserts exact HEAD and clean tree and runs the same full suite. Before merge require both jobs successful, head unchanged and base equal to actual main. This verifies the preceding main source in the next substantive PR; it does not verify the future merge commit or prove a normal push run passed. Record current main post-merge execution as unobserved if necessary, with candidate source equivalence and subsequent base check as separate evidence. Never merge a temporary diagnostic branch.

Maximum useful progress per manual go ahead (ADR-0020): complete as many serially verified, useful milestones as current execution permits. Reconcile prior work; do not create work just to reach a PR count; after accepted milestone continue next unblocked task, respecting scope, permissions and CI. Avoid duplicate verification where already accepted evidence exists. If original main push evidence unavailable, the subsequent substantive PR's immutable base execution supplies separate evidence; no claim that normal push run passed. Report actual stopping boundary, not a promised future run.

ADR-0031: optional office compatibility smoke is separately invoked with installed tools, does not add package/runtime/CI dependencies. Synthetic input, isolated profile and cleanup. Record exact exporter blob, tool version, archive/text/PDF result and separate manual visual review; do not claim unseen tools/platforms.

ADR-0032: distinguish synthetic print event/CSS checks from actual browser PDF bytes and independent optional text extraction. Record exact result and extractor availability; do not infer visual/font or physical printing success. No user data or new runner install.

ADR-0033: mandatory PR static-checks transition compares exact base/event public trees with canonical version check; shallow depth 2 to access merge parents. Failure blocks merge; no auto rewrite. Direct push still runs full static suite but does not run PR transition comparison. No runtime cache migration proof implied.

ADR-0034 adds actual multi-tab update test to both named CI suites through pnpm test:offline:update; synthetic in-memory generations, isolated loopback/browser and bounded cleanup, no source edits or deployment. Mandatory lifecycle evidence complements monotonic cache transition check; do not equate synthetic update with real hosting rollback or device evidence.

Bootstrap evidence rule: the candidate static-checks always executes the new offline update command. The immutable historical baseline may predate the test file; explicitly report NOT PRESENT in that case, not PASS for the new test. Once present, the baseline must run it and fail on errors; all preceding baseline checks stay mandatory. Initial PR #34 run 46800735852 candidate passed 115 tests and both failed-install/multi-tab browser assertions; baseline failed solely because the newly introduced command did not exist in its checked-out revision. Same-PR correction, rerun both jobs before merge.

ADR-0036: after public changes and cache bump regenerate shell manifest, exact byte SHA256 check in static guard, independent browser wrong-byte install refusal. Do not bypass or regenerate silently during CI. Existing baseline retains its own suite. Maximum-progress manual keyword applies across authorized agents within current session and evidence boundaries.

## Synthetic Chromium Xlit worker verification (ADR-0049)
PR #49 merged f4ba5a1d95cf3cbd2cbf067b1ac857daddf4617f; CI 46852609057 candidate 143360915742 passed 175/175 (including actual Node worker thread), exact base 143360915047 passed. Candidate adds separate test-only loopback origin with explicit fixture/module allowlist and restrictive CSP; real Chromium dedicated module worker exercises structured clone, generic failure, wrong request ID, active refusal, cancellation, timeout, retry and six termination requests. Existing pnpm test:browser includes the new smoke on candidate sources; older immutable baseline predates it and is not credited with the new test. No changes to public assets, production CSP/cache, model/runtime, dependency or deployment. No user terminal testing; no claim of real ONNX browser inference, physical memory release, full network audit or mobile performance. Review actual CI evidence before merge.

## Persistent Chromium Xlit session verification (ADR-0051)
PR #51 merged cbd99e8222d5f4090c2995a87703ed77ab27e0d0; CI 46853336416 candidate 143363417255 passed 181/181 and synthetic Chromium worker baseline, exact base 143363417884 passed. Candidate extends separate loopback Chromium fixture to exercise actual persistent dedicated worker: one open for two stateful predictions, graceful close, active-operation refusal, cancellation retirement, fresh state after reopen, prediction-failure retirement, retry and final close. Four worker creations/termination requests, synthetic state only. Preserve disposable baseline and strict test-only route allowlist/CSP. No actual ONNX browser inference or performance claim, no public asset, model/runtime, dependency, distribution, deployment or owner terminal changes. Next gate: reviewed browser bundle/runtime intake and actual model evaluation; do not turn synthetic worker results into real accuracy evidence.

## Static release candidate verification and hosting decision (ADR-0061)
PR #62 merged 3e699e654c4f0819f101f5683d5c05a65cb7a3dd; CI 46859087219 candidate 143383275246 passed 227/227; exact baseline 143383277180 passed; cache transition v20 unchanged. Candidate adds independent read-only verification of staged tree against explicit exact committed source, strict review-only manifest, no extra files/symlinks, byte counts and digests. Existing release preparation invokes re-read verification. Static size fit is not deployment/billing authorization. Official Cloudflare docs checked 2026-12-02: new static sites now prefer Workers Static Assets (Pages remains an alternative); static asset requests/storage free, Workers Free 20,000 files per version and 25 MiB/file; Pages dashboard upload 1,000 files and 25 MiB/file. Recommend asset-only configuration, no Worker script/Functions, bindings, paid features or automatic upload; owner must approve provider choice and exact release separately. Historical static-candidate CI staged 30 files, 83,524 bytes total, largest 18,273 bytes, within both published size limits; candidate is review-only. No account inspection, hosted behavior, real model rights, native/physical device or launch authorization inferred. No public assets, dependencies, provider changes or owner terminal work.

## Harness pilot (ADR-0092)
Existing static CI discovers tests/engineering-continuation.test.js via pnpm test. The evaluator is advisory, not a dispatcher or authorization engine. Keep both existing CI jobs unchanged; verify current head/base/synthetic merge and manually reconcile feature acceptance. No product or release gate changes. See autonomous-methodology.md.

## Durable task planning (ADR-0093)
Existing pnpm test discovers tests/engineering-task-state.test.js. Validate strict schema, dependency cycles, authorization, deterministic selection, stale checkpoints, active PR refusal, bounded stdin and fresh-process restart. No independent agent or live dispatcher evidence implied.

## Context integrity (ADR-0094)
Existing pnpm test checks original Git blob identity, bounded root size and critical routing links. Structural tests do not replace semantic governance review. Preserve both CI checks.


## Subsequent independent observation (ADR-0095)
ADR-0095 records independent ChatGPT Web handoff against PR #97 and exact main CI, stale checkpoint reconciliation and historical planner replay. ENG-02 acceptance is proposed by this change, effective only after both CI checks and exact revision review/merge; ENG-03 then requires semantic policy review. No dispatcher, release, deployment, spend or recurring schedule. [Evidence](independent-handoff-2026-12-03.md). Earlier checkpoints are historical. Re-fetch current main on every resume; replay does not authenticate GitHub or prove independent reasoning.

## GitHub intake verification (ADR-0096)
Existing pnpm test runs synthetic metadata/transport fixtures and context route checks. Keep both required checks; actual connector observations informed contract but local CLI authentication and checkout evidence remain unverified.

## Checkout evidence and event reservation (ADR-0097)
Existing pnpm test exercises synthetic pinned workflow/step/log binding, stale and duplicate refusal, concurrent exclusive reservation, interrupted record refusal and private directory constraints. No live authenticated adapter or agent execution claimed; both CI gates remain mandatory.

PR #101 same-PR recovery: the base-job synthetic log started at fractional second .814 but subsequent lines were .489 within the same second, violating the newly required monotonic timestamps. Use the observed earlier assertion start fractions and assert valid evidence before testing filesystem refusal. Preserve all fail-closed guards; no production validation or test bypass.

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
