# Engineering operating contract

Scope: free static product only. Assamese first, English second; other languages require validated demand. No backend, paid API, payment integration, registration, paid product, remote speech fallback, tracking or ads without separate owner decision. Never present unverified Assamese recognition as working. Obtain explicit microphone permission. Do not publish user text, recordings or confidential inputs in logs/issues.

## Manual continuation
The owner's phrase **go ahead** (case insensitive) means continue the highest-priority unblocked task in next.md, for any human engineer or coding agent. Inspect current main, open PRs, checks and existing work first. Resume rather than duplicate. Repair failed CI before unrelated work; do not bypass checks. Define hypothesis, acceptance requirements, risk, implementation, tests, evidence and rollback. Update README.md, AGENTS.md, skills.md, next.md and affected ADRs/scoped docs in the same PR. Record actual state manually; no fabricated success, automatic status labels or arbitrary five-PR cap. Continue bounded PRs until acceptance criteria are met. **Maximum useful progress per manual invocation:** a single go ahead authorizes as many serial, verified, unblocked tasks as can responsibly be completed in the current session. Reconcile open PRs and exact-source evidence, implement/test/review/merge the selected milestone, update documentation, then advance to the next eligible milestone without requesting another go ahead merely because one PR finished. If a dependency is unavailable, document it and choose independent unblocked work where compatible with the serial integration gate. Stop only at actual safety, authorization, evidence, access, tool/session or resource limits; report the exact blocker and next task. No new background/autopilot schedule, arbitrary PR target, redundant verification PRs merely for activity, skipped checks or implied release/spend authorization. Review exact revision and verify remote state after merge. No recurring autopilot is enabled by this file. No paid spend, destructive operations, production deployment, or licensing grant inferred from go ahead. Keep main intact; no force pushes. Do not add C/Rust/server CI without an accepted ADR.

## Review lenses
L1 correctness; L2 implementation/tests; L3 module quality; L4 architecture/integration; L5 strategy; L6 research/reliability; L7 lifecycle governance. CA financial controls; MBA positioning; management milestones/risks; CISSP threat/privacy; CCIE DNS/TLS/cache; Linux/SRE reproducibility/resources/rollback; Assamese linguistic review for grammar, orthography, morphology, pronunciation, dialect fairness. These are review perspectives, not actual credentialed signoffs. Obtain qualified independent review where required.

## Package manager and WASM policy
Use pinned pnpm only for dependency management and scripts; no npm, npx, yarn or alternate lockfiles. Corepack is a permitted bootstrap, never disable integrity verification. Require frozen lockfile, no lifecycle scripts by default and review all dependencies. Prefer licensed local WebAssembly for measurable compute workloads; use JS/browser APIs for DOM, input and accessibility. Evaluate reusable WASM libraries first; write C/Rust modules only with scoped evidence. No unconditional native/server CI. Preserve existing strict CSP until reviewed WASM integration warrants narrowly scoped changes. No paid inference or external fallback. See ADR-0009 and docs/architecture/wasm.md.

## Workspace research boundary
Grouped palette and limited Roman suggestions are not approved InScript/phonetic IMEs. Never auto-replace unknown text or interrupt IME composition. Imports bounded, strict UTF-8, replace only with consent. Keep research WASM and speech evaluation outside public/ until browser, linguistic, security and license evidence. Report synthetic benchmark separately from real speech and mobile performance. See ADR-0010.

## Release candidate control
Run HTTP smoke and review-only candidate generation on the exact committed revision. Stage only explicitly allowlisted regular Git blobs; reject unknown assets and dirty worktrees. Keep manifest separate from upload assets. Candidate creation is not owner deployment approval, licensing clearance or device validation. Do not upload until release gates pass. See ADR-0011.

