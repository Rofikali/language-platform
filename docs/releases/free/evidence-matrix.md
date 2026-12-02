# Language Platform Free — independent release evidence
Status: NOT RELEASED. No paid edition. Review-only candidate is not deployable.
| Gate | Evidence required | Current checkpoint |
|---|---|---|
| Exact source | clean committed revision, static allowlist, SHA-256 manifest, reproducibility | previous PR CI passed; reverify final freeze |
| Functional | keyboard, editor, speech capability refusal, WAV and offline | previous Chromium synthetic passed; real Assamese ASR not demonstrated |
| Browser/accessibility | desktop/mobile Chromium, Firefox/WebKit, physical Android, IME, screen reader, print | partial; synthetic Chromium print and local Writer fixture verified; 320/390 CSS-pixel layout and keyboard-focus verified; representative contrast candidate; physical mobile, screen reader and native review outstanding |
| Language/model | qualified native review, artifact hashes/rights, tokenizer, real WER/CER | Owner private actual WASM smoke and three repeat runs; 1/3 provisional matches; representative native review, browser accuracy and redistribution approval pending (ADR-0043) |
| Security/privacy | worker lifecycle, network inspection, CSP, no user uploads/cache, vulnerability review | partial synthetic evidence only |
| Supply chain | exact pins, generated lock, dependency audit, notices/SBOM where applicable | no application runtime dependencies; external research runtime pinned/audited on owner evidence; independent release review and notices pending |
| Public trust | approved privacy/terms/support, operator and contact, retention/legal applicability | pending; do not import IMGENGINE private identity or legal conclusions |
| Hosting/finance | Cloudflare Free account/quota, no paid resources, TLS/DNS/headers, analytics decision, rollback | NOT RUN for this project |
| Authorization | separate exact frozen candidate owner go/no-go | pending |
No tag, deployment, ad integration or paid service from general go ahead. Record date/revision, evidence reference, reviewer, result and limitation. Re-evaluate on any asset or policy change. See release runbook.
