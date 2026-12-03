# ADR-0070 — Writing accessibility and local acceptance

Status: merged and CI verified; no deployment or final release authorization.

Hypothesis: existing focus, layout and computed contrast checks do not guarantee controls appear in the browser accessibility tree with usable names, roles and live status semantics. Extend the existing real Chromium test with actual CDP accessibility nodes, check named controls and palette buttons, status roles/live behavior, editor language attributes and offline reload. Retain all prior coverage. Do not record user content. No public bytes or dependencies changed.

Acceptance: both required CI jobs and post-merge verification; check names, roles, file input labels, live status and palette names in actual browser tree. Browser accessibility semantics are not screen-reader output, native Assamese approval, accessibility conformance certification or physical-device signoff. Independent reviewer still required.

Provide a local-only reviewer procedure for exact source, writing tasks, evidence recording, and offline cleanup. No public preview or account changes. Stop at actual human/device/legal/hosting gates.

Verified PR #73 and main CI 47037549485: 252/252, online and offline AX 23 controls, 6 live statuses, 78 keys, 2 file inputs. Physical screen reader/device not run.
