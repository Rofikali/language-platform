# Free static editor — acceptance handoff

> **Current release review (v25):** use [the current acceptance packet](current-acceptance-v25.md) for the latest exact observed asset inventory, actual local Cloudflare verification, native review and owner evidence intake. Older v23/v24 candidate counts and statuses below are historical. Review-only, not deployment authorization.

## Current owner-approved writing-only scope (ADR-0068; 2026-12-03)
Owner explicitly approved retaining writing, dictionaries, document exports and offline tools, excluding experimental speech recognition, microphone capture and WAV analysis while preserving research. This is scope approval only; deployment, tag, paid spend and final release authorization remain prohibited until independently accepted. The twelve audio/speech modules move byte-for-byte to research/audio-speech/; the full previous UI, integration tests and cache v23 remain preserved at cfc1124b837c59bc380c0eefc9e4cae07fbc8629 on research/audio-speech-prototype-v23. The writing-only public inventory is 18 assets (candidate), cache v24, microphone=(), no wasm-unsafe-eval. Historical audio/ASR milestones below describe the former prototype, not shipped capabilities. Research unit tests remain in CI; previous audio browser integration is preserved in the research branch, not a current product gate. Verify actual CI, new manifest, native/physical accessibility, rights, privacy/legal, hosting and final exact owner approval independently. Do not deploy or restore the old speech-enabled public scope by rollback; a future audio release needs separate review and authorization.

Status: NOT_AUTHORIZED. Proposed critical path, not evidence of release acceptance. Model/runtime artifacts remain excluded. Owner approved excluding WAV, microphone and speech experiments on 2026-12-03; implementation and exact source evidence still require verification.

