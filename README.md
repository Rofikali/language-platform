# Language Platform | অসমীয়া লিখন

Assamese-first free browser productivity platform; English second. Prototype 0.0.1, not production approved. No backend, accounts, database, paid API, subscriptions or advertisements. The character palette is experimental, not a standardized keyboard. Speech is an experimental browser-local adapter; actual Assamese recognition is unverified. No model is bundled.

## Run
Node.js 22 and pnpm 10.32.0 (pinned). No application dependencies or build required. On Node 22 with Corepack available, run `corepack enable pnpm`, `pnpm install --frozen-lockfile --ignore-scripts`, `pnpm test`, then `pnpm dev` and open http://localhost:8080. Production requires HTTPS. Use pnpm exclusively; no npm/npx/yarn commands or foreign lockfiles.

WebAssembly is preferred for suitable measured compute workloads, not DOM or simple text edits. Existing local speech privacy remains unchanged. See [ADR-0009](docs/adr/0009-pnpm-wasm.md) and [WASM evaluation plan](docs/architecture/wasm.md).

## Governance
Read [AGENTS.md](AGENTS.md), [skills.md](skills.md), [next.md](next.md), [architecture](docs/architecture/system.md), [ADR index](docs/adr/README.md), [Assamese requirements](docs/language/assamese.md), [security](docs/security/threat-model.md), [business](docs/business/strategy.md), [quality](docs/quality/acceptance.md), [rights](docs/licensing/register.md), [release](docs/operations/release.md). No production deployment until release gates are met. Public source visibility is not a grant of third-party rights or deployment approval.

## Expanded workspace prototype
Grouped Assamese/English palette, IME composition guard, explicit limited Roman-word suggestions, bounded local UTF-8 TXT import, text counts and browser Print/Save PDF. No dedicated PDF engine, DOCX/OCR or independent ASR model. `pnpm bench:wasm` benchmarks the shared scalar PCM RMS kernel in Node; runtime WAV WASM is implemented, no general speed claim. See [ADR-0010](docs/adr/0010-workspace.md) and [speech evaluation](docs/language/speech-evaluation.md).

## Review-only static candidate
`pnpm test:http` exercises the local server's actual HTTP responses and denied nonpublic paths (not a browser test). After clean checkout and passing tests, `pnpm release:prepare` stages allowlisted committed public blobs in a fresh temporary directory and records SHA-256 per asset and manifest tree hash. The result is explicitly review-only; it is not a deployment or authorization. See release runbook and ADR-0011.

## Optional offline shell
Explicit opt-in service worker caches allowlisted application assets only; remove with the UI or browser settings. No document/audio cache or autosave. Manifest included; offline behavior verified in Chromium with synthetic data; physical-device installability still requires validation. CSP permits same-origin connections for static caching only; no application upload path. See ADR-0012 and model candidate register.

## Browser verification and model intake
`pnpm test:browser` requires installed Chromium-compatible Google Chrome (override CHROME_BIN); uses isolated temporary profile and synthetic text, verifies online typing and offline cache behavior. Not a physical device/microphone test. `pnpm model:verify <candidate-id> <local-model-path>` checks a manually supplied model against advertised upstream hash, without downloading. Research only; no inference or distribution.

## Language inference research
Original IndicXlit greedy decoder adapter for documented encoder/decoder contracts, bounded CTC collapse and 16 kHz PCM16 WAV parsing are in research/ with synthetic contract tests. The adapter accepts injected local runtime sessions; no real ONNX weights or runtime dependency, and no production inference/accuracy claim. See [ADR-0014](docs/adr/0014-inference-contracts.md) and [integration protocol](docs/language/inference-integration.md).

## Local WAV audio check
Choose a supported-rate PCM16 WAV (mono/stereo, maximum 30 s/2 MiB) and explicitly analyze in a disposable module worker. Actual scalar WASM RMS with equivalent JS fallback; peak and duration, not transcription or audio-quality certification. No upload or autosave. Offline shell includes code only. ADR-0015 documents scoped wasm-unsafe-eval permission; browser test exercises real WASM offline.

## Engineering constitution (IMGENGINE Free adaptation)
[KISS, DRY, YAGNI, SOLID, patterns and review](docs/engineering/principles.md) · [HLD/LLD](docs/engineering/hld-lld.md) · [DSA and mathematics](docs/engineering/algorithms.md) · [CI-first](docs/engineering/verification.md) · [Free release gates](docs/releases/free/evidence-matrix.md). Static registry is one explicit source for HTTP/cache/candidate contracts; no backend, paid scope or unrelated native CI. ADR-0016 records adoption boundaries.

