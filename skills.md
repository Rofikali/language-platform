# Engineering skills and reusable workflows

- Frontend: semantic HTML, CSS, ES modules, native browser APIs, accessible keyboard and editor. No dependencies until justified; Node for tooling only.
- Unicode: BCP 47 as-IN/en-IN, UTF-8, grapheme-aware editing, preserve original text and mixed scripts. Evaluate CLDR/Unicode and verified keyboard layouts. Distinguish normalization for search from modifying documents.
- Speech: local capability detection, opt-in microphone, stop/abort, errors, no remote fallback. Evaluate ONNX Runtime Web, WASM CPU baseline, optional WebGPU, pinned model manifests and memory budgets only after rights review.
- Security/SRE: least privilege CI, immutable action revisions, CSP, headers, asset limits, network inspection, browser matrix, rollback and evidence.
- Business/finance: zero recurring infrastructure commitment, actual cash ledger, time cost, demand interviews, sponsorship research only; no payments or ads in initial build.
- Continuation: "go ahead" invokes AGENTS.md and next.md. Read current state first, verify exact revision, sync all four root documents, do not claim a green check before confirmation.

- Toolchain: Node 22 + pinned pnpm 10.32.0 via Corepack; frozen lockfile, ignore scripts, use `pnpm test` and `pnpm dev`. No npm/npx/yarn commands.
- WASM: compare JS reference with scalar WASM and optional SIMD/WebGPU; use worker isolation, bounded memory and buffers, no private data network access, license/provenance and same-origin asset integrity. Evaluate ONNX Runtime Web, local audio DSP, OCR, document codecs and shaping. Benchmark realistic workloads and low-end Android before selecting a backend; preserve JS manual typing fallback. See docs/architecture/wasm.md.

- Workspace: grouped repertoire, native IME guard, explicit Roman candidate acceptance, bounded TXT import and browser print. `pnpm bench:wasm` measures scalar PCM RMS (Node-only, fixed 64 KiB memory, includes copy/validation). Use research/speech/metrics.mjs for bounded WER/CER fixtures. Synthetic checks are not ASR or mobile validation.

- Release evidence: `pnpm test:http` for actual HTTP status/headers and denial checks; `pnpm release:prepare` for exact Git-blob staging, SHA-256 manifest and fresh temp directory. No Cloudflare credential or publication action; inspect evidence and retain noindex until launch approval. Update allowlist intentionally in any static asset PR.

- Offline: service worker module, manifest, static allowlist, same-origin GET/no query, versioned shell cache, no document/audio caching. Test activation, cache update, offline reopen and removal on real browsers. Model intake: verify exact card/license, immutable artifact hash, tensor signature, tokenizer, runtime, distribution and consented evaluation.

- Browser integration: `pnpm test:browser` drives installed Chrome via Node WebSocket/CDP, ephemeral loopback and synthetic data. Validate service worker and cache removal; still require Android, IME, print and microphone tests. `pnpm model:verify` uses a local file and pinned advertised SHA-256; no download or production approval.

- Inference contracts: IndicXlit encoder/decoder autoregression with int64 token tensors, bounded greedy decoding and explicit EOS; CTC repeat collapse and blank separation; bounded strict PCM16 WAV parser. Inject sessions for synthetic fixtures. Test tensor disposal, malformed inputs and cancellation. Artifact verifier uses Linux descriptor-based no-follow read and bounds. See ADR-0014 and docs/language/inference-integration.md.

- Browser WASM: local PCM16 WAV check in disposable module worker, transferable ArrayBuffer, 30 s/2 MiB caps, 64 KiB fixed WASM memory per block, weighted RMS and peak, cancellation/timeout by termination. Native JS fallback. Test offline WASM in Chromium and verify same-origin asset allowlists; no audio retention claim beyond application behavior.

- IMGENGINE Free adaptation: review principles/HLD/LLD/DSA math register and CI-first policy; formulate hypothesis, invariant, complexity, ownership, bounds, security, cost and rollback. Use immutable registry for shared asset contract, tests for exact inventory and explicit exclusions. Review actual PR/head/main evidence, only concise failed-step excerpts. Independent Free release matrix; no automatic release.

- Single-flight lifecycle: inject worker/timer/observer; idle -> reading -> running -> idle, or reading -> draining -> idle on cancel/timeout. Own job identity, detach handlers/terminate/clear timer; validate finite output and bounds, transfer once. Test deferred promises and stale callbacks. Keep text import read slot through finally. ADR-0017.

