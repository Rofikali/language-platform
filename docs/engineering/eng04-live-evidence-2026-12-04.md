# ENG-04 live acceptance — 2026-12-04

Actual owner-reported GitHub Codespaces transcript: detached checkout b470a00e650797a4073223eaa54e2feaf481d259, Node v24.22.2. The runbook specified Node 22; actual Node 24 satisfies package engines >=22. Accept the actual runtime for this test, not a Node 22 live test or general compatibility guarantee. Pinned CI Node 22 unchanged.

[PR #108](https://github.com/Rofikali/language-platform/pull/108), [CI attempt 1](https://github.com/Rofikali/language-platform/actions/runs/47294850926), [reconciled owner report](https://github.com/Rofikali/language-platform/pull/108#issuecomment-7405782344). Independent GitHub inspection matched head/base/candidate, both exact job IDs and conclusions, candidate/head tree bd0e8ef028c7099d63b6a479665222ec4bea4fad, 366/366 tests, 2/2 required jobs, no review threads. Merge ce2629264ecc053e39cb740fa461122916cb32a7 observed with identical tested tree; [main CI](https://github.com/Rofikali/language-platform/actions/runs/47296504294) succeeded.

| Owner actual procedure | Sanitized result | Exit |
|---|---|---|
| Dry-run | review / exact-checkout-evidence-advisory-only | 0 |
| Fresh private mktemp journal chmod 700, explicit reserve | review / event-reserved-advisory-only | 0 |
| Same run/attempt and journal again | reconcile / event-already-reserved | 2 |
| Earlier #107 closed PR | reconcile / pr-identity-or-state | 2 |

Both positive records agree exactly. [JSON evidence](eng04-live-evidence-2026-12-04.json) preserves identities/outcomes, no secret or private path. Actual live acquisition, checkout proof and reservation/refusal observed; prior synthetic stale/malformed evidence tests remain mandatory. No direct terminal inspection or independent provider credential inspection claimed. Acceptance: ENG-04 accepted on reviewed integration; ENG-05 ready for bounded preparation, not automatic invocation. Keep journal; no new credentials, spend, schedule, deployment or release.