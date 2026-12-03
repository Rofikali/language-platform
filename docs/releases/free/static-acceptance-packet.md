# Free static editor — source-bound acceptance packet

## Current owner-led release governance (ADR-0087; 2026-12-03)
The owner explicitly approved a proportionate owner-led release assessment for Language Platform Free, retaining applicable legal, privacy, copyright and security obligations and maximum-progress preparation for Cloudflare Workers Free. [Current owner-led policy and evidence worksheet](owner-led-release-assessment.md) supersedes prior blanket independent-review requirements, not historical observations or mandatory obligations. Owner or a competent delegated reviewer may assess actual manual and automated evidence; targeted independent/qualified advice is required for material unresolved risks, lack of competence or where legally required. Do not convert a governance decision, CI success, AI inspection or missing observation into a gate PASS. All ten gates, exact-source/tree external approval, disabled endpoint, draft-notice refusal, zero-paid-service boundary and both CI checks remain. Complete real native/device checks and support/provider evidence; unresolved material risks block publication. PR #89 merged 38cafd882ee10be9f00124734f041685760b3d67; both PR jobs passed, main CI 47105309399 job 144249436150 passed 285/285. v26 observed tree dc94d904d4955eb69add653a6854a7cd5e5bd24df756dafb6f99ce9ccb08a497 (18 assets, 71512 bytes); notice content still draft; v25 inventory is historical. No deployment or release authorization. No routine documentation PRs for activity.

> **Current release review (v25):** use [the current acceptance packet](current-acceptance-v25.md) for the latest exact observed asset inventory, actual local Cloudflare verification, native review and owner evidence intake. Older v23/v24 candidate counts and statuses below are historical. Review-only, not deployment authorization.

## Current owner-approved writing-only scope (ADR-0068; 2026-12-03)
Owner explicitly approved retaining writing, dictionaries, document exports and offline tools, excluding experimental speech recognition, microphone capture and WAV analysis while preserving research. This is scope approval only; deployment, tag, paid spend and final release authorization remain prohibited until independently accepted. The twelve audio/speech modules move byte-for-byte to research/audio-speech/; the full previous UI, integration tests and cache v23 remain preserved at cfc1124b837c59bc380c0eefc9e4cae07fbc8629 on research/audio-speech-prototype-v23. The writing-only public inventory is 18 assets (candidate), cache v24, microphone=(), no wasm-unsafe-eval. Historical audio/ASR milestones below describe the former prototype, not shipped capabilities. Research unit tests remain in CI; previous audio browser integration is preserved in the research branch, not a current product gate. Verify actual CI, new manifest, native/physical accessibility, rights, privacy/legal, hosting and final exact owner approval independently. Do not deploy or restore the old speech-enabled public scope by rollback; a future audio release needs separate review and authorization.

Status: REVIEW_ONLY_NOT_DEPLOYABLE. Source/CI observations and blank acceptance worksheets only, not language, device, legal, privacy or release approval.

