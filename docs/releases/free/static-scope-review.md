# Static source privacy and release scope assessment — 2026-12-02

Reviewed main 3e699e654c4f0819f101f5683d5c05a65cb7a3dd, after PR #62. Repository source inspection and existing CI evidence only, not independent security certification or deployed network audit.

| Data/feature | Source boundary | Observed implementation | Outstanding |
|---|---|---|---|
| Editor, custom dictionary, imports | public/app.js, documents.js, transliteration.js | DOM/in-memory, explicit local UTF-8 reads and export Blob; no autosave path | browser restore, actual physical device, user-controlled copies |
| Clipboard, print and DOCX/TXT | public/app.js, docx-export.js | explicit device API; print snapshot cleared on afterprint/pagehide | OS/browser external retention, compatibility |
| WAV and microphone | audio-ui.js, microphone-controller.js, audio-worker.js | bounded local worker analysis, explicit permission and cancellation | physical-device and network/privacy verification |
| Browser recognition | speech.js, app.js | checks local pack, sets processLocally, no app remote fallback | browser implementation trust, permission and physical tests |
| Offline cache | offline.js, sw.js, offline-policy.js, static-assets.js | opt-in application allowlist, version/integrity, scoped removal | hosted response behavior, physical eviction/recovery |
| Model research | research/xlit/ | outside public static inventory; no real model in deployment | actual runtime provenance, rights and linguistic review if later integrated |
| CDN/support | not represented by application storage | no app analytics or support intake integration | actual provider metadata, contacts, access, retention, legal review |

## Release decision proposal

Prefer a scoped static-editor preview rather than requiring actual neural inference to release functionality that does not include a model. This is a proposal only; current public assets still contain the three conditional audio/speech experiments. They may not be excluded merely by relabeling them: remove or disable their reachable behavior in a separate reviewed implementation and retest exact inventory if owner chooses exclusion. Retained features require their own physical/device/privacy acceptance. Native review of the existing palette/dictionary/templates is still required regardless of neural exclusion. Model research retains its separate gates and is not authorized for redistribution. No public notice files, account changes, release/tag, deployment or billing changes in this PR.

Use scope-register.json to record current proposed feature categories and unresolved gates. CI checks the draft register for completeness and NOT_AUTHORIZED only. It is not an automated compliance certification, and changing it cannot authorize deployment. Final approval must bind an exact commit and reviewed manifest, not this moving development baseline.

## Local speech privacy admission (ADR-0063)
PR #63 merged b354b60fa46289698dccfc5a5ab3cb3399b869a1; CI 46860447277 candidate 143388015175 passed 229/229, baseline 143388015830 passed. Candidate hardens existing conditional speech experiment: require literal true processLocally readback after configuration and immediately before start; refuse hidden-page start, invalidate pending availability and abort active recognition on visibility hidden. Existing page lease and stale token remain; permission/availability may drain before release, no remote fallback. Synthetic Recognition with actual Chromium DOM exercises refusal, cancellation before and after start, recovery and hidden refusal. Shell v20->v21, integrity regenerated. Browser flags do not establish real network privacy, actual recognition or physical device evidence; static scope/approval unchanged. No new dependencies, paid service, model distribution, publication or manual terminal work.