- Numerical verification: exact PCM extrema, unequal RMS blocks, 30 s admission, malformed RIFF, independent full-matrix edit distance and exhaustive tiny CTC sequences. Browser recovery: defer a synthetic File.arrayBuffer in isolated test only, cancel via actual UI, hold slot through settlement, restore native method, actual offline WASM retry and invalid WAV recovery. No private inputs.

- Local IndicXlit research: five-file manifest, exact pinned weight hashes, independently reviewed metadata hashes, bounded descriptor reads, strict codec, exact session names, single-thread WASM provider, session release. External reviewed pnpm runtime only. Run pnpm model:xlit using the local handoff; never equate mock tests or three words with accuracy.

- Maximum-progress continuation: in a single manual go ahead, repeat inspect -> select -> implement -> verify -> merge -> reconcile docs and evidence -> next unblocked task until real session/authorization/resource/evidence boundary; do not stop at one arbitrary PR or create redundant work. No autopilot or release implied.
- Audio conversion: supported PCM16 rates, exact rational phase, 64-tap Blackman-windowed sinc, 16 kHz output, normalized finite bounds, explicit clamping and rounded output count. Test DC, pass/stop tones, duration, malformed input and real offline browser. JS conversion; WASM RMS only. ADR-0020.

- Text fidelity: validate UTF-16 indices, snap collapsed pair-interior carets after pair, expand split selections to complete surrogate pairs, Segmenter grapheme backspace and O(1) code-point fallback index lookup. Strict UTF-8 import, leading BOM removal, CRLF/CR-to-LF, no NFC/NFD. Test exhaustive short ranges and actual DOM, print snapshot textContent/event cleanup and print CSS. ADR-0021.

- Local microphone: acquire page lease, explicit getUserMedia, supported-rate AudioContext, bounded silent AudioWorklet, PCM16 WAV in memory, stop tracks/disconnect/close before handoff to existing single-flight worker. Cancellation while permission pending drains late stream; no new admission. Test fake sessions and Chromium fake device, never real private audio in CI. ADR-0022.

- CI baseline integrity: verify event SHA and immutable PR base SHA in separate existing named jobs; no fixed historical commit, no temporary diagnostic merge, no duplicate push job. Compare PR base with current main immediately before expected-head merge. Reconcile independent base results on next substantive PR; do not claim unseen push results. ADR-0023.

- Literal document search: build bounded KMP prefix table, find next with wrap, two-pass nonoverlapping replacement (count/output cap before allocation), literal replacement strings, UTF-16 validity, explicit confirmation and revision/IME guard. Exhaustive small native-oracle tests plus offline browser. ADR-0024.

- Phrase preview: shared dictionary Map, bounded Unicode word-run scan, exact ASCII-key lookup, preserve separators/unknown/mixed-script tokens, explicit counts and current preview insertion, IME and stale preview refusal. Test literal string fixtures including dollar-ampersand without replacement-string interpolation when generating tests. ADR-0025.

- Custom dictionary: parse bounded line mappings to a private Map; immutable lookup facade, atomic validation, case-insensitive duplicate refusal, custom precedence, output expansion cap, stale word/phrase guard, clear/pagehide reset. Unit and offline DOM tests, no new dependency or language corpus. ADR-0026.

- Ranked Roman dictionary: bounded union of keys, two-row Levenshtein (ASCII <=32), prefix distance/tier and deterministic ASCII tie-break, bounded sorted top-five buffer, explicit current-snapshot insertion. Verify independent DP/full-sort oracle, maximum 128 custom entries, stale and composition guards. ADR-0027.

- Unicode inspection: stream code-point/whitespace/CRLF metrics (constant counters), pause live count over 1 Mi UTF-16 units, validate bounded selection, calculate UTF-8 widths per code point, show numeric rows and simple categories with absolute UTF-16 offsets. Clear on mutation/composition/pagehide; test prior count oracle, TextEncoder, split pair and offline DOM. ADR-0028.

- Original writing templates: frozen catalog, strict ID lookup, readonly preview, explicit selection replacement consent with revision/range/source guard, IME protection and existing editor insertion contract. Test Unicode adjacency, unknown keys, catalog bounds and offline DOM. ADR-0029.

- DOCX export: fixed OPC content types, root relationship and main WordprocessingML part; literal escaped text, w:tab and paragraph boundaries, bounded stored ZIP headers/central directory/CRC32, deterministic metadata, explicit Blob download and URL cleanup. Independent Node CRC/central-directory and Chromium DOMParser text roundtrip. Actual office-app compatibility separate. ADR-0030.