## Observed candidate
- Source: `66158f11566e977abb5e047d40666d9477a30b7f` (PR #69).
- [Main push CI 47034868726](https://github.com/Rofikali/language-platform/actions/runs/47034868726), job 144008423800, generated and re-read verified review-only manifest.
- Asset tree SHA-256: `e5387fb59dadffa22c795b799f5440590b27ddab4763e027adaeb4fbf2567347`.
- 30 assets, 90760 bytes total, largest 22158 bytes. Size is not account/billing verification.
- CI tests 249/249. Independent language, physical-device, hosted and rights review not run.
- [Observed manifest](observed-candidate-0067.json) is historical CI log metadata, not a frozen release archive. Prepare and independently verify a fresh candidate on the final exact main commit; compare asset hashes and repeat affected reviews when bytes or scope change.

## Native-language acceptance — not run
Record reviewer role, date, tested source, browser/OS, limitations. Assess Assamese materials independently; source outputs below are observations, not certified references or held-out model evaluation. Never import evaluation labels into the product dictionary.

| Group | Source repertoire | Review focus | Result |
|---|---|---|---|
| স্বৰবৰ্ণ | অ আই ঈ উ ঊ ঋ এ ঐ ও ঔ | Completeness/order/labels | NOT RUN |
| ব্যঞ্জনবৰ্ণ | ক খ গ ঘ ঙ চ ছ জ ঝ ঞ ট ঠ ড ঢ ণ ত থ দ ধ ন প ফ ব ভ ম য ৰ ল ৱ শ ষ স হ ৎ য় ক্ষ জ্ঞ | Distinct characters/conjuncts/grouping | NOT RUN |
| চিহ্ন | ং ঃ ঁ া ি ী ু ূ ৃ ে ৈ ো ৌ ্ ় | Marks, composition/rendering | NOT RUN |
| সংখ্যা আৰু যতি চিহ্ন | ০ ১ ২ ৩ ৪ ৫ ৬ ৭ ৮ ৯ । , ? ! - | Digits/punctuation/labels | NOT RUN |

Read [keyboard](https://github.com/Rofikali/language-platform/blob/66158f11566e977abb5e047d40666d9477a30b7f/public/keyboard.js) and [text](https://github.com/Rofikali/language-platform/blob/66158f11566e977abb5e047d40666d9477a30b7f/public/text.js). Distinguish ৰ U+09F0, ৱ U+09F1 and র U+09B0; no automatic substitution. Review missing characters and orthography; palette is not a standardized InScript layout.

### Current built-in Roman mappings
| Roman | Source output | Reviewer correction/variants | Result |
|---|---|---|---|
| moi | মই | — | NOT RUN |
| ami | আমি | — | NOT RUN |
| tumi | তুমি | — | NOT RUN |
| apuni | আপুনি | — | NOT RUN |
| axomiya | অসমীয়া | — | NOT RUN |
| asomiya | অসমীয়া | — | NOT RUN |
| axom | অসম | — | NOT RUN |
| asom | অসম | — | NOT RUN |
| namaskar | নমস্কাৰ | — | NOT RUN |
| aji | আজি | — | NOT RUN |
| bhal | ভাল | — | NOT RUN |
| dhanyabad | ধন্যবাদ | — | NOT RUN |
| pani | পানী | — | NOT RUN |
| ghar | ঘৰ | — | NOT RUN |
| bhasha | ভাষা | — | NOT RUN |
| kotha | কথা | — | NOT RUN |

Review [dictionary](https://github.com/Rofikali/language-platform/blob/66158f11566e977abb5e047d40666d9477a30b7f/public/transliteration.js) for unknown/mixed word preservation, dialect variants, custom overrides, ranked suggestions and absence of silent autocorrection. Limited dictionary coverage is not general transliteration accuracy.

| Template ID | Label | Review focus | Result |
|---|---|---|---|
| as-letter | সাধাৰণ চিঠি | Salutation and formal wording | NOT RUN |
| as-notice | জাননী | Headings and placeholders | NOT RUN |
| as-meeting | সভাৰ টোকা | Agenda and decision terminology | NOT RUN |
| en-letter | General letter | Generic wording | NOT RUN |
| en-notice | Notice | Generic wording | NOT RUN |
| en-meeting | Meeting notes | Generic wording | NOT RUN |

Inspect [templates](https://github.com/Rofikali/language-platform/blob/66158f11566e977abb5e047d40666d9477a30b7f/public/document-templates.js) and [UI](https://github.com/Rofikali/language-platform/blob/66158f11566e977abb5e047d40666d9477a30b7f/public/index.html) for language labels, placeholders and clarity. Templates are not official/legal forms. Record reviewer corrections and retest; ASR/neural evaluation separate.

## Physical device/accessibility — not run
Use approved local or access-controlled HTTPS review environment; loopback-only development server must not be exposed on a network or public preview to bypass owner gate. If no physical Android environment is available record NOT RUN, not emulation PASS. Use synthetic text/files only. Record browser/OS/version, IME/font, device class, exact commit, expected/actual and limitations.

| ID | Task | Expected behaviour | Result |
|---|---|---|---|
| D01 | Android orientation and desktop zoom | Accessible controls, no horizontal page overflow | NOT RUN |
| D02 | Native Assamese IME and Latin typing | Composition/caret/selection preserved | NOT RUN |
| D03 | Palette, marks, conjuncts, emoji | Code points preserved, no split surrogate pairs | NOT RUN |
| D04 | Undo/redo, clear, unsaved warning | Explicit save/discard, no autosave promise | NOT RUN |
| D05 | Roman exact/ranked/phrase, custom dictionary | Explicit insertion, unknown/mixed text preserved | NOT RUN |
| D06 | TXT export/import | Documented BOM/newline handling, no script normalization | NOT RUN |
| D07 | DOCX in actual office app | Text/paragraph fidelity, font/app version recorded | NOT RUN |
| D08 | Print/Save PDF | Readable shaping, editor unchanged, UI excluded | NOT RUN |
| D09 | Offline opt-in, airplane mode, removal | Shell only; export before closing; recovery works | NOT RUN |
| D10 | Keyboard and screen reader | Focus order, names, status announcements | NOT RUN |
| D11 | Firefox/WebKit when available | Core editing/export/offline and feature refusal | NOT RUN |
| D12 | Excluded audio/mic/speech | Controls absent; microphone denied; excluded paths not served/cached | NOT RUN |

Synthetic fixture proposal: `মই অসমীয়া ভাষাত কথা কওঁ। ০১২৩৪৫৬৭৮৯ / ৰ ৱ র / শিক্ষা / English 😀`. Native reviewer may correct wording separately from technical preservation tests.

## Rights/provenance — not run
Inventory from observed candidate. For each asset verify origin, ownership or redistribution license, third-party content and notices. Public visibility/AI assistance is not proof of rights. This table is the historical v23 inventory. Audio assets were approved for exclusion; regenerate current 18-asset review inventory after CI.

| Asset | Bytes | Review category | Rights result |
|---|---:|---|---|
| `_headers` | 468 | Static security configuration | PENDING |
| `app.js` | 22158 | Application/support implementation | PENDING |
| `audio-analysis.js` | 976 | Conditional audio/speech | PENDING |
| `audio-controller.js` | 3110 | Conditional audio/speech | PENDING |
| `audio-energy.js` | 1710 | Conditional audio/speech | PENDING |
| `audio-resample.js` | 1873 | Conditional audio/speech | PENDING |
| `audio-ui.js` | 2656 | Conditional audio/speech | PENDING |
| `audio-wav.js` | 1966 | Conditional audio/speech | PENDING |
| `audio-worker.js` | 321 | Conditional audio/speech | PENDING |
| `document-search.js` | 2066 | Application/support implementation | PENDING |
| `document-templates.js` | 2043 | Generic template rights | PENDING |
| `documents.js` | 4621 | Application/support implementation | PENDING |
| `docx-export.js` | 3548 | Application/support implementation | PENDING |
| `icon.svg` | 335 | Icon provenance | PENDING |
| `index.html` | 12335 | UI/text/style | PENDING |
| `keyboard.js` | 1025 | Repertoire/editing | PENDING |
| `manifest.webmanifest` | 412 | Application/support implementation | PENDING |
| `microphone-controller.js` | 3836 | Conditional audio/speech | PENDING |
| `microphone-lock.js` | 422 | Conditional audio/speech | PENDING |
| `microphone-pcm.js` | 1029 | Conditional audio/speech | PENDING |
| `microphone-worklet.js` | 1102 | Conditional audio/speech | PENDING |
| `offline-policy.js` | 1352 | Application/support implementation | PENDING |
| `offline.js` | 2197 | Application/support implementation | PENDING |
| `shell-integrity.js` | 2666 | Application/support implementation | PENDING |
| `speech.js` | 1063 | Conditional audio/speech | PENDING |
| `static-assets.js` | 1503 | Application/support implementation | PENDING |
| `style.css` | 4897 | UI/text/style | PENDING |
| `sw.js` | 1328 | Application/support implementation | PENDING |
| `text.js` | 1955 | Repertoire/editing | PENDING |
| `transliteration.js` | 5787 | Experimental dictionary provenance | PENDING |

Full per-file SHA-256 in observed manifest. Review development tool and GitHub Action terms separately. No model/runtime/fonts/corpus added; independent rights review and owner authorization remain necessary.

## Owner decisions — unresolved
- Scope: owner approved excluding WAV analysis, microphone signal check and browser-local speech; verify implementation and exact manifest before release.
- Hosting: approve asset-only Free provider, verify account/quota/billing, actual metadata/log retention, HTTPS and rollback. No upload inferred.
- Rights and trust: confirm operator, controlled support/privacy contact, ownership, notices, applicable legal review, approved privacy/terms; no private identifiers in public worksheet.
- Final go/no-go: exact source, manifest hash, approved scope and provider after gates pass. General go ahead is not publication authorization.

See [evidence matrix](evidence-matrix.md), [acceptance handoff](acceptance-handoff.md), [rights register](../../licensing/register.md) and [release runbook](../../operations/release.md). All independent acceptance pending.

## Current writing-only candidate — supersedes v23 inventory for release review
PR #71 merged 48150c803a738661bbf78b2d7c4d662a4d40f849; initial CI 47036192071 detected two indirect research imports; repaired without dropping tests. Final PR CI 47036294029 candidate job 144013217336 passed 252/252; exact base job 144013217779 passed. Main push CI 47036443226 job 144013709564 succeeded. Cache v23->v24; 18 public assets, 64,860 bytes; largest 19,689 bytes; exact observed tree SHA-256 4f4ef7979b68257fe6cbbd7380b1deddf0f4b07b82362dce62ca5bf11bb4a362. Chromium writing-only smoke observed 30 canonical static GETs plus one denied favicon probe. Owner scope approved; independent acceptance and publication remain pending.
[Observed v24 candidate manifest](observed-candidate-0068.json) records the exact merged CI log metadata, not a deployable archive. Review the following 18 assets (not the archived audio modules) for actual origin, authority, third-party notices and rights. All independent decisions pending.

| Asset | Bytes | Rights decision |
|---|---:|---|
| `_headers` | 445 | PENDING |
| `app.js` | 19689 | PENDING |
| `document-search.js` | 2066 | PENDING |
| `document-templates.js` | 2043 | PENDING |
| `documents.js` | 4621 | PENDING |
| `docx-export.js` | 3548 | PENDING |
| `icon.svg` | 335 | PENDING |
| `index.html` | 10461 | PENDING |
| `keyboard.js` | 1025 | PENDING |
| `manifest.webmanifest` | 412 | PENDING |
| `offline-policy.js` | 1352 | PENDING |
| `offline.js` | 2197 | PENDING |
| `shell-integrity.js` | 1571 | PENDING |
| `static-assets.js` | 1128 | PENDING |
| `style.css` | 4897 | PENDING |
| `sw.js` | 1328 | PENDING |
| `text.js` | 1955 | PENDING |
| `transliteration.js` | 5787 | PENDING |


## Exact historical scope migration (ADR-0069)
PR #71 merged 48150c803a738661bbf78b2d7c4d662a4d40f849; initial CI 47036192071 detected two indirect research imports; repaired without dropping tests. Final PR CI 47036294029 candidate job 144013217336 passed 252/252; exact base job 144013217779 passed. Main push CI 47036443226 job 144013709564 succeeded. Cache v23->v24; 18 public assets, 64,860 bytes; largest 19,689 bytes; exact observed tree SHA-256 4f4ef7979b68257fe6cbbd7380b1deddf0f4b07b82362dce62ca5bf11bb4a362. Chromium writing-only smoke observed 30 canonical static GETs plus one denied favicon probe. Owner scope approved; independent acceptance and publication remain pending.
Candidate adds an actual Chromium transition from exact committed v23 audio-enabled bytes to the current writing-only assets using an isolated loopback fixture, no deployment. Both old clients retain their current document and generation until explicit close; new generation waits and old audio cache is purged on activation, unrelated cache preserved. Verify absent audio controls and microphone denial, offline typing and denied former audio URLs after activation. CI checkout includes history to read the immutable prior source; no dependency or public asset changes. Existing synthetic update/failure/eviction tests are retained. Physical and hosted migration remain unverified; no deployment or tag authorization.


## Writing accessibility and local acceptance (ADR-0070)
PR #72 merged a556874905051b1f4bf951663dc4d92ef9fe46d7; final CI 47036776702 candidate job 144014846305 passed 252/252, exact base 144014845827 passed. Main push CI 47036895486 job 144015257238 passed. Exact historical v23->v24 loopback Chromium migration passed: two old clients, waiting activation, explicit synthetic discard, old cache purged, unrelated cache preserved, 12 former audio paths 404, writing-only offline reload. Public bytes unchanged: 18 files, 64,860 bytes, tree SHA-256 4f4ef7979b68257fe6cbbd7380b1deddf0f4b07b82362dce62ca5bf11bb4a362. No production or physical-device evidence.
Candidate extends existing Chromium evidence with actual browser accessibility-tree names/roles for editor, language selector, dictionary, templates, import/export, history, and offline controls; verifies status live semantics, visible palette names and English/Assamese editor language switching, and checks key controls after offline reload. The browser accessibility tree is not an actual screen-reader, native-language or physical-device signoff. Existing keyboard, reflow and computed contrast tests remain. Use the [local acceptance protocol](local-acceptance-protocol.md) for owner/reviewer execution without a public preview. No public bytes, dependencies or release authorization change.


## Cloudflare Git-connected static readiness (ADR-0071)
Owner prefers direct GitHub integration, not manual upload. Recommend Workers Builds with static assets only on Free, no runtime Worker, no database, no paid services. See [Git-connected hosting runbook](../../operations/cloudflare-git.md). Do not connect or deploy before independent gates and explicit exact-source authorization. Root Wrangler review configuration is static-only with workers.dev and version URLs disabled; this is not a deployment command or authorization. A new guarded build preflight refuses unapproved release register, mismatched exact owner-approved source and tree digest, wrong branch, dirty checkout, unexpected configuration or asset bytes. Configure this guard in the provider's build command and keep preview builds disabled; it is not a provider-side access control and can be bypassed by external configuration. Future publication requires a reviewed endpoint configuration and independent final owner approval. No production branch or Cloudflare project created.

Cloudflare's default canonical HTML routing redirects index.html aliases to the directory URL; current v24 integrity precache includes both / and /index.html with redirect:error. Candidate v25 caches only canonical /, keeps index.html in staged files, models the 307 alias in loopback HTTP and browser/migration smoke; no weakening of redirect or SHA-256 policy. Hosted routing, permissions, MIME, integrity and actual account/billing still require independent evidence. Prior PR #73 merged 42b31684d512a3e54272dbc609eae0776577fb4c; PR run 47037417039 both jobs passed, main push 47037549485 static-checks job 144017439837 passed 252/252 and online/offline AX 23 controls, 6 live regions, 78 palette keys, 2 file inputs. No physical device or legal signoff.