## Resource lifecycle
The audio controller admits one local read or worker at a time; a cancelled noninterruptible read drains before another can start. Worker termination, timer cleanup and validated result publication are explicit. Text imports have their own single-read admission. See ADR-0017 and HLD/LLD; no whole-browser memory or speech-accuracy claim.

## Numerical and recovery verification
`pnpm test` includes deterministic independent PCM RMS and edit-distance oracles, boundary and malformed-container checks, and exhaustive small CTC fixtures. Chromium smoke includes a deliberately deferred synthetic file read, UI cancellation, real offline WASM retry and invalid WAV recovery. No physical memory, model accuracy or native-language validation implied.

## Verified local IndicXlit intake (research)
The local-only harness checks the five-file bundle, hashes exact model buffers, validates codec and session names, then uses an operator-reviewed external pinned ONNX Runtime Web to run fixed words. See [research handoff](docs/language/xlit-local-research.md). Actual upstream weights/runtime executed in owner-controlled private research (ADR-0043); CI still uses synthetic injected sessions only. No public asset or dependency change.

## Maximum-progress manual workflow
One `go ahead` means complete as much useful, serially verified engineering work as possible during that session, including synchronized docs. Continue to independent unblocked tasks after verified milestones; stop at real evidence, permission, resource or session limits. No automatic recurring schedule or release authorization.

## Audio sample-rate conversion
Local WAV check accepts PCM16 mono/stereo at 8/16/22.05/24/32/44.1/48 kHz within 30 s and 2 MiB. Bounded polyphase windowed-sinc JS conversion to 16 kHz mono precedes RMS (WASM or JS). Signal levels are post-conversion, not ASR. ADR-0020; physical-device and speech quality evaluation remain pending.

## Text and print fidelity
Custom keyboard edits use validated UTF-16 ranges; collapsed carets inside a surrogate pair snap after it, selected split pairs expand to whole pairs. Backspace uses grapheme segmentation where available, code-point fallback otherwise. Strict UTF-8 import removes a leading BOM and converts CRLF/CR to LF (not byte-identical import/export); no Unicode normalization or script substitution. Browser native beforeprint and explicit print button snapshot displayed text as textContent, with afterprint/pagehide cleanup. Actual physical printing, OS IME and native linguistic review remain separate. ADR-0021.

## Local microphone signal experiment
Explicit opt-in microphone capture uses AudioWorklet with a five-second bounded mono PCM16 buffer; supported context rates only. Captured bytes feed the existing local WAV analysis worker, not ASR. No audio export, upload or persistence; stop tracks, disconnect nodes and close context on completion/cancel/hidden/pagehide. Shared per-page microphone lease with browser speech; permission requests cannot be interrupted, so admission remains held until settlement. CI uses Chromium fake device only. ADR-0022.

## CI revision integrity
`static-checks` tests and asserts the event checkout; `verify-merged-source` tests the immutable base revision of each substantive PR, and is skipped on push. Both PR jobs run the full static suite. This supersedes temporary verification PRs (ADR-0023). Original main push-run visibility may be limited; exact-source execution and observed push status are distinct.

## Local find and replace
Offline exact case-sensitive literal search, wrap-around selection and confirmed nonoverlapping replacement. KMP prefix table, no regex or replacement interpolation; preserves distinct Assamese characters. Bounds: 1,048,576 UTF-16 units input/output, 256 units per term, 10,000 replacements. Refuse ill-formed UTF-16 and IME composition; no automatic normalization, spelling judgment, network or persistence. ADR-0024.

## Roman phrase preview
The existing 16-entry experimental word list now supports explicitly previewing a bounded phrase before insertion. Whole ASCII-letter tokens match case-insensitively; unknown, mixed-script, marked or identifier tokens are preserved, as are punctuation and whitespace. This is literal dictionary substitution, not AI, translation, spelling correction or full phonetic transliteration. Input <=4096 UTF-16 units, output <=8192. Preview invalidation and IME guards; offline, no new dependency. ADR-0025.

## Session custom Roman dictionary
Users may enter up to 128 `roman=word` mappings (16,384 source units, 1–32 ASCII-letter key, 1–64 Bengali-Assamese-block letter/mark units with internal joiners). Explicit apply atomically replaces the custom list; duplicates and invalid entries are rejected without modifying the active snapshot. Custom keys override built-ins and the count is shown. Both word and phrase tools share the active snapshot, with stale previews invalidated; clear and pagehide reset the custom draft/list. No storage, download, network, linguistic validation or new corpus. ADR-0026.

