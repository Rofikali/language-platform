# Roadmap and next decision

Foundation PR #1 merged at 9b0463770937399fd319f49241114bc6d7314696; its static CI run 46621320401 succeeded. Browser, microphone and publication evidence remain pending. PR #2 merged at 74808fb14d64617e46e1dff0ea905bc907d57e20; static-ci 46622382625 passed. This batch implements grouped palette, limited Roman suggestions, TXT import/print, IME protection, WASM RMS and speech scoring. PR #3 merged e4c8d33e33e7d315ced0df3b09f9ed58f7c3cde9; static-ci 46623674718 passed 15 tests and synthetic WASM benchmark. This batch adds HTTP smoke and review-only static staging; verify exact revision CI. PR #4 merged d26e14a9957d28cd5c0eb45150eb52b61b9f2605; CI 46624111978 passed HTTP and candidate checks. PR #5 merged a5dbfa7fa19f70d4cc2b57ed961bb851bd0b85a2; CI 46625017036 passed. PR #6 merged c4909030705b4f2a5b318efa92ae3cd35d2b96a1; CI 46625517656 passed 20 tests and real Chromium offline smoke. PR #7 merged d32181fe9113585ac9331f41beacd7af0aea544a; CI 46638084124 passed. PR #8 merged 678b9adbb34ba108f8d56f2acba6e4bc51819d90; CI 46638624513 passed 29 tests and offline browser WASM. PR #9 merged e42015f0b451885c2870c66d343d4b0776b4aba9; CI 46640006036 passed 32 tests. Diagnostic PR #10 closed without merge after independent exact-merged-source job 142623393974 in run 46642036930 passed all static checks. Push-triggered run not observable via connector. PR #11 merged 3cd89733db0a941b0fc16c635c56efb5f42437ac; CI 46642558812 passed 39 tests. Diagnostic #12 closed unmerged; independent exact-main job 142626184992/run 46642835292 passed full suite. PR #13 merged 6f8eaf8a5e3047103fa1c03bdaab6d95e3ceec3c; CI 46643974854 passed 46 tests. Diagnostic #14 run 46644196355 exact-main job 142630971585 and normal job passed; closed unmerged. ADR-0019 adds local verified Xlit intake and execution harness; exact CI pending. Actual artifacts and external runtime unavailable; see local handoff. Registry and pinned model config inaccessible from review environment; real model integration remains gated. Physical browser and model evidence remain pending.

| Order | Work | Exit evidence |
|---|---|---|
| 0 | IMGENGINE Free adoption | Exact merged-source verification passed; original push run not observable |
| 0E | Resource lifecycle | Audio controller and TXT single-read implemented; browser recovery candidate; physical cancellation/memory and future model tensors outstanding |
| 0G | Mathematical boundaries | Independent RMS/DP oracles, exhaustive small CTC, malformed WAV, exact revision CI |
| 0F | Offline shell verification | Exact CI, Chromium activation/offline/removal, update/rollback and Android evidence |
| 0D | Model intake and runtime integration | Local harness candidate; obtain exact artifacts, review metadata provenance/rights and external runtime, run actual fixed-word inference; see docs/language/xlit-local-research.md |
| 0C | Browser and linguistic verification | Real device browser, IME, print, privacy, native review |
| 0B | WASM audio preflight | Actual offline worker test; physical-device measurements and cancellation checks |
| 0A | WASM research spike (parallel with language work) | JS baseline, reproducible candidate, license, bounds, timing and memory measurements; no production header relaxation |
| 1 | Assamese keyboard review | Native speaker review, approved repertoire, InScript/phonetic mapping and mixed-script fixtures |
| 2 | Speech feasibility (parallel priority) | Actual recordings, WER/CER, latency, local privacy, model rights |
| 3 | Accessible mobile MVP | Android/desktop keyboard, IME, copy/export and failure tests |
| 4 | Full transliteration | Greedy adapter and synthetic tests added; real model, worker, ranked candidates and native reviewed examples required |
| 5 | Private preview/release assessment | Security, rights, cost, language, accessibility and owner approval |
| 6 | Cloudflare Free publication | Exact revision, HTTPS/headers, no paid resources, public smoke and rollback |
| 7 | Free expansion | Templates, PDF/DOCX, OCR, audio transcription, subtitles, dictionary |
| 8 | Regional expansion | Maintain Assamese/English quality; validate each new language |

Manual go ahead continues the highest-priority unblocked task. No fixed PR quota. No paid tier, ads or sponsorship scripts in this release. Do not claim milestone completion without evidence.

Authoritative adoption: docs/engineering/principles.md; HLD/LLD, algorithms and verification linked there and in README. Free release evidence: docs/releases/free/evidence-matrix.md. Continue actual ONNX intake when verified artifacts/runtime available; no speculative dependency or paid service.
