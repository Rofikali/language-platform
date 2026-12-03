# Free static editor — source-bound acceptance packet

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
