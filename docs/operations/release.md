# Cloudflare Free release runbook
State: not authorized/not deployed. Confirm current official Pages free limits (individual asset 25 MiB and site file count subject to change), account status, no paid subscriptions, and billing settings. Review exact main commit, pnpm install --frozen-lockfile --ignore-scripts and pnpm test, browser and linguistic evidence, threat model, rights, notices, owner release approval. Archive only public/ and record SHA-256; no docs, private text, secrets, source maps or model weights without review. Select Pages Direct Upload on Free; no Functions/Workers. Verify HTTPS, DNS if applicable, CSP, permissions, no unexpected requests, actual manual typing, fallback refusal and rollback to previous reviewed asset bundle. Keep noindex until explicit public launch decision. Preview URLs are public unless access-controlled. Do not claim private preview from noindex. If any guard fails, stop and record evidence.
 
For any future WASM release, verify asset provenance, MIME type, CSP/worker isolation, model size, licensing, cache and free delivery terms. No extra paid service.

Candidate preparation: on clean exact checkout run pnpm test, pnpm test:http, pnpm release:prepare. It reads Git blobs, rejects any unexpected public file, checks size and noindex/CSP, writes only explicitly allowlisted reviewed assets to a fresh temp assets/ directory and keeps manifest.json alongside, not inside assets/. Manifest includes source commit, byte lengths, SHA-256 per file and hash of ordered manifest entries. REVIEW_ONLY_NOT_DEPLOYABLE is not a release authorization. Do not upload until all existing gates, including language/browser/security/rights/cost and explicit owner decision, pass. No automated upload. Record exact candidate and rollback evidence separately.

Offline shell now includes service worker and manifest; confirm module-worker MIME, CSP, cache version, browser activation/update/offline/removal and rollback before launch. No model assets in candidate. Review ADR-0012.

ADR-0015 adds five explicit local audio JS assets and scoped wasm-unsafe-eval. Verify exact public asset manifest, offline browser WASM, cancellation, mobile resource use, cache version and CSP. No model weights or user audio included. Candidate still review-only.

ADR-0020 adds one explicit local audio resampling JS asset; shell v6, unchanged CSP, no model assets. Verify candidate inventory and offline worker conversion/cancellation. No hosting authorization.

ADR-0022 adds four explicit same-origin microphone modules, shell v8, unchanged CSP and microphone=(self). Verify fake-device CI and physical permission/cleanup tests separately; no production release authorization, recording assets or model weights.

ADR-0030 adds one explicitly allowlisted DOCX export JS module, cache v15, no package or CSP changes. Verify independent ZIP/XML evidence and actual Word/LibreOffice rendering and physical-device download before compatibility claims. No production authorization.

ADR-0031: optional office smoke needs operator-installed LibreOffice/unzip only; not a deployed dependency or required normal CI. Actual one-fixture Writer open/render evidence recorded; verify Word/mobile and broader fonts before broader compatibility claims.

ADR-0032 adds real Chromium PDF generation regression with optional preinstalled extractor; no public asset changes or cache bump. Record actual CI and separate physical/visual print and office compatibility gates.

ADR-0033: every public asset change requires increasing shell version including rollback to older content. Verify PR cache transition, then separately test actual update/activation/removal and mixed-version risks before release. No public asset change in guard itself.

ADR-0034 requires synthetic Chromium update lifecycle in existing CI; actual deployed asset consistency, versioned rollback, cache eviction and physical-device migration still require independent release evidence. No public asset or cache version change.

## Portable custom dictionary (ADR-0060)
PR #60 merged d667947d7073d62b799723a7a9129f17107c466b; CI 46857557697 both jobs passed, candidate 143377944545 passed 220/220. Candidate adds explicit UTF-8 dictionary draft import and active custom snapshot export in the Free static editor. Existing parser limits and mapping semantics unchanged; imported file must validate before replacing draft; Apply is separate; previous active dictionary unchanged on import, bad file or stale read. Export excludes draft/built-ins, no automatic persistence, upload, model runtime or new dependencies. Shell v19->v20 with regenerated integrity manifest; offline actual Chromium File/Blob roundtrip and existing cache migration required. Experimental linguistic quality, physical-device evidence and release authorization remain pending. No user terminal work or deployment.
