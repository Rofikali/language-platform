# Owner acceptance observations — 2026-12-03

## Owner satisfactory test outcomes (ADR-0089; 2026-12-03)
Owner explicitly reports all completed tests satisfactory, notice decision pending, additional observations not supplied. [Outcome addendum and focused notice decisions](owner-outcomes-2026-12-03.md) supplements the historical ADR-0088 completion report without overwriting it. Accept the owner-reported aggregate result as actual evidence for the completed language, typing/export and offline activities; do not repeat them without a material change or defect. No inferred device/OS/browser, tested source, individual D01–D12 coverage, provider setting values, legal clearance or notice approval. Prior PR #91 both CI jobs 144258094850/144258095466 passed and merged 4cd48722c31f1aada905806d038f567864fea808; public tree dc94d904d4955eb69add653a6854a7cd5e5bd24df756dafb6f99ce9ccb08a497 unchanged. New provider-reference wording is proposed only; existing public draft and guard remain unchanged. All gate states retained pending sufficient final evidence; no deployment or paid services.

Status: OWNER_REPORTED_ACTIVITY_COMPLETION / RELEASE NOT AUTHORIZED.

## Exact owner statement

> Record my owner acceptance observations: Review Assamese characters, dictionary and templates. Completed by owner
> Test typing, TXT, DOCX and PDF exports on your device. Completed by owner
> Test offline operation. Completed by owner
> Review the Privacy, Terms and Support notices. Completed by owner
> Verify Cloudflare billing, security and provider settings. Completed by owner
> Continue release preparation without assuming unverified results.

All five activities are reported complete. Preserve the report as evidence; do not require repeating the same checks unless changes or defects warrant retesting. Completion does not say whether each result was satisfactory, which device/browser or revision was used, whether all D01–D12 subchecks ran, whether settings have specific values, or whether draft wording was approved. Do not infer those facts. [Machine-readable report](owner-acceptance-2026-12-03.json).

## Repository observation (not claimed owner-tested identity)

- Main at evidence intake: `299abf62932b8bacd255cf6d8b74b42ee85f242c`; [PR #90](https://github.com/Rofikali/language-platform/pull/90) merged.
- [Main CI](https://github.com/Rofikali/language-platform/actions/runs/47106424295/job/144253334506) 287/287, no failures; 134 audited dependencies with zero known advisories at that audit.
- v26 public digest `dc94d904d4955eb69add653a6854a7cd5e5bd24df756dafb6f99ce9ccb08a497`; 18 assets, 71,512 bytes, unchanged since PR #89. Actual local Cloudflare 17 canonical GETs / 71,067 response bytes, exact bytes/headers/MIME/route checks. Review-only candidate, not authorized. Local automated observations do not establish public-host or physical acceptance.

## Focused legal and cost triage (official sources checked 2026-12-03)

- [DPDP Act commencement notification G.S.R. 843(E), 13 November 2025, p.2](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf): phased commencement. The one-year provisions took effect on 13 November 2026 under this notification; core sections 3–5, most of section 6, sections 7–17 and section 44(2) are scheduled for 13 May 2027, subject to any later changes. Do not claim all DPDP substantive obligations are already operative or that other existing privacy duties are absent. Recheck official law before publication and at the next commencement phase.
- [CERT-In directions, 28 April 2022, clauses (i)–(iv)](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf): applicable entities must address clock synchronization, specified incident reporting within six hours, designated contact and rolling 180-day secure ICT logs in India. [Official FAQ, Q7 and Q25](https://www.cert-in.org.in/PDF/FAQs_on_CyberSecurityDirections_May2022.pdf) distinguishes individual citizens from covered entities and explains that commercial/professional sole proprietorships are included in the body corporate definition. Free pricing and an individual operator do not prove exemption. The operator's actual legal capacity/activity and applicable logging scope remain to be determined; obtain targeted qualified advice if material uncertainty persists. Do not collect user document text merely to satisfy logging duties.
- [Cloudflare Static Assets billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/): static requests free and unlimited; no executable Worker intended. [Observability pricing](https://developers.cloudflare.com/observability/pricing/): Free ingestion 0.5 GB/day, seven-day retention; this does not prove statutory log coverage or availability of static-request logs. Provider-controlled and operator-controlled metadata differ. Actual account settings, log categories, locations, access and retention remain unverified by the agent.
- [Workers Builds limits](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/): separate build quotas and retention; actual owner plan check reported complete, no values provided. Keep Free only and no paid product activation.
- This is scoped research/issue spotting, not legal clearance. Existing IT Act/SPDI, consumer, intermediary, contractual and copyright applicability remain in the owner-led assessment. Unresolved material obligations block publication.

## Consolidated remaining decisions (no repeated checklist)

1. Superseded by ADR-0089: owner explicitly reports all completed tests satisfactory. Only tested identity, device/coverage and limitations remain unspecified; no retest without reason.
2. State whether reviewed notice wording is accepted in principle; any correction and preferred notice language. Final text must accurately reflect actual provider/support operation before removing draft marker.
3. Record actual Cloudflare findings (Free/no paid, MFA/access, previews, logging/retention/location, no analytics/ads) and any unverified items. Prior owner report of Workers Free active/no paid/no named Worker remains historical. Do not expose secrets, account IDs or screenshots containing them.
4. Resolve targeted applicability of CERT-In and other material legal/rights issues; owner provenance already supplied, no need to repeat. Confirm support label/routing/rehearsal and incident process, not covered by the five activities. No mailbox changes or test emails authorized by this report.
5. Once material issues resolved, integrate final accepted notice text, retest affected exact asset generation, final explicit source/tree authorization and staged Cloudflare publication. Do not click a public deployment wizard before approval.

No gate was set APPROVED based solely on activity completion; scope remains approved. No public assets, release guard, deployment branch, account or mailbox modified by this evidence intake.
