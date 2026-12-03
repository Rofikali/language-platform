# Writing-only release — local acceptance protocol

## Current owner-led release governance (ADR-0087; 2026-12-03)
The owner explicitly approved a proportionate owner-led release assessment for Language Platform Free, retaining applicable legal, privacy, copyright and security obligations and maximum-progress preparation for Cloudflare Workers Free. [Current owner-led policy and evidence worksheet](owner-led-release-assessment.md) supersedes prior blanket independent-review requirements, not historical observations or mandatory obligations. Owner or a competent delegated reviewer may assess actual manual and automated evidence; targeted independent/qualified advice is required for material unresolved risks, lack of competence or where legally required. Do not convert a governance decision, CI success, AI inspection or missing observation into a gate PASS. All ten gates, exact-source/tree external approval, disabled endpoint, draft-notice refusal, zero-paid-service boundary and both CI checks remain. Complete real native/device checks and support/provider evidence; unresolved material risks block publication. PR #89 merged 38cafd882ee10be9f00124734f041685760b3d67; both PR jobs passed, main CI 47105309399 job 144249436150 passed 285/285. v26 observed tree dc94d904d4955eb69add653a6854a7cd5e5bd24df756dafb6f99ce9ccb08a497 (18 assets, 71512 bytes); notice content still draft; v25 inventory is historical. No deployment or release authorization. No routine documentation PRs for activity.

> **Current release review (v25):** use [the current acceptance packet](current-acceptance-v25.md) for the latest exact observed asset inventory, actual local Cloudflare verification, native review and owner evidence intake. Older v23/v24 candidate counts and statuses below are historical. Review-only, not deployment authorization.

Status: NOT AUTHORIZED FOR PUBLICATION. Owner has approved scope, not release. This is a procedure for actual observations by the competent owner or delegated reviewer; no results pre-filled. Use synthetic fixtures only.

## 1. Exact local source and review candidate

On a Linux review machine or authorized local development environment with Git, Node 22, pinned pnpm 10.32.0 and Chrome available, use a new checkout, not a working directory containing private files. Record source SHA and browser/OS versions. The current observed writing-only v25 inventory is [observed-candidate-0074.json](observed-candidate-0074.json). New source revisions require their own exact manifest; same public tree digest can support unchanged-asset comparisons but does not itself approve a new release.

```sh
git clone https://github.com/Rofikali/language-platform.git lp-review
cd lp-review
git checkout --detach <exact-reviewed-commit>
git rev-parse HEAD
git status --porcelain
corepack enable pnpm
pnpm --version
pnpm install --frozen-lockfile --ignore-scripts
pnpm test
pnpm test:http
pnpm test:browser
pnpm test:offline:update
pnpm release:prepare
```

Replace the placeholder with the full reviewed commit before running. Verify printed candidate directory and source SHA using `pnpm release:verify <candidate-root> <full-source-commit>`. No upload. Keep candidate manifest separate from public assets. If any command fails, record exact command and non-sensitive error, stop and remediate. Do not install unreviewed tools or bypass TLS/security settings.

## 2. Physical browser review

Run `pnpm dev` in the exact checkout; the development server listens on loopback only. Open the printed loopback URL in a browser on the same machine. Save your work before closing. Do not expose the server to the LAN, forward a public port, use a public Codespaces URL or upload to a CDN merely to test. For Android, use a separately approved local/access-controlled HTTPS setup or an authorized USB loopback forwarding setup if the device/host supports it. If unavailable, record Android NOT RUN. No physical-device PASS from emulation.

Complete the D01-D12 tasks in [static acceptance packet](static-acceptance-packet.md). D12 now checks absence of speech/WAV/mic features, not audio recording. Use only synthetic test text:

```text
মই অসমীয়া ভাষাত কথা কওঁ।
০১২৩৪৫৬৭৮৯ / ৰ ৱ র / শিক্ষা / English 😀
```

Confirm actual native keyboard composition, selection, undo/redo, Roman dictionary unknown words, custom dictionary import/export, templates, actual TXT/DOCX/PDF file open, screen reader labels and live status, 200% zoom, keyboard-only focus, portrait/landscape, offline opt-in and airplane mode where feasible. Export before closing or removing cache. No claim that the UI acknowledges a real filesystem write. Test actual fonts/IME and record exceptions. A fluent owner or competent language reviewer must assess natural wording separately from technical code-point preservation.

## 3. Evidence record (one per device/task)

- Reviewer role / date:
- Exact source SHA / public tree SHA-256:
- Device class / OS / browser version / actual IME / screen reader if used:
- Task ID / synthetic input / expected result:
- Actual result: PASS / FAIL / NOT RUN:
- Non-sensitive evidence reference:
- Limitations / remediation / retest:
- Owner-led reviewer acceptance: PENDING until explicitly decided.

Do not include personal documents, IP addresses, device serials, private emails, passwords or recordings in public issues. Local reviewer can share a redacted summary. If permissions or physical access are unavailable, report the exact blocker; do not simulate approval.

## 4. Cleanup

Export any synthetic documents you want to keep, acknowledge only intentional discard, use Remove offline cache, close all platform tabs, then reopen online and verify cache removal as appropriate. Stop local server with Ctrl+C. Delete the isolated review checkout/candidate only when you confirm the paths and no needed files remain. Do not remove unrelated browser data or other workspace files. This is logical cleanup, not secure erasure.

## 5. Remaining owner decisions

No new work on excluded research is needed for first release. Confirm rights/operator/support, accepted privacy/terms with targeted qualified advice where required, provider account and no paid features, actual hosting headers/retention and final exact candidate approval. No deployment or tag until gates pass. A private review environment decision is separate from publication.
