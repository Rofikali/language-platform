# Language Platform Free — specification entry point

## Independent engineering handoff (ADR-0095)
ADR-0095 records independent ChatGPT Web handoff against PR #97 and exact main CI, stale checkpoint reconciliation and historical planner replay. ENG-02 acceptance is proposed by this change, effective only after both CI checks and exact revision review/merge; ENG-03 then requires semantic policy review. No dispatcher, release, deployment, spend or recurring schedule. [Evidence](docs/engineering/independent-handoff-2026-12-03.md).

## Engineering acceptance index
[Remaining engineering implementation](docs/engineering/continuation-roadmap.md) governs ENG-02–11, separate from product acceptance. A synthetic restart does not satisfy independent-agent or live dispatch criteria.


Authoritative owner-approved scope: Assamese-first and English writing, dictionary and Unicode tools, TXT/DOCX export, print/Save PDF and optional offline shell. Experimental speech recognition, microphone and WAV analysis are excluded from release, retained only as research. No account, application backend, tracking, payments, paid API or remote inference. See [operating contract](AGENTS.md), [design](docs/engineering/hld-lld.md), [verification](docs/engineering/verification.md), [threat model](docs/security/threat-model.md) and [release evidence matrix](docs/releases/free/evidence-matrix.md). Existing decisions and gate-specific evidence remain authoritative; this index grants no release authority.

For each new engineering milestone, record task ID, approved objective and non-goals, dependencies, functional and nonfunctional acceptance criteria, risk/rollback, exact revision and verification evidence. See [methodology](docs/engineering/autonomous-methodology.md). Feature completion requires verified criteria, not a fixed PR count.

## Event-intake acceptance
[Read-only event intake](docs/engineering/github-event-intake.md) is an ENG-04 preparatory component; exact checkout evidence, durable duplicate prevention and actual authorized live execution remain mandatory.
