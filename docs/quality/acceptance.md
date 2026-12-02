# Acceptance and release evidence
Run pinned pnpm with `pnpm install --frozen-lockfile --ignore-scripts` and `pnpm test` on exact commit; reject foreign lockfiles. For WASM adoption apply docs/architecture/wasm.md benchmark, correctness, memory, licensing and browser gates. Check static-only CI, syntax, assets and required docs. Browser matrix: desktop Chrome/Edge/Firefox/Safari as available, Android Chrome and low-end device, keyboard-only and screen reader; record versions and outcomes. Exercise selection, IME, grapheme deletion, clear confirmation, clipboard refusal, export UTF-8, denied microphone, unavailable pack, abort/language switch and no remote fallback. Measure real WER/CER, latency, memory and network; record fixture provenance. Review accessibility, privacy, rights and cost. Gate production until evidence and owner approval are recorded. Noindex is not protection.

Offline browser gates: activation, offline reload, cache update while old tab open, removal, failed install, same-origin requests only, no document/audio storage and installability. Check cache version changes on shell updates. Verify model intake independently; static tests do not prove offline browser behavior.

Audio preflight acceptance: known synthetic WAV RMS/peak and JS/WASM equivalence across block boundaries, reject bad format and excessive duration, browser offline worker actual WASM, no cache of audio, cancel and timeout tests on physical devices. No speech recognition accuracy implied.

ADR-0018 adds independent numerical oracles and actual browser UI recovery with deliberately delayed synthetic file read, then real offline WASM retry and malformed-file refusal. Keep physical OS/device cancellation, memory and native linguistic validation separate.

ADR-0020 sample-rate acceptance: supported-rate PCM16 only, preserve strict 16 kHz research default, 2 MiB/30 s caps, reject malformed/rate/length/finite violations, DC and known sine/alias suppression tests, actual browser offline 48 kHz conversion plus WASM RMS, previous cancellation/recovery regression. Physical device and full frequency response remain pending.

ADR-0022: deterministic lease, PCM writer, denied/pending permission, cancellation, stale result, track/context cleanup tests; actual headless Chromium fake microphone via getUserMedia/AudioWorklet and offline WASM analysis, synthetic track end assertion. Fake browser permission acceptance is not physical consent/device evidence; real Android and desktop permission refusal/cancel, visibility, latency, audio quality and privacy remain required.

ADR-0026 acceptance: max 128 custom entries, bounded source/keys/values, invalid/duplicate rejection, immutable active snapshot and override counts, phrase expansion bound, no stale word or phrase insertion after apply/clear; local-only actual offline Chromium and no application persistence. Pagehide resets custom draft and active list; physical browser restoration/IME tests remain pending.

ADR-0027: ranked Roman keys, at most five, deterministic prefix/edit/tie ordering, independent DP and full-sort oracle, custom precedence, no automatic correction, explicit live current-snapshot click and composition guards. Offline actual DOM selection/stale refusal; physical native review still separate.

ADR-0028 acceptance: streaming metrics agree with prior counter; live metrics pause beyond 1048576 UTF-16 units without rejecting editing. Inspect bounded selected text only, refuse split pairs, code-point/UTF-16/UTF-8 widths independently tested, read-only DOM snapshot and clear on edits. Native language validation and physical latency separate.

ADR-0029: six bounded immutable original generic templates, explicit preview and insertion, nonempty selection consent, exact snapshot/document/range revalidation and IME guard. Verify offline actual DOM and Unicode adjacency; native review and official use not approved.

ADR-0030 acceptance: fixed three XML parts, correct internal root relationship, independent ZIP header/offset/CRC validation, XML well-formedness and synthetic Unicode/text roundtrip in Chromium, explicit download and bounded invalid input refusal. Actual office application open/render, font shaping and mobile downloads remain separate.

ADR-0031: one synthetic LibreOffice 25.2.3.2 exact-exporter fixture actually opened, recovered and visually reviewed. Optional local smoke checks archive, text and PDF conversion; visual review remains separate. Word, broader font coverage, physical-device download and all release gates still pending.

ADR-0032 actual offline Chromium PDF acceptance: native print events, binary PDF signature/end, unchanged editor, cleared snapshot, no synthetic fixture in cached shell. If preinstalled pdftotext available, independently extract literal ASCII fixture and verify named application controls absent; log explicit NOT RUN if absent. Visual/font, physical print and mobile evidence separate.

ADR-0034 required real Chromium synthetic multi-tab update: failed precache leaves old shell active and failed cache absent; valid new worker waits with two then one old client; removal refusal preserves unsaved text and caches; activate only after all old clients close, delete old owned cache, preserve unrelated cache, reload updated shell offline and verify no document data cached. Physical device, cache eviction, real hosting rollback and cross-browser evidence separate.

ADR-0037: real Chromium 320/390 CSS-pixel emulation, no horizontal page overflow, palette min 44 px targets (rounding tolerance), actual keyboard Enter/Space/Tab and editing button focus preservation. Keep native controls and composition guard. Screen-reader, physical mobile, OS IME, contrast audit and complete accessibility conformance remain separate.

ADR-0038: representative computed text/placeholder contrast >=4.5:1, border/focus >=3:1 in light/dark actual Chromium, using opaque sRGB relative luminance. Partial checks only; all states, assistive technology, physical device, forced-colors actual rendering and full WCAG evaluation separate.
