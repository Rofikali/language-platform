# Workspace acceptance and security
Check grouped repertoire and native-speaker labels/orthography; unreviewed suggestions require explicit insertion. Unknown words unchanged. Test mobile IME, selection, accessibility and mixed script. TXT import capped at 1 MiB, strict UTF-8, NUL rejection, explicit replacement and revision check; test denied replacement and async edits. TextContent print, browser PDF shaping must be inspected; no dedicated PDF export claim. No upload, ads or network processing. Research outside public/; no CSP relaxation. Test actual browser microphone, cancellation and network privacy. Release still gated by docs/operations/release.md; noindex not access control. Use pnpm test and bench:wasm; Node timing not mobile evidence. No license or deployment approval implied.

ADR-0021 supersedes any byte-identical import implication: initial UTF-8 BOM removed and CRLF/CR converted to LF. Custom UTF-16 pair boundaries validated; intentional combining edits permitted, Segmenter grapheme backspace with code-point fallback. Native print snapshot textContent, before/after events and pagehide cleanup; browser synthetic event/CSS test not physical print.

ADR-0024: literal find-next wrap and explicit replace-all, bounded UTF-16 documents and terms, exact case-sensitive script preservation; malformed input refused. Test independent native oracle, offline DOM and synthetic confirm/IME guard. No dictionary or linguistic approval implied.

ADR-0025: Roman phrase preview preserves unknown/mixed-script tokens and separators, reports token counts, rejects out-of-budget or malformed text, invalidates stale preview, refuses composition and no-match insertion. Offline actual DOM tests with synthetic fixtures, separate native IME/linguistic evidence. Prior browser literal $& fixture corrected to actual literal replacement; unit coverage was already correct.

ADR-0026: custom Roman mapping editor session-only, explicit whole-snapshot apply, visible override count, duplicate/invalid draft rejection, clear restores built-ins and invalidates previews. Test actual offline word and phrase use, atomic invalid apply and stale word refusal. Native linguistic and physical-device evidence separate.

ADR-0027 related Roman keys: exact lookup separate, prefix first then bounded Levenshtein, stable tie order and maximum five. Explicit insertion guarded by current input, lexicon and attached button. Offline browser tests cover typo match, stale click and override refresh; no physical IME or linguistic evidence.

ADR-0028 read-only Unicode selection snapshot: 128 UTF-16 units maximum, absolute UTF-16 offsets, numeric code point, widths and categories, no raw glyph field. Explicit inspection, clear on edits/composition/pagehide, labeled snapshot persists across selection-only changes. Streaming live counts maintain old semantics and pause above cap, no editing restriction. Independent oracle and offline actual DOM tests required.

ADR-0029: generic letter, notice and meeting notes in Assamese and English, read-only preview, explicit insertion, replacement consent, stale snapshot guard. User edits placeholders; no personal-data autofill, storage or official form claim.

ADR-0030: bounded export-only plain text DOCX, A4 and fixed margins, preserved paragraphs/tabs/spaces, invalid XML text refused. No rich styling or DOCX import. Browser test intercepts actual Blob and filename and verifies XML roundtrip; does not demonstrate disk download or actual office app rendering.

ADR-0031 records actual LibreOffice fixture evidence and optional repeatable isolated smoke. Writer text export adds one terminal LF; no other mismatch in tested content. No claim of all-document or all-editor compatibility.

ADR-0032 real browser print PDF fixture uses CDP printToPDF with CSS page size and no headers; verifies actual native events, PDF signature, snapshot cleanup and unchanged text, optional independent extraction. No custom PDF engine or universal export guarantee.