## Offline and model gates
ADR-0012 permits only explicitly opted-in shell caching, same-origin static requests and scoped cache removal. Bump CACHE_NAME on every shell content change; verify cache migration/rollback and no user document caching. No force activation. No remote inference. Model candidates require immutable revision, SHA-256, rights/attribution, runtime compatibility and real-device accuracy before adoption.

## Browser and artifact evidence
Run browser smoke in isolated loopback CI with synthetic text only, no credentials or remote sites. It uses hosted Chrome; sandbox bypass is limited to disposable CI tests, never recommended for end users. Record browser version and exact result. Model metadata pin is not proof of artifact verification; stream-hash local model files, reject bounds and mismatch, keep weights outside public/ and no network downloads in CI.

## Inference research boundary
Use original bounded adapters and injected sessions; validate actual ONNX signatures and full tokenizer/config provenance before a runtime integration. Reject unknown source characters, invalid/nonfinite tensors, nonterminating decodes and unsupported audio, never silently drop input. Release research tensors; cancellation is cooperative between calls, use a worker for real hard cancellation. No public assets or CSP change in ADR-0014. Record independently measured hashes and actual runtime evidence separately from synthetic tests.

## Runtime WASM audio scope
ADR-0015 approves only original bounded audio RMS/peak preflight in a disposable worker. Keep code local, no audio cache/storage/network requests, no remote speech fallback, no general unsafe-eval. Bump shell cache for any public change, synchronize HTTP and candidate allowlists, verify actual browser WASM offline. Model integration still separately gated; no paid service or production authorization.

## IMGENGINE Free engineering adoption (ADR-0016)
Read docs/engineering/principles.md, hld-lld.md, algorithms.md, verification.md and docs/releases/free/evidence-matrix.md. Apply KISS/DRY/YAGNI/SOLID proportionately; justify patterns, structures, complexity, math units/precision, ownership and limits. One active milestone, same-PR remediation, CI-first concise exact evidence, postmerge main verification, no arbitrary PR quota or automatic status fabrication. Static registry is explicit and security-sensitive; preserve independent tests, no wildcard admission. No unrelated native/API/Pro tests, no paid infrastructure, no publication without separate owner approval. Do not copy IMGENGINE private/account data or unrelated contracts.

## Resource lifecycle (ADR-0017)
Do not release an admission slot until noninterruptible file reads settle. Audio controller owns one job, worker and timer, detaches callbacks on release, validates worker results and rejects late publication; UI only observes state. Text import independently single flight. Do not claim termination proves immediate memory reclamation or global memory bounds. Verify cancellation, stale results, bounds and recovery, including offline browser regression. No generic scheduler until needed.

## Mathematical and recovery evidence
Use independent numerical or algorithmic oracles, deterministic edge cases and bounded exhaustive/property-style tests before accepting compute changes. Distinguish mock delayed file reads from actual worker execution and physical OS/device evidence. No changing acceptance tolerance to hide a failure. See docs/engineering/algorithms.md and ADR-0018.

## Local IndicXlit intake (ADR-0019)
Keep all actual model/runtime inputs outside repository. Require exact registered weight digests and independently reviewed metadata provenance, strict byte bounds and hash the same buffers passed to inference. External runtime lock/audit/rights and network isolation require operator review. No automatic model downloads in CI; injected mocks are not real inference. Do not ship a runtime, model or CDN fallback before separate acceptance. See docs/language/xlit-local-research.md.

## Bounded audio conversion (ADR-0020)
Diagnostic WAV input may opt into the explicit supported-rate set and resample to 16 kHz mono in the existing worker. Preserve strict 16 kHz research parser default, 2 MiB input and 30 s duration, normalized finite PCM, bounded phase table and output. Resampling is JS, RMS may use WASM. Do not claim microphone support, speech accuracy, real device latency or full frequency-response validation.

