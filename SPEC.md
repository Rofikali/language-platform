# Language Platform Free — specification entry point

## Current engineering checkpoint (ADR-0106)
#109 merged 100ecc2b2d0d19f28fc4a1c69ff869283c1f2b36; main CI 47297209575 passed. ENG-04 accepted (ADR-0105). Owner deferred Codex testing; ENG-05 unaccepted. [ENG-06–11 preparation](docs/engineering/eng06-11-preparation.md): advisory evidence, portfolio planning and reported metrics; no dependency bypass, dispatch, spend, schedule or release. Earlier holds historical.

## ENG-04 live acceptance diagnostics (ADR-0103)
ADR-0103: ENG-04 live acceptance diagnostics: fixed stage-only refusal reasons, explicit CLI exit 0 only for verified review/repair record, 2 for wait/reconcile, 1 for invalid invocation or setup. No credentials, signed URLs, raw logs or exception details in output. Acceptance still requires actual owner-environment dry-run against a completed open PR; no dispatch or merge authority.

## Operator recovery inspection (ADR-0102)
ADR-0102: read-only operator recovery inspection reconciles active lease, exact persisted history, current trusted Git observation and advisory wall-clock expiry. All outcomes require reconciliation; no PID takeover, signal, mutation, release, auto-retry, dispatch or acceptance. ENG-04 live CLI remains outstanding; ENG-05 blocked, ENG-06 gated.

## Independent engineering handoff (ADR-0095)
ADR-0095 records independent ChatGPT Web handoff against PR #97 and exact main CI, stale checkpoint reconciliation and historical planner replay. ENG-02 acceptance is proposed by this change, effective only after both CI checks and exact revision review/merge; ENG-03 then requires semantic policy review. No dispatcher, release, deployment, spend or recurring schedule. [Evidence](docs/engineering/independent-handoff-2026-12-03.md).

## Engineering acceptance index
[Remaining engineering implementation](docs/engineering/continuation-roadmap.md) governs ENG-02–11, separate from product acceptance. A synthetic restart does not satisfy independent-agent or live dispatch criteria.


Authoritative owner-approved scope: Assamese-first and English writing, dictionary and Unicode tools, TXT/DOCX export, print/Save PDF and optional offline shell. Experimental speech recognition, microphone and WAV analysis are excluded from release, retained only as research. No account, application backend, tracking, payments, paid API or remote inference. See [operating contract](AGENTS.md), [design](docs/engineering/hld-lld.md), [verification](docs/engineering/verification.md), [threat model](docs/security/threat-model.md) and [release evidence matrix](docs/releases/free/evidence-matrix.md). Existing decisions and gate-specific evidence remain authoritative; this index grants no release authority.

For each new engineering milestone, record task ID, approved objective and non-goals, dependencies, functional and nonfunctional acceptance criteria, risk/rollback, exact revision and verification evidence. See [methodology](docs/engineering/autonomous-methodology.md). Feature completion requires verified criteria, not a fixed PR count.

## Event-intake acceptance
[Read-only event intake](docs/engineering/github-event-intake.md) is an ENG-04 preparatory component; exact checkout evidence, durable duplicate prevention and actual authorized live execution remain mandatory.