## Ranked Roman dictionary candidates
Exact lookup remains unchanged. For two or more ASCII letters show up to five alternative dictionary keys: prefix completions first (fewest additional characters), then ordinary Levenshtein distance at most two for queries of three or more letters, then ASCII key order. Explicit insertion only; no phrase auto-correction, Assamese spelling judgment, probability or neural inference. Custom mapping precedence and stale source/snapshot guards remain. ADR-0027.

## Unicode text inspection
Select up to 128 UTF-16 units for a read-only snapshot of absolute UTF-16 offsets, code-point numbers, UTF-16 widths, UTF-8 byte counts and simple categories (including distinct ৰ/ৱ/র). No raw control glyphs or normalization. Split pairs/malformed selected text refused; snapshots clear on document edits, composition, clear and pagehide. Live metrics preserve code-point/whitespace-word/CR-LF line semantics using a single scan, and pause above 1,048,576 UTF-16 units (editing is not blocked). ADR-0028.

## Writing templates
Six original generic Assamese/English letter, notice and meeting-note scaffolds. Select and preview, then explicitly insert at the current caret or confirm replacing selected text. Edit bracketed placeholders. No official form, legal or linguistic approval; no automatic storage or external corpus. Stale template/revision and IME guards; offline shell v14. ADR-0029.

## Local DOCX export
Plain-text A4 WordprocessingML export with three fixed ZIP parts, store-only deterministic archive, CRC-32, XML escaping, preserved tabs/paragraphs/whitespace, no macros or external relationships. Up to 65,536 UTF-16 units, 4,096 paragraphs and 2 MiB output. Reject malformed XML text without modifying document. Explicit local download; no import/rich styling/embedded fonts. Automated package/CRC and Chromium XML roundtrip are not actual Word/LibreOffice compatibility evidence. ADR-0030.

## Optional office compatibility verification
`pnpm test:docx:office` runs an isolated synthetic DOCX check using existing local LibreOffice and unzip, then deletes its temporary files. No install, network, CI requirement or runtime dependency. Verified exact exporter blob 8f6ab7185134e0d93e97b41d4e1657b6c999a05a in LibreOffice 25.2.3.2 with UTF-8 recovery and one-page visual review; one terminal LF added by Writer. Microsoft Word, physical devices and broader font/format coverage remain unverified. ADR-0031.

## Browser PDF verification (ADR-0032)
The existing Print / Save PDF feature uses browser print rendering, not a custom PDF engine. CI now requests a real synthetic PDF through Chromium DevTools while offline, verifies PDF signature/end marker, actual print events, document preservation and cleanup, and checks shell cache exclusion. If already available, pdftotext independently verifies literal text and absence of selected UI labels. Extractor absence is explicitly NOT RUN. Physical printing, visual/font review and mobile export remain separate.

## Offline cache transition guard (ADR-0033)
PR CI compares exact immutable base and event source public trees. Any committed public/ change requires a strictly increasing canonical shell cache version; rollback also uses a new version. Docs/test-only changes need no bump. No cache version or public asset change in this guard itself. Runtime update/multiple-tab and physical device behavior still require separate testing.

## Offline update lifecycle (ADR-0034)
`pnpm test:offline:update` uses real Chromium, two simultaneous tabs and isolated loopback synthetic generations of the current public assets. Verify failed installation cleanup, waiting update without forced activation, removal refusal while waiting, activation after old clients close, owned cache cleanup, unrelated-cache preservation and offline reload. No shipped assets changed; real hosting rollout, rollback, cache eviction and physical device tests remain separate.

Bootstrap evidence rule: the candidate static-checks always executes the new offline update command. The immutable historical baseline may predate the test file; explicitly report NOT PRESENT in that case, not PASS for the new test. Once present, the baseline must run it and fail on errors; all preceding baseline checks stay mandatory. Initial PR #34 run 46800735852 candidate passed 115 tests and both failed-install/multi-tab browser assertions; baseline failed solely because the newly introduced command did not exist in its checked-out revision. Same-PR correction, rerun both jobs before merge.

## Offline cache eviction safety (ADR-0035)
An active service worker serves only its own cached shell bytes for admitted shell requests. A missing entry, missing namespace or cache read error returns inert HTTP 503 with recovery instructions; never fill a hole from a newer network deployment or recreate a missing cache. Save/export open text, remove offline cache, close tabs and reopen online; if UI cannot load, use browser site settings to clear this site's data. Uncached/nonallowlisted requests remain outside this policy. Cache v16. This reduces eviction-induced version mixing, not proof of atomic hosting deployment, mixed installation, origin contention or real rollback.

