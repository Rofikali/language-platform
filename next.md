# Roadmap and next decision

Foundation PR #1 merged at 9b0463770937399fd319f49241114bc6d7314696; its static CI run 46621320401 succeeded. Browser, microphone and publication evidence remain pending. This change proposes pinned pnpm and a free local WASM evaluation policy; verify new revision separately.

| Order | Work | Exit evidence |
|---|---|---|
| 0 | pnpm migration and WASM architecture | Frozen lockfile, pinned version, exact remote CI, review branch protection |
| 0A | WASM research spike (parallel with language work) | JS baseline, reproducible candidate, license, bounds, timing and memory measurements; no production header relaxation |
| 1 | Assamese keyboard review | Native speaker review, approved repertoire, InScript/phonetic mapping and mixed-script fixtures |
| 2 | Speech feasibility (parallel priority) | Actual recordings, WER/CER, latency, local privacy, model rights |
| 3 | Accessible mobile MVP | Android/desktop keyboard, IME, copy/export and failure tests |
| 4 | Transliteration | Licensed data/model, ranked candidates, reviewed examples |
| 5 | Private preview/release assessment | Security, rights, cost, language, accessibility and owner approval |
| 6 | Cloudflare Free publication | Exact revision, HTTPS/headers, no paid resources, public smoke and rollback |
| 7 | Free expansion | Templates, PDF/DOCX, OCR, audio transcription, subtitles, dictionary |
| 8 | Regional expansion | Maintain Assamese/English quality; validate each new language |

Manual go ahead continues the highest-priority unblocked task. No fixed PR quota. No paid tier, ads or sponsorship scripts in this release. Do not claim milestone completion without evidence.
