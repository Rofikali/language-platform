# GitHub event intake — ENG-04 preparatory slice

Read-only explicit local observation of a known PR, run and attempt. No webhook listener, schedule, privileged workflow, token creation or AI execution. Use an existing appropriately scoped GitHub token only if independently authorized and available. The optional CLI reads GH_TOKEN or GITHUB_TOKEN from the local environment; never paste tokens into issues, prompts, repo files or command arguments. GET only, fixed HTTPS host/repository/path allowlist, no redirects, timeout and bounded response. No new dependencies. Token access and live execution in the owner's environment are not validated by mock tests.

Inputs: positive numeric PR/run/attempt; library optionally accepts a bounded caller-maintained set of observed run-attempt keys. Verify same repository numeric ID/name, same-repo open nondraft PR targeting main, current main base, pinned static CI workflow identity/path, run trigger/head/branch/attempt, candidate parents, exactly two required job names and identities. Re-read PR/run/main to detect changes. Unknown/malformed or stale observations fail closed; pending run waits. Duplicate detection requires a trusted persisted seen set; this slice does not implement a durable event journal. External state can change after observation.

GitHub's run head SHA describes PR head; the run's pull_requests array may be empty (observed on actual PR #97). Neither proves exact checked-out candidate or base. Even matched metadata yields reconciliation with checkout evidence required, not review, repair, merge or dispatch. Next slice must independently obtain exact checkout proof bound to run/job/attempt and durable event deduplication before acceptance. Live read-only GitHub connector observations of PR #97 informed field contracts, but the new CLI was not executed against live credentials. Tests use synthetic API fixtures and transport injection only.

Manual usage in approved local environment: `node infra/engineering/observe-github.mjs <PR_NUMBER> <RUN_ID> <ATTEMPT>`. No new workflow triggers or CI permissions. The owner supplied a task selection excerpt; separately, PR #98 records the actual fresh ChatGPT Web handoff and accepted ENG-02 on merge. Context semantic review is included in ADR-0096; ENG-04 is only a preparatory metadata slice, not accepted. No live dispatcher or spend.

## Subsequent evidence slice (ADR-0097)
See [exact checkout and local reservation](event-evidence-journal.md). The verifier and reservation library are separate from the metadata CLI; authenticated live log acquisition and integration remain outstanding.

## Integrated observation (ADR-0098)
See [integrated event processing](integrated-event-processing.md) for explicit authenticated acquisition and dry-run/optional journal path. Mock verification is not live authentication; ENG-04 acceptance and ENG-05 dependencies unchanged. No new workflow or execution authority.
