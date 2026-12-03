# Draft privacy notice — NOT APPROVED FOR PUBLICATION

Scope: owner-approved writing-only Free static prototype, not the separate private model research. Draft as of 2026-12-02. The operator, contact, hosting configuration and effective date must be confirmed before publication. The following wording is a proposal to review against the actual release, not a claim of legal compliance.

## Proposed user-facing notice

Language Platform is a browser-based Assamese-first writing tool. You do not need an account. The application is designed to process document text, Roman dictionary entries, text imports and exports in your browser rather than send their contents to an application server.

**Document and dictionary data.** Your document, draft and active dictionary are held in the browser tab. The application does not automatically save documents or custom entries. Closing or refreshing may lose work. Use the explicit export functions to keep copies. Your operating system, browser, clipboard manager, installed keyboard, extensions, printing service and device backup settings may independently retain or transmit data; we do not control them. Exported TXT, DOCX and PDF/print copies remain under your device's control.

**Optional offline cache.** If you enable offline tools, the application uses a service worker and browser cache to save application files. It is designed not to cache documents, dictionary entries, audio or model weights. Remove the application's offline cache with the provided control or browser site settings. Save your documents before clearing site data or closing tabs. Logical removal is not a guarantee of physical secure erasure.

**Excluded audio features.** The approved first writing-only scope does not offer speech recognition, microphone recording or WAV analysis. It does not request microphone permission; the intended static Permissions-Policy disables microphone, camera and geolocation. Browser, OS and installed keyboard behaviour remain outside application control. Separate research is not part of the staged site.

**Hosting.** Loading application files involves requests to the hosting provider, which may process IP addresses, request times, browser/network information and other ordinary request metadata. The prototype has no application analytics or advertising integration. Actual hosting, security logs, retention, recipients and applicable notices remain to be confirmed. We do not promise that the provider collects nothing.

**Support and rights.** A verified operator and support/privacy contact will be supplied before publication. Do not send real private documents, recordings, credentials or personal identifiers in public bug reports. Requests about personal data will be handled using the approved contact and applicable law.

## Owner and reviewer fields — unresolved

- Legal operator and business/contact details: PENDING; do not reuse another project's identity without confirmation.
- Effective date, publication languages and approved version: PENDING.
- Actual hosting provider/account, ordinary request logs, access, retention, transfers and deletion capability: PENDING.
- Support intake categories, permissions, retention, deletion and response process: PENDING.
- Applicable privacy/consumer/children's rules and incident duties: independent qualified review required.
- Physical device and hosted network/headers evidence for the writing-only candidate: PENDING.

Official Indian legal review starting points (consult current commencement and applicability rather than assume): https://www.indiacode.nic.in/indiacode/handle/123456789/22037?view_type=browse and https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa?pageTitle=Digital-Personal-Data-Protection-Rules-2025 . These references identify the DPDP Act and Rules, not a conclusion that every obligation is in force or applies here. Do not publish this draft or its placeholders in public/.

**Draft update for editor history and unsaved-work warning:** Recent document versions and selections may remain in bounded tab-memory undo history, including after Clear. No automatic persistence or guarantee of secure erasure. Export and confirm your copy yourself. Acknowledge saved copy or accepted discard only when appropriate; the browser may not show a leave warning, particularly on mobile or forced exit. No recovery guarantee. Verify exact final scope before publishing.

## Current owner-approved writing-only scope (ADR-0068; 2026-12-03)
Owner explicitly approved retaining writing, dictionaries, document exports and offline tools, excluding experimental speech recognition, microphone capture and WAV analysis while preserving research. This is scope approval only; deployment, tag, paid spend and final release authorization remain prohibited until independently accepted. The twelve audio/speech modules move byte-for-byte to research/audio-speech/; the full previous UI, integration tests and cache v23 remain preserved at cfc1124b837c59bc380c0eefc9e4cae07fbc8629 on research/audio-speech-prototype-v23. The writing-only public inventory is 18 assets (candidate), cache v24, microphone=(), no wasm-unsafe-eval. Historical audio/ASR milestones below describe the former prototype, not shipped capabilities. Research unit tests remain in CI; previous audio browser integration is preserved in the research branch, not a current product gate. Verify actual CI, new manifest, native/physical accessibility, rights, privacy/legal, hosting and final exact owner approval independently. Do not deploy or restore the old speech-enabled public scope by rollback; a future audio release needs separate review and authorization.


## Browser persistence privacy review (ADR-0078)
PR #80 merged 9c073cf74093046162213d3a54d6e792a842db3d; PR CI 47046837146 jobs 144048578695 and 144048578368 succeeded; main CI 47046977846 job 144049057259 succeeded (264/264 tests), actual preflight without external approval refused and local Cloudflare HTTP/browser checks passed. Public tree unchanged: 31cb685003535930d34a2c3a97123e23779101630ff1a37d541b2c4fed66e555.
Candidate extends real Chromium smoke on both loopback preview and actual local Cloudflare asset runtime. Observe zero localStorage/sessionStorage entries, IndexedDB database names and profile cookies at initial load, active document/custom dictionary, offline shell lifecycle and final reload. Compare every cached response digest with committed shell integrity manifest; exact cache namespace/inventory, canonical same-origin body-free requests, explicit document and dictionary nonpersistence after intentional synthetic reload, and clean undo/redo state. Use only synthetic inputs, isolated temporary browser profiles; no raw cookie, document, dictionary or storage values logged. This does not prove no browser/OS/extension/IME storage, HTTP disk-cache behavior, absence of transient writes between checkpoints, secure erasure, hosted provider practices, independent security approval or legal compliance. Existing network metadata checks cover page requests, not complete worker/OS traffic. No public byte, dependency, gate or configuration change. No deployment.