- Optional DOCX office smoke: operator-provided LibreOffice/unzip, isolated temp profile and synthetic fixture, unzip integrity, Writer text recovery, PDF conversion, finally cleanup; record exact source and actual tool version. Manual visual inspection and Word/mobile validation separate. ADR-0031.

- PDF browser smoke: CDP Page.printToPDF with CSS page size and no browser headers, synthetic content, verify signature/EOF and actual print events, cleanup/cache exclusion; optional preinstalled pdftotext literal text/selected UI exclusion check with explicit NOT RUN if missing. No physical print/visual claim. ADR-0032.

- Cache transition: exact Git base/event SHA, shallow two-parent checkout, committed public tree diff, stable ownership prefix, strictly increasing canonical version on changes, reject stale rollback; fixture tests in disposable Git directory. No auto rewrite; separate browser update/migration evidence. ADR-0033.

- Offline update smoke: real Chromium browser-level CDP, isolated profile, loopback current assets with synthetic version/comment changes and a deliberate 503 during install; two old clients, waiting worker, failed namespace cleanup, guarded removal, activation after close, offline new shell reload and unrelated-cache preservation. Run pnpm test:offline:update. ADR-0034.

Bootstrap evidence rule: the candidate static-checks always executes the new offline update command. The immutable historical baseline may predate the test file; explicitly report NOT PRESENT in that case, not PASS for the new test. Once present, the baseline must run it and fail on errors; all preceding baseline checks stay mandatory. Initial PR #34 run 46800735852 candidate passed 115 tests and both failed-install/multi-tab browser assertions; baseline failed solely because the newly introduced command did not exist in its checked-out revision. Same-PR correction, rerun both jobs before merge.

- Cache eviction: active namespace match only, explicit 503 on miss/read error, no network fallback or cache recreation, inert response and user-controlled recovery. Test missing file and entire cache with newer fixture server, exact HTTP request counts, unchanged editor and online reopen after removal. ADR-0035.

- `go ahead` is the maximum-progress manual keyword: reconcile, repair, implement, test, review, merge, document, repeat on next unblocked task without arbitrary PR count. Stop at real evidence/authorization/resource/session limits. No autopilot implied.
- Shell integrity: regenerate canonical SHA-256 map via pnpm shell:integrity after cache bump; CI exact digest check, native SRI Request on install, no redirects, failure cleanup. Synthetic server recomputes expected fixture hashes separately and deliberately corrupts one response. ADR-0036.

- Keyboard/mobile usability: native buttons with activation-origin focus behavior, workspace anchor links, visible focus and bounded flex/grid widths. CDP 320/390 viewport, page overflow and palette dimensions, real Enter/Space/Tab activation and focus assertions. No physical device/AT claim. ADR-0037.

- Contrast checks: WCAG relative luminance and ratio using actual Chromium computed opaque RGB, representative text/placeholder/border and native keyboard focus, light/dark themes. Preserve OS forced colors and native semantics; no full accessibility claim. ADR-0038.

- Xlit intake: regular descriptor snapshot for metadata/graphs, byte caps and graph hashes, realpath containment of external pnpm package and actual resolved entry, lock digest reporting. Refuse symlink escapes, FIFO, parent fallback and wrong runtime version. Mock fixtures never import external code. ADR-0039.

- Job-directed Go ahead: resume explicit selected job until acceptance or real blocker; advance next eligible ordered job only after acceptance, or independent substeps compatible with selected job. Reconcile and document exact progress and resumable next action. Maximum useful serial work per invocation, no automatic schedule.
- Pinned Xlit acquisition: explicit non-CI local command, immutable URL, bounded response streaming, approved HTTPS redirects, exact graph sizes/SHA256 and metadata Git blob checks, validate codec before graphs, observed manifest only after complete success. Partial files stay outside repo; no inference or approval. ADR-0040.

- Manual acquisition fallback: pinned browser download, external directory, read-only bounded descriptor inspection, exact identity and UTF-8/codec verification, per-file partial evidence and nonzero incomplete exit. Observe manifest only after complete success; no automatic rights approval or inference. ADR-0041.

- Codespaces Job 1: owner checks quota, creates smallest personal Linux Codespace on main, checks clean checkout/Node >=22, runs existing acquisition or read-only inspection script against an external private directory, returns only non-sensitive JSON/error and stops compute. No dependency install needed for direct Node entrypoints. No runtime or production claim. See docs/language/xlit-codespaces.md.

