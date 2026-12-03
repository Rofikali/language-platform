# Current Free release policy — owner-led assessment

## Owner satisfactory test outcomes (ADR-0089; 2026-12-03)
Owner explicitly reports all completed tests satisfactory, notice decision pending, additional observations not supplied. [Outcome addendum and focused notice decisions](owner-outcomes-2026-12-03.md) supplements the historical ADR-0088 completion report without overwriting it. Accept the owner-reported aggregate result as actual evidence for the completed language, typing/export and offline activities; do not repeat them without a material change or defect. No inferred device/OS/browser, tested source, individual D01–D12 coverage, provider setting values, legal clearance or notice approval. Prior PR #91 both CI jobs 144258094850/144258095466 passed and merged 4cd48722c31f1aada905806d038f567864fea808; public tree dc94d904d4955eb69add653a6854a7cd5e5bd24df756dafb6f99ce9ccb08a497 unchanged. New provider-reference wording is proposed only; existing public draft and guard remain unchanged. All gate states retained pending sufficient final evidence; no deployment or paid services.

## Owner acceptance observations (ADR-0088; 2026-12-03)
Owner reports completion of all five checklist activities: Assamese palette/dictionary/templates, physical typing and TXT/DOCX/PDF exports, offline operation, notice review, and Cloudflare billing/security/provider settings verification. [Exact owner statement and remaining evidence](owner-acceptance-2026-12-03.md) records COMPLETED_BY_OWNER, not an inferred PASS, final notice approval, actual tested revision/device, provider setting values or legal clearance. Do not ask for the same activities again; request only missing results, limitations or decisions. PR #90 merged 299abf62932b8bacd255cf6d8b74b42ee85f242c; main CI 47106424295 job 144253334506 passed 287/287; unchanged v26 public tree dc94d904d4955eb69add653a6854a7cd5e5bd24df756dafb6f99ce9ccb08a497, 18 assets, 71,512 bytes. Official-source legal applicability note distinguishes phased DPDP commencement and CERT-In entity scope; no assumed exemption. All gate states and publication guard remain unchanged. No public asset, account, mailbox or paid service mutation. No deployment.

Status: OWNER-APPROVED GOVERNANCE / RELEASE NOT AUTHORIZED. 2026-12-03.

## Owner decision (verbatim)

> I approve the proposed owner-led release assessment. Update the release governance, retain applicable legal, privacy, copyright and security obligations, and proceed toward Cloudflare Workers Free publication with maximum progress.

The approval replaces the blanket requirement for independent reviewers of every release gate for this bounded writing-only static Free product. It does not assert that the owner has performed any particular test, grant legal clearance, waive a mandatory obligation, approve the draft notices, authorize account or mailbox mutation, or authorize an exact public deployment. Owner-led assessment means the owner takes responsibility for acceptance, using competent delegated reviewers as needed. AI/code review and CI provide supporting engineering evidence, not a substitute for actual manual observations or professional judgments. Request specialist review only where material uncertainty, competence, an applicable obligation or a serious residual risk warrants it; unresolved material risks remain blocking. Preserve independent review where actually required. This policy supersedes conflicting older generic review-role wording, not historical records or release gates.

## Scope and observed candidate