## Integrity-checked offline install
Cache v17 uses a version-bound SHA-256 manifest for every shell path, native browser Request integrity and no redirects. Run `pnpm shell:integrity` after changing public assets and increasing cache version; CI checks committed hashes. Wrong bytes must fail installation and preserve the old shell. This is consistency evidence, not a signed release or defense against a compromised origin. ADR-0036.

Manual `go ahead` remains maximum useful verified progress per invocation, not a one-PR limit; document each milestone and continue until a genuine blocker or session boundary.

## Narrow-screen and keyboard navigation
Workspace shortcuts jump to editor, palette, Roman tools and offline settings. Native palette and editing buttons preserve focus after keyboard Enter/Space activation, allowing repeated insertion and Tab traversal without returning to the editor each time. Pointer behavior and IME guards retained. Chromium tests check 320/390 CSS-pixel layouts and palette target sizes plus actual key events. Not a physical Android, screen-reader or WCAG conformance claim. Cache v18, ADR-0037.

## Representative contrast verification (ADR-0038)
Explicit light/dark control borders, input and placeholder colors, visible focus and forced-colors support. Chromium samples representative computed text, placeholder, border and keyboard focus contrast against actual background; target 4.5:1 text and 3:1 control/focus. English control language annotations improved. Not full WCAG conformance or assistive-technology evidence. Cache v19.

Research intake hardening (ADR-0039): bounded descriptor metadata reads, local runtime package/entry containment, reported lock SHA-256. Still research-only; actual model artifacts/runtime, dependency/rights review and inference unavailable. No public assets changed.

## Pinned Assamese model acquisition (ADR-0040)
The immutable upstream commit and both exact graph sizes/digests are confirmed. Config and source vocabulary reconstructed locally and matched upstream Git blob IDs; local SHA256 pinned. Target vocabulary upstream Git blob ID pinned, exact local SHA256 not yet observed. Manual non-CI `pnpm model:acquire:xlit <existing-external-directory>` stages exact-revision bytes, checks bounds, digests, metadata and codec, then writes an observed (not approved) manifest only after complete success. No weights/runtime stored in repository. Actual binary acquisition blocked by current DNS/CDN access. No inference claim.

## Offline inspection of manually downloaded models (ADR-0041)
If the explicit pinned downloader cannot reach Hugging Face, obtain the same five files through the immutable upstream file tree into a private external directory and run `pnpm model:inspect:xlit <external-directory>`. Read-only verification reports each metadata result, validates the codec before graph reads, and outputs an observed manifest only for a complete verified bundle. No files written, no network/runtime/import, no automatic approval. A partial result exits nonzero. Job 1 remains active; local DNS failure and target reconstruction mismatch remain documented.

## Codespaces acquisition option
For Job 1, use the smallest personal Codespace within remaining free quota and the existing explicit external-directory downloader/inspector. See [Codespaces research runbook](docs/language/xlit-codespaces.md). Node >=22 can execute the existing script targets directly with no dependency install. No Codespace execution or complete bundle is yet evidenced; no production hosting or paid usage authorized.

## Historical verified Xlit acquisition checkpoint (ADR-0042; superseded by ADR-0043)
Owner-provided Codespaces acquisition and subsequent independent read-only inspection output, source 4ad7096a7e73ece346ca1976fba9c72425ebd30a, Node v24.22.2, reports all five VERIFIED, codecStatus VERIFIED, complete true; total 14,408,372 bytes. Target vocabulary 5,680 bytes, SHA256 8e966333b4891626f8f0d896fb4a2eca54a26d2c8db761add038c64b20efeae8, existing Git blob pin retained. Other four sizes/hashes match register. No agent-direct access to external directory, no approved manifest, no inference. Untracked package-lock.json reported; preserve, do not commit or delete automatically.
The byte acquisition gate is satisfied on owner evidence; independent rights review and actual runtime acceptance are separate. See [Codespaces runtime review](docs/language/xlit-runtime-review.md). No application dependency or model distribution authorized.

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

## Isolated Xlit worker boundary (ADR-0048)
PR #48 merged b452c9ff301c5a96d72dcd8e631362561eba8169; CI 46851539329 candidate 143357244530 passed 166/166, exact base 143357244898 passed. Candidate research-only worker protocol v1: one canonical 1–32 ASCII-letter request, positive safe integer ID, strict message shape, <=5 unique ordered script candidates, bounded output and finite nonpositive scores, generic failure only. Disposable worker predictor owns one active request, timeout 1–60000 ms (default 15000), stale callback suppression, abort and cleanup; no new admission until termination settles, disables predictor on termination failure. Tests include real Node worker_threads structured clone with synthetic predictor, not browser/ONNX inference. No public asset, model/runtime, dependency, download, storage, deployment or owner terminal changes. Browser worker integration, reviewed runtime/asset intake, actual quality and memory remain gated.