## Historical GitHub baseline (2026-12-03)
Main: `30b5064b3e9e4028653cd2204f66d3f13b9f4f83`. [Main push CI](https://github.com/Rofikali/language-platform/actions/runs/46863115237) passed. PR-base job intentionally skipped on push. Recent evidence reconciled directly from PR metadata, job conclusions and candidate logs:

| ADR | PR | Merge SHA | PR run | Candidate / baseline jobs (success) | Tests | Cache |
|---|---|---|---|---|---|---|
| 58 | [#59](https://github.com/Rofikali/language-platform/pull/59) | `b5eb7ff5086287b4088d33f542d38f8451df4a37` | [46857116238](https://github.com/Rofikali/language-platform/actions/runs/46857116238) | 143376431207 / 143376431747 | 218/218 | v19 unchanged |
| 59 | [#60](https://github.com/Rofikali/language-platform/pull/60) | `d667947d7073d62b799723a7a9129f17107c466b` | [46857557697](https://github.com/Rofikali/language-platform/actions/runs/46857557697) | 143377944545 / 143377945162 | 220/220 | v19 unchanged |
| 60 | [#61](https://github.com/Rofikali/language-platform/pull/61) | `6baf39fe7b45f6ffcd728f05e78b7665e41a2ea5` | [46858519896](https://github.com/Rofikali/language-platform/actions/runs/46858519896) | 143381288886 / 143381288427 | 223/223 | v19->v20 |
| 61 | [#62](https://github.com/Rofikali/language-platform/pull/62) | `3e699e654c4f0819f101f5683d5c05a65cb7a3dd` | [46859087219](https://github.com/Rofikali/language-platform/actions/runs/46859087219) | 143383275246 / 143383277180 | 227/227 | v20 unchanged |
| 62 | [#63](https://github.com/Rofikali/language-platform/pull/63) | `b354b60fa46289698dccfc5a5ab3cb3399b869a1` | [46860447277](https://github.com/Rofikali/language-platform/actions/runs/46860447277) | 143388015175 / 143388015830 | 229/229 | v20 unchanged |
| 63 | [#64](https://github.com/Rofikali/language-platform/pull/64) | `8b9b96a6d1f8451aa01a93e123d60403e1220317` | [46860926461](https://github.com/Rofikali/language-platform/actions/runs/46860926461) | 143389702394 / 143389701790 | 232/232 | v20->v21 |
| 64 | [#65](https://github.com/Rofikali/language-platform/pull/65) | `c2843c313cd21d64ec2ad5582c14054016239ffe` | [46862367053](https://github.com/Rofikali/language-platform/actions/runs/46862367053) | 143394703471 / 143394702868 | 237/237 | v21->v22 |
| 65 | [#66](https://github.com/Rofikali/language-platform/pull/66) | `30b5064b3e9e4028653cd2204f66d3f13b9f4f83` | [46862915779](https://github.com/Rofikali/language-platform/actions/runs/46862915779) | 143396617338 / 143396617945 | 239/239 | v22->v23 |

## Critical path — all independent acceptance decisions pending

| Gate | Evidence required | Responsible |
|---|---|---|
| Scope | Owner approved writing-only scope; verify public exclusion and cache migration | Engineering |
| Native language | Review distinct ৰ/ৱ/র, vowel marks, conjuncts, mixed scripts, keyboard, unknown Roman words and six templates; independent expected/actual fixtures | Assamese reviewer |
| Physical device | Actual Android and desktop OS/browser/version; IME, caret, undo, TXT/DOCX open, PDF print, offline airplane mode and cache removal | Tester |
| Accessibility | Keyboard, zoom, focus, contrast, screen reader; Firefox/WebKit where supported | Tester |
| Security/privacy | Synthetic network capture, no uploads, CSP/headers, cache exclusion, microphone denied, excluded audio paths unreachable | Security reviewer |
| Rights | Verify shipped assets/templates notices; model/runtime redistribution separate | Owner/reviewer |
| Public trust | Confirm operator/contact, effective date, hosting logs/retention, applicable law and approved notices | Owner |
| Hosting/finance | Approve asset-only free provider; account/billing/quota and HTTPS/headers; no executable Worker/Functions or paid resources | Owner/SRE |
| Freeze | Clean exact main, frozen pnpm install, tests, HTTP/browser/offline, prepare and independently verify staged tree and manifest | Engineering |
| Authorization | Explicit owner go/no-go for exact candidate and provider; noindex until public launch approval, smoke and rollback evidence | Owner |

For each observation record gate, source SHA, date, reviewer/device/browser, synthetic fixture, expected/actual result (PASS/FAIL/NOT RUN), evidence reference, limitations and remediation. No private text/audio in public logs or issues. Do not use evaluation labels to train and test the same dictionary. Automated tests are not physical-device, linguistic, legal or hosting signoff. See [evidence matrix](evidence-matrix.md) and [release runbook](../../operations/release.md). No automatic upload.

## Subsequent verified integration
PR #68 merged 7dd6907e25b3943ace968a18afb02a7dd13e2927; final CI 47033692951 candidate 144004515083 passed 245/245, exact baseline 144004515534 passed. Chromium observed 50 canonical static GETs and one conventional favicon probe, no other classified HTTP violation. HTTP smoke confirmed the favicon is denied (404). Main push CI 47033806164 static-checks succeeded; baseline intentionally skipped on push. Cache v23 unchanged. No public assets or release authorization changed.


## Static acceptance packet
PR #69 merged 66158f11566e977abb5e047d40666d9477a30b7f; PR CI 47034759151 candidate job 144008057944 passed 249/249, exact base job 144008058444 passed; raw HTTP refusal/recovery and Chromium 50 static GETs plus one denied favicon probe passed; cache v23 unchanged. Main push CI 47034868726 static-checks job 144008423800 succeeded. No public assets or runtime hosting change.
See [static acceptance packet](static-acceptance-packet.md) for source-bound native-language, physical-device, rights and owner decision worksheets. Reviewer decisions remain pending; no deployment, spend or release authorization. Refresh affected evidence on asset or scope change.


## Exact historical scope migration (ADR-0069)
PR #71 merged 48150c803a738661bbf78b2d7c4d662a4d40f849; initial CI 47036192071 detected two indirect research imports; repaired without dropping tests. Final PR CI 47036294029 candidate job 144013217336 passed 252/252; exact base job 144013217779 passed. Main push CI 47036443226 job 144013709564 succeeded. Cache v23->v24; 18 public assets, 64,860 bytes; largest 19,689 bytes; exact observed tree SHA-256 4f4ef7979b68257fe6cbbd7380b1deddf0f4b07b82362dce62ca5bf11bb4a362. Chromium writing-only smoke observed 30 canonical static GETs plus one denied favicon probe. Owner scope approved; independent acceptance and publication remain pending.
Candidate adds an actual Chromium transition from exact committed v23 audio-enabled bytes to the current writing-only assets using an isolated loopback fixture, no deployment. Both old clients retain their current document and generation until explicit close; new generation waits and old audio cache is purged on activation, unrelated cache preserved. Verify absent audio controls and microphone denial, offline typing and denied former audio URLs after activation. CI checkout includes history to read the immutable prior source; no dependency or public asset changes. Existing synthetic update/failure/eviction tests are retained. Physical and hosted migration remain unverified; no deployment or tag authorization.


## Writing accessibility and local acceptance (ADR-0070)
PR #72 merged a556874905051b1f4bf951663dc4d92ef9fe46d7; final CI 47036776702 candidate job 144014846305 passed 252/252, exact base 144014845827 passed. Main push CI 47036895486 job 144015257238 passed. Exact historical v23->v24 loopback Chromium migration passed: two old clients, waiting activation, explicit synthetic discard, old cache purged, unrelated cache preserved, 12 former audio paths 404, writing-only offline reload. Public bytes unchanged: 18 files, 64,860 bytes, tree SHA-256 4f4ef7979b68257fe6cbbd7380b1deddf0f4b07b82362dce62ca5bf11bb4a362. No production or physical-device evidence.
Candidate extends existing Chromium evidence with actual browser accessibility-tree names/roles for editor, language selector, dictionary, templates, import/export, history, and offline controls; verifies status live semantics, visible palette names and English/Assamese editor language switching, and checks key controls after offline reload. The browser accessibility tree is not an actual screen-reader, native-language or physical-device signoff. Existing keyboard, reflow and computed contrast tests remain. Use the [local acceptance protocol](local-acceptance-protocol.md) for owner/reviewer execution without a public preview. No public bytes, dependencies or release authorization change.


## Cloudflare Git-connected static readiness (ADR-0071)
Owner prefers direct GitHub integration, not manual upload. Recommend Workers Builds with static assets only on Free, no runtime Worker, no database, no paid services. See [Git-connected hosting runbook](../../operations/cloudflare-git.md). Do not connect or deploy before independent gates and explicit exact-source authorization. Root Wrangler review configuration is static-only with workers.dev and version URLs disabled; this is not a deployment command or authorization. A new guarded build preflight refuses unapproved release register, mismatched exact owner-approved source and tree digest, wrong branch, dirty checkout, unexpected configuration or asset bytes. Configure this guard in the provider's build command and keep preview builds disabled; it is not a provider-side access control and can be bypassed by external configuration. Future publication requires a reviewed endpoint configuration and independent final owner approval. No production branch or Cloudflare project created.

Cloudflare's default canonical HTML routing redirects index.html aliases to the directory URL; current v24 integrity precache includes both / and /index.html with redirect:error. Candidate v25 caches only canonical /, keeps index.html in staged files, models the 307 alias in loopback HTTP and browser/migration smoke; no weakening of redirect or SHA-256 policy. Hosted routing, permissions, MIME, integrity and actual account/billing still require independent evidence. Prior PR #73 merged 42b31684d512a3e54272dbc609eae0776577fb4c; PR run 47037417039 both jobs passed, main push 47037549485 static-checks job 144017439837 passed 252/252 and online/offline AX 23 controls, 6 live regions, 78 palette keys, 2 file inputs. No physical device or legal signoff.