## Text fidelity (ADR-0021)
Validate DOM UTF-16 ranges; never split valid surrogate pairs in custom edits. Preserve intentional partial combining-mark selection (no automatic normalization); grapheme backspace when Segmenter exists, complete code-point fallback otherwise. Document UTF-8 BOM removal and CRLF/CR-to-LF import transformation. Native beforeprint snapshots displayed text only using textContent; cleanup afterprint/pagehide, never inject HTML. Synthetic browser print events/CSS are not physical print or generated PDF evidence.

## Microphone experiment (ADR-0022)
Only explicit user gesture requests getUserMedia. One per-page lease shared with browser speech; pending permission holds lease until settlement, active capture stops tracks and closes context before releasing; speech releases on end or failed startup. No force permission, recording persistence, export, remote upload or ASR claim. Five-second bounded AudioWorklet PCM16, silent output, existing WAV analysis worker. Fake-device Chromium tests only; physical permission/device evidence separate. Preserve CSP and same-origin shell.

## CI baseline verification (ADR-0023)
The existing static-checks job verifies the event revision (PR merge ref or push SHA); verify-merged-source verifies the exact immutable PR base SHA using the same full static suite. On push, only static-checks executes; the PR-base job is skipped. Require both completed successful jobs for PR integration, confirm base still matches main and head is unchanged. Never merge temporary diagnostic branches or hardcode historical verification targets into main. Subsequent substantive PR base evidence verifies the preceding main revision without a separate diagnostic PR. If direct push-run evidence is unavailable, label the current post-merge run unobserved until exact-base execution; do not invent success. No ruleset change or release implied.

## Literal document tools (ADR-0024)
KMP search and replace are exact case-sensitive UTF-16 literal operations, not regex, spelling or normalization. Validate well-formed input and term length, bound input/output and count before allocating replacement pieces. Explicit confirmation, revision/IME guard and stop local speech before mutation. Test independent native reference and offline browser cancellation/acceptance; no document storage, network or third-party linguistic claims.

## Roman phrase preview (ADR-0025)
Share one original experimental dictionary across one-word and phrase tools. Whole letter/mark/number/underscore runs: convert only exact ASCII-letter keys, preserve unmatched and mixed tokens and all separators. No silent normalization or inferred linguistic approval. Bound input/output; reject malformed UTF-16/NUL; require explicit preview and current source identity before insertion, respect both composition states. No new external dictionary/model rights or storage. Verify actual browser literal replacement fixture uses literal dollar-ampersand, not generated substitution syntax.

## Session custom dictionary (ADR-0026)
Parse bounded user-supplied literal roman=word snapshots before activation; ASCII raw key before casefold, Bengali-Assamese block letters/marks with internal joiners only, reject duplicates and invalid lines, no silent partial apply. Explicit custom precedence with override count. Snapshot closure is read-only; refresh word and invalidate phrase after apply/clear; guard IME and stale input identity. No autosave, upload, corpus adoption or linguistic correctness claim. Reset draft and active mapping on clear/pagehide; inserted document text remains user-controlled.

## Ranked Roman keys (ADR-0027)
Bound candidate scan to original 16 plus up to 128 custom keys; deduplicate by Roman key, exact lookup separate, prefix first then <=2 ordinary Levenshtein edits, deterministic ASCII tie order, top five only. No fuzzy for query shorter than three units, no automatic replacement, no linguistic or neural confidence claim. Current input, active immutable lexicon and live candidate ownership guards required at insertion; IME protected. Independent full-matrix and full-sort oracles plus offline DOM regression. No new corpus or dependency.

## Unicode inspection and metrics (ADR-0028)
Preserve existing count semantics with single-pass O(1) scalar counters, no whole document arrays. Pause automatic metrics above 1048576 UTF-16 units; no new editor admission cap. Read-only explicit selection inspector <=128 units, validate range and full selected pairs, show numeric code points/byte widths/categories only using textContent. Snapshot clears on edit/composition/clear/pagehide; selection changes alone do not refresh it. No normalization, spelling or language correctness judgment. Independent prior-counter and TextEncoder oracles, offline DOM. No storage/network.