## Synthetic Chromium Xlit worker verification (ADR-0049)
PR #49 merged f4ba5a1d95cf3cbd2cbf067b1ac857daddf4617f; CI 46852609057 candidate 143360915742 passed 175/175 (including actual Node worker thread), exact base 143360915047 passed. Candidate adds separate test-only loopback origin with explicit fixture/module allowlist and restrictive CSP; real Chromium dedicated module worker exercises structured clone, generic failure, wrong request ID, active refusal, cancellation, timeout, retry and six termination requests. Existing pnpm test:browser includes the new smoke on candidate sources; older immutable baseline predates it and is not credited with the new test. No changes to public assets, production CSP/cache, model/runtime, dependency or deployment. No user terminal testing; no claim of real ONNX browser inference, physical memory release, full network audit or mobile performance. Review actual CI evidence before merge.

## Persistent Xlit worker session research (ADR-0050)
PR #50 merged 268bbfc184bbb2ffed74f1b6bd8a7f0960c21b9d; CI 46852913235 candidate 143361960977 passed 175/175 and actual synthetic Chromium module worker, exact base 143361961240 passed. Candidate adds explicit open/ready, sequential predict and close/closed session protocol alongside disposable baseline. One active operation, monotonic request IDs, no hidden reload or queue. Graceful close releases injected session before acknowledgement and termination; errors/abort/timeout retire entire worker, asynchronous termination retains admission, failed termination disables host. Real Node worker fixture proves state reuse, not actual model latency/initialization or memory release. No automatic retry, model/runtime/public asset changes, dependency, download, deployment or owner terminal work. Next: real Chromium persistent fixture then reviewed browser asset/runtime integration subject to rights and actual evidence.

## Persistent Chromium Xlit session verification (ADR-0051)
PR #51 merged cbd99e8222d5f4090c2995a87703ed77ab27e0d0; CI 46853336416 candidate 143363417255 passed 181/181 and synthetic Chromium worker baseline, exact base 143363417884 passed. Candidate extends separate loopback Chromium fixture to exercise actual persistent dedicated worker: one open for two stateful predictions, graceful close, active-operation refusal, cancellation retirement, fresh state after reopen, prediction-failure retirement, retry and final close. Four worker creations/termination requests, synthetic state only. Preserve disposable baseline and strict test-only route allowlist/CSP. No actual ONNX browser inference or performance claim, no public asset, model/runtime, dependency, distribution, deployment or owner terminal changes. Next gate: reviewed browser bundle/runtime intake and actual model evaluation; do not turn synthetic worker results into real accuracy evidence.

## Browser model-file integrity research (ADR-0052)
PR #52 merged cb875a2847481a6eead6d88618398ea504139a7a; CI 46853632230 candidate 143364426606 passed 181/181 plus disposable and persistent Chromium synthetic worker smoke, exact base 143364426031 passed. Candidate adds browser-compatible in-memory File verification, exact five-name/size admission and SHA-256 using Web Crypto; pinned plan mirrors reviewed candidates register with test-enforced parity, total 14,408,372 bytes; validate all sizes before reads and metadata/codec before graph allocation. No fetch, runtime import, storage, public asset, model distribution, deployment or manual owner terminal action. Generic synthetic verification is not actual model execution or rights approval. Actual browser runtime artifact identity (including executable JavaScript and WASM), approved private environment, browser/device and native linguistic evidence remain separate gates.

## Browser-compatible ranked session adapter (ADR-0053)
PR #53 merged bb61add32bb17807850bfe080c59bbd66dc81f1e; CI 46854080702 candidate 143365976050 passed 187/187, exact base 143365976405 passed. Candidate shares runtime-neutral session pair initialization/signature/cleanup with Node runner; explicit one-shot browser factory validates fixed pinned model files before invoking caller-supplied reviewed runtime loader; ranked persistent session handles sequential requests, failure refusal and idempotent close. Chromium fixture combines actual Web Crypto File hashing, corruption refusal, synthetic runtime and ranked session endpoint inside dedicated module worker; no actual ONNX execution. Real executable JS/MJS and WASM provenance, exact compatible package build, import confinement, private runtime approval, actual model comparison and device/memory evidence remain blocked. Official ONNX Runtime browser deployment guidance requires matching runtime JS and WASM (https://onnxruntime.ai/docs/tutorials/web/deploy.html); exact pinned tagged runtime source was not accessible during this review. Do not infer authorization from a supplied runtime object. No production assets, new dependencies, downloads, distribution, deployment or owner terminal testing.