- Approved writing, dictionary, document exports and optional offline shell; no audio/speech/microphone/WAV, neural models, accounts, ads, paid services or application analytics.
- [Merged PR #89](https://github.com/Rofikali/language-platform/pull/89), exact main `38cafd882ee10be9f00124734f041685760b3d67`.
- [PR CI](https://github.com/Rofikali/language-platform/actions/runs/47104740082) both jobs passed; [main CI](https://github.com/Rofikali/language-platform/actions/runs/47105309399/job/144249436150) 285/285, zero test failures.
- [Observed exact manifest](observed-candidate-0086.json): 18 files, 71512 bytes; SHA-256 tree `dc94d904d4955eb69add653a6854a7cd5e5bd24df756dafb6f99ce9ccb08a497`; REVIEW_ONLY_NOT_DEPLOYABLE. v25 evidence historical. The current same-page notices are marked draft; actual guard refuses unauthorized build. No approval inferred from the merge of PR #89.
- Actual local Cloudflare 17 canonical GETs, 71,067 response bytes match source, security headers/MIME and denied routes. Chromium online/offline writing, exports, persistence checks, v23→v26 migration, same-page notice text/selection preservation. Frozen 134-dependency audit zero known advisories at that time. PDF extraction on local Cloudflare not run (pdftotext unavailable); no physical device, native language or hosted certification. Gmail connected account matched selected address; no label, synthetic mail or deletion performed.

## Minimum acceptance, no blanket outside-review requirement

| Gate | Owner-led required evidence | Current status |
|---|---|---|
| scope | Approved written-only inclusion/exclusions | APPROVED |
| source | Final notice/public bytes, clean exact source, both PR checks and main CI, independently re-read manifest (a separate verification process, not a mandatory outside person) | PENDING; v26 candidate observed |
| language | Fluent owner's actual review of palette, 16 Roman entries, six templates and Assamese labels, corrections or documented limitations | OWNER-REPORTED SATISFACTORY; exact tested revision not supplied |
| devices | Physical representative browser/OS/IME, keyboard, accessibility, actual TXT/DOCX/PDF outputs and offline checks per D01–D12; record unavailable combinations as NOT RUN, resolve material gaps or restrict supported claims explicitly | OWNER-REPORTED SATISFACTORY for completed typing/export/offline tests; detailed coverage not supplied |
| privacy | Accepted final notice wording, verified actual data flows including Gmail and provider metadata/access/retention/location, applicable legal determination and exceptions | NOTICE REVIEW COMPLETE; OWNER DECISION PENDING; legal/provider facts pending |
| rights | Exact public inventory provenance, applicable copyright/third-party notice and toolchain obligations; unresolved upstream version/notice evidence disposition | PENDING |
| security | Owner-led exact-source threat-model and test assessment, credentials/MFA, failure/withdrawal, private reports, remediation of material findings | PENDING |
| hosting | Dated Free billing/account and Git connection configuration evidence, previews disabled, provider privacy controls, documented first-publication withdrawal plan | OWNER REPORTS SETTINGS VERIFIED; actual values and launch configuration pending |
| support | Actual separate label and synthetic intake/reply/retention rehearsal, contact availability and restricted access, no raw private evidence | PENDING; contact match observed |
| authorization | Explicit approval of final exact commit/tree, provider configuration and staged first-publication/withdrawal plan | NOT AUTHORIZED |

For each gate record reviewer role/competence, UTC date, actual exact source/tree or account observation, evidence reference, pass/fail/not run, residual limitations, decision and next review trigger. No fabricated PASS or blanket risk waiver. Do not require a third-party committee for ordinary technical checks. A materially incomplete check remains pending; narrower support claims require a documented reviewed change, not silently skipping a gate.

## Smallest remaining owner work

1. Preserve satisfactory owner-reported results for completed language/device/offline checks. Only missing tested revision, device/browser/coverage and limitations remain; do not repeat completed tasks without material change. Review the focused notice decisions in owner-outcomes-2026-12-03.md.
2. Verify project-specific Gmail support routing and retention rehearsal under [adopted procedure](operator-policy-adoption.md); read-only mailbox identity match already recorded. Do not repeat inherited policy/ownership decisions.
3. Verify actual Cloudflare Free billing, account permissions, intended Worker, analytics/logging and retention/location controls; assess legal/privacy/security/rights obligations, including the material unresolved CERT-In applicability/records and upstream tooling notice questions, with targeted qualified advice where needed. Do not assume provider internal logging from operator settings. Do not publish if applicable duties are unresolved or infeasible.
4. Approve final notice language, wording and effective-date convention; integrate final non-draft wording and regenerate shell integrity/cache generation as needed. Complete remaining assessments against final bytes. Then approve exact freeze and provider configuration, explicitly authorize controlled first-publication sequence. Review actual hosted TLS, headers, bytes, privacy, exports/offline and cost immediately after authorized first exposure; withdraw if material failure. Hosted-only evidence must not be invented before deployment. Stable tag only after live acceptance. No paid services or unapproved public preview.

The release guard retains all ten gates, external exact commit and tree inputs, production/free restriction, disabled preview and unapproved endpoint, draft refusal, frozen toolchain audit and clean checkout. The register remains NOT_AUTHORIZED. No new runtime dependencies, no public assets changed by this policy PR. Reassess if product, data flow, provider, law or costs change.