## Writing templates (ADR-0029)
Keep original, immutable generic text scaffolds; no official forms, legal guarantees, imported corpus or sensitive defaults. Preview before explicit insertion; confirm nonempty selection replacement and revalidate revision, text, range and current template identity before mutation. Guard IME and cancel speech on accepted mutation. Never store drafts or automatically fill personal data. Offline DOM evidence, native linguistic review separate.

## Local DOCX export (ADR-0030)
Export only, fixed three-part WordprocessingML ZIP with no compression, arbitrary paths, macros, external links, embedded fonts or network. Bound source, paragraphs and archive; reject invalid XML 1.0 text; escape all user markup; preserve tabs, spaces and paragraph breaks. Independent central-directory/Node CRC and Chromium XML/Blob roundtrip tests; do not claim Word/LibreOffice rendering before actual open tests. No new dependency or general ZIP parser; explicit download and object URL cleanup.

## Office compatibility evidence (ADR-0031)
Optional local `pnpm test:docx:office` requires operator-provided LibreOffice/unzip; no auto-install or CI/production dependency. Synthetic fixed fixture only, fresh private temp profile, no user paths, bounded subprocess time/output and cleanup in finally. Verify exact exporter source, archive CRC, text roundtrip (only LF normalization and one documented extra terminal LF permitted), PDF conversion. Visual review separate; never extrapolate one LibreOffice fixture to Word/all fonts/devices. Record actual tool/version/source and limits.

## Browser PDF evidence (ADR-0032)
Keep browser Print / Save PDF distinct from custom PDF generation. Verify actual offline Chromium Page.printToPDF on synthetic content, native before/afterprint events, PDF signature/end marker, snapshot cleanup, unchanged editor and cache exclusion. If preinstalled pdftotext exists, independently check literal text and named UI exclusion; report absence as NOT RUN, never install automatically or claim visual/physical/font validation. No PDF fixture in public assets, no user data.

## Offline cache transition (ADR-0033)
Every PR changing committed public/ assets (including headers/worker/registry) must increase the canonical numeric shell cache version, preserve ownership prefix, and use a fresh version even for content rollback. Check immutable base vs event Git snapshots, never dirty worktree or user-controlled shell interpolation. No automatic version rewrite or bypass. Docs-only changes need no bump. PR transition check does not prove service-worker activation, multi-tab migration or direct push enforcement.

## Offline update integration (ADR-0034)
Keep actual Chromium multi-tab transition smoke in both existing static jobs. Use isolated browser profile, synthetic in-memory server generations only, real worker lifecycle without skipWaiting, failed install rollback to active shell, waiting update while old clients remain, removal refusal, activation after old clients close, cache inventory and unrelated-cache preservation. No private content or deployment, no claims of actual hosting rollback or physical-device behavior. Fail CI on required browser lifecycle assertion failure.

Bootstrap evidence rule: the candidate static-checks always executes the new offline update command. The immutable historical baseline may predate the test file; explicitly report NOT PRESENT in that case, not PASS for the new test. Once present, the baseline must run it and fail on errors; all preceding baseline checks stay mandatory. Initial PR #34 run 46800735852 candidate passed 115 tests and both failed-install/multi-tab browser assertions; baseline failed solely because the newly introduced command did not exist in its checked-out revision. Same-PR correction, rerun both jobs before merge.

## Cache miss fail-closed (ADR-0035)
For admitted shell paths, read only active cache namespace via CacheStorage.match; no cache creation or network fallback on missing entry/namespace or read failure. Return inert no-store text 503 and explicit recovery instructions; do not erase open documents or auto-unregister. User saves/exports text before removal/closing; browser site settings recovery if UI cannot load. Test exact namespace and real Chromium deliberate eviction while newer fixture exists, no network request, no namespace recreation, explicit removal/reopen. No broader atomic-hosting guarantee.

