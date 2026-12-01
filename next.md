# Roadmap and next decision

Foundation PR #1 merged at 9b0463770937399fd319f49241114bc6d7314696; its static CI run 46621320401 succeeded. Browser, microphone and publication evidence remain pending. PR #2 merged at 74808fb14d64617e46e1dff0ea905bc907d57e20; static-ci 46622382625 passed. This batch implements grouped palette, limited Roman suggestions, TXT import/print, IME protection, WASM RMS and speech scoring. PR #3 merged e4c8d33e33e7d315ced0df3b09f9ed58f7c3cde9; static-ci 46623674718 passed 15 tests and synthetic WASM benchmark. This batch adds HTTP smoke and review-only static staging; verify exact revision CI. Browser evidence remains pending.

| Order | Work | Exit evidence |
|---|---|---|
| 0 | Candidate verification | Exact remote CI, HTTP checks, review-only manifest, branch protection review |
| 0C | Browser and linguistic verification | Real device browser, IME, print, privacy, native review |
| 0B | WASM research decision | Synthetic RMS measurements; device/worker evidence before runtime adoption |
| 0A | WASM research spike (parallel with language work) | JS baseline, reproducible candidate, license, bounds, timing and memory measurements; no production header relaxation |
| 1 | Assamese keyboard review | Native speaker review, approved repertoire, InScript/phonetic mapping and mixed-script fixtures |
| 2 | Speech feasibility (parallel priority) | Actual recordings, WER/CER, latency, local privacy, model rights |
| 3 | Accessible mobile MVP | Android/desktop keyboard, IME, copy/export and failure tests |
| 4 | Full transliteration | Limited explicit candidate list implemented; licensed data/model and reviewed examples still required |
| 5 | Private preview/release assessment | Security, rights, cost, language, accessibility and owner approval |
| 6 | Cloudflare Free publication | Exact revision, HTTPS/headers, no paid resources, public smoke and rollback |
| 7 | Free expansion | Templates, PDF/DOCX, OCR, audio transcription, subtitles, dictionary |
| 8 | Regional expansion | Maintain Assamese/English quality; validate each new language |

Manual go ahead continues the highest-priority unblocked task. No fixed PR quota. No paid tier, ads or sponsorship scripts in this release. Do not claim milestone completion without evidence.
