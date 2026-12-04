# Language Platform Free — specification entry point

## ENG-04 live acceptance (ADR-0105)
PR #108 owner live Codespaces results 0/0/2 independently reconciled; merged ce2629264ecc053e39cb740fa461122916cb32a7, main CI 47296504294 passed. ENG-04 accepted on integration; ENG-05 ready for bounded preparation only. See ADR-0105 and [operator preflight](docs/engineering/eng05-operator-preflight.md). No agent dispatch, spend, schedule or deployment. Earlier holds are historical.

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