## Go ahead keyword — maximum verified work
Reaffirmed owner instruction: `go ahead`, regardless of capitalization or surrounding request wording, is the manual continuation keyword for any authorized engineer/agent. Do as much useful serial work as possible in that invocation; do not stop solely after one PR, a fixed count or a completed subtask. Reconcile prior evidence, fix failures within the same PR, merge only with all required checks, update root/scoped docs, then proceed to the next eligible milestone. Stop only for an actual safety, evidence, permission, resource or session limit and report it. No background schedule or release/spend authorization.

## Shell integrity (ADR-0036)
Every cached shell path must match the committed SHA-256 manifest for its cache version. Increase version and regenerate via pnpm shell:integrity on public changes; CI checks exact bytes with Node crypto. Native Request integrity plus redirect refusal protects precache from mismatched bytes; manifest itself is a worker module, not cached and not independently signed. Do not claim trusted origin compromise protection or atomic hosted release.

## Keyboard and narrow-screen usability (ADR-0037)
Preserve native control semantics and existing selection/IME guards; keyboard-activated palette and editing buttons retain their own focus, pointer insertion returns to editor as before. Provide workspace anchors and visible focus. Test actual Chromium keyboard events, 320/390 CSS-pixel page overflow and palette target dimensions; do not infer physical Android/screen-reader/full accessibility conformance. Regenerate shell integrity and bump cache version for public changes.

## Contrast evidence (ADR-0038)
Use explicit theme control/focus/placeholder colors, preserve forced-colors behavior and native controls. Verify actual computed representative contrast >=4.5:1 text/placeholder and >=3:1 border/focus in light/dark Chromium. Do not equate sampled checks with WCAG conformance, forced-colors actual rendering, screen reader or physical device evidence. Update integrity and cache version with public changes.

## Xlit external intake boundary (ADR-0039)
Read untrusted external manifest and reviewed runtime package metadata/lock through bounded regular no-follow nonblocking descriptors, not stat then unbounded read. Graph read still requires exact registered SHA-256. Resolve actual runtime package and entry within reviewed external directory (internal pnpm symlink allowed, parent fallback or escape refused), report exact observed lock digest. Operator must keep reviewed directories immutable and independently audit runtime dependencies/WASM, rights and network isolation. Not a filesystem sandbox or lockfile authenticity proof. No download, install or real inference claim from mock tests.

## Selected job and session continuation — owner reaffirmation
If the owner selects a numbered work/job/move, prioritize that milestone and exhaust useful verified substeps in the current session. Do not quietly substitute unrelated features or mark partial evidence complete. Once accepted, continue the next eligible ordered milestone under the maximum-progress rule; if blocked, record exactly what was completed, what remains, and the next resumable action. A subsequent `go ahead` resumes the active unfinished job (or next eligible job after acceptance), with as much safe verified work as the session permits. Update root/scoped docs in the same PR. No arbitrary PR cap, recurring schedule, production approval or spend.

ADR-0040 permits only explicit local operator acquisition outside repository, never model downloads in CI or browser. Use immutable revision, bounded HTTPS response and explicit redirect allowlist, no credentials, validate registered exact bytes/SHA256 and upstream metadata Git blob identity; record observed manifest only after all five verified, not approved manifest. Independent provenance/rights review remains mandatory before runtime execution. No substitute model revision or guessed digest.

## Manual acquisition fallback (ADR-0041)
For the active model acquisition job, support browser/manual transfer from the exact immutable upstream revision and read-only `pnpm model:inspect:xlit` in an external directory. Require actual bytes and existing registered identities, report partial checks distinctly and skip graph reads until metadata and codec pass. Output observed manifest only when complete, never write an approval manifest or modify inputs. No credentials, network, runtime or normal CI download. Do not endlessly repeat unchanged failed DNS routes or advance to job 2 without verified bundle and independent review. Subsequent Go ahead resumes Job 1 until acceptance or documented blocker; no arbitrary PR quota.