- Verified acquisition handoff: reconcile owner report against pinned exact sizes/SHA256 and codec; record evidence source, distinguish owner execution from agent reproduction. Pin verified target identity. Prepare external lock-only runtime review, audit and provenance; frozen scripts-disabled installation and bounded inference only after acceptance. ADR-0042.

## Actual Xlit research baseline (ADR-0043)
Owner-provided actual offline WASM smoke and three fresh-process runs accepted as private research evidence, not agent reproduction or production readiness. See docs/language/xlit-actual-evidence.md. Mean load 1025.173 ms, mean word latency 160.435 ms, mean peak RSS 335.935 MiB; identical outputs but only 1/3 provisional exact matches. No repeat owner terminal testing of accepted checkpoint. Repository-side bounded exact Unicode code-point scoring with up to five references/candidates; no silent normalization, synthetic tests are not native-reviewed accuracy. New actual execution, browser/device and redistribution gates remain separate. Keep public assets, dependencies and CI download policy unchanged.

## Ranked Xlit research (ADR-0044)
PR #44 merged 756f5abb1397cf128af4a96b91afbcea4f258293; CI 46849617770 both required jobs successful (143350648417, 143350648973). Candidate adds original unreviewed 64-row draft reference inventory (3 diagnostic, 61 draft-evaluation), pure sequential comparison and bounded beam search. Width 1–5, at most 40 steps and width × steps decoder calls per word; stable full-vocabulary log-softmax, raw cumulative log probability, deterministic token-ID ties, separately retained unique completed candidates; invalid script/special tokens not emitted. No claims of calibrated confidence, optimal global search, native review, real-model accuracy or improved latency/memory. Baseline greedy remains unchanged. Synthetic sessions only in CI; no public assets/dependencies/downloads. Do not ask owner to repeat prior terminal checks. Actual comparison needs separate approved external model/runtime execution, and corpus review must precede final quality conclusions.

## Sustained Xlit research and explicit comparison modes (ADR-0045)
PR #45 merged 2e832d03572009022ca76e54b03ae2bab953bca8; CI 46850427243 event 143353416886 passed 146/146, exact base 143353417339 passed. Candidate shares one session lifecycle across original smoke, bounded greedy/beam draft comparison and sustained memory modes. Fixed 3-word workload, 2–32 rounds (default 8), one session pair, per-round RSS/heap/external/arrayBuffers snapshots and output consistency, before-load/after-release snapshots; no forced GC or leak threshold. Explicit optional --compare and --lifecycle flags in existing local runner; default unchanged; no real execution in CI, no new downloads or owner terminal requests. Synthetic tests verify lifecycle, cancellation, partial initialization, release and comparison. Actual comparison and sustained memory observations remain NOT RUN; native review, performance and distribution gates unchanged.

## Hybrid Xlit research routing (ADR-0046)
PR #46 merged 55a74c090075d82e3d3e1d52f3161db1cbf59777; CI 46850757758 event 143354545809 passed 152/152, exact base 143354546398 passed. Candidate research-only hybrid uses existing experimental 16-word dictionary and explicit session custom snapshot, never the evaluation reference inventory. Exact custom > built-in > injected ranked neural result; known words skip neural by default, optional expansion preserves priority and deduplicates to five outputs. Unknown words without predictor return no suggestion. Validate bounded Roman key, script text, finite ordered scores, unique neural candidates and budget indicator; no score comparison across sources, no confidence or automatic insertion. Single-flight neural admission drains until settlement even on cancellation; dictionary-only path remains usable. No public assets, new corpus, model downloads, runtime imports, dependency or deployment changes. Native quality, actual model comparison and memory measurements remain outstanding. Do not repeat existing owner terminal tests.

## Xlit resource ownership (ADR-0047)
PR #47 merged 036c75da6523df3ac668ed1746b7adf790bd8b24; CI 46851246702 candidate 143356225702 passed 158/158, exact base 143356225022 passed. Candidate centralizes async cleanup in research decoders and session wrapper, attempts every distinct owned disposal/release even on error, preserves primary error and cleanup failures with AggregateError, and excludes borrowed encoder tensors from decoder-step cleanup. No claim of native allocation release or memory improvement; synthetic fault injection only. Preserve actual model/runtime gates, no new owner terminal tests, no public asset, production dependency, distribution or deployment change. Next independent work: bounded worker protocol/admission before real browser integration.
