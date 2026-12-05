# Shared Cloudflare account evidence — received 5 December 2026

[Sanitized structured observations](cloudflare-account-evidence-2026-12-05.json). Source: four owner-supplied dashboard screenshots and subsequent owner-supplied account report, not a direct authenticated Cloudflare query by this repository or reviewer. Receipt date is not a separately verified screenshot capture timestamp. Reusable for IMGENGINE Free and Language Platform Free when using this same account. Do not store screenshots, account identifiers, email addresses, credentials, payment details or private raw logs in this public record. Earlier dated observations remain historical.

| Area | New evidence | Disposition |
|---|---|---|
| Subscription | Workers Free active; no paid subscriptions listed; paid upgrade offered, not selected | Free-plan observation complete |
| Payment and invoices | No payment method on file; All status invoice view shows No invoices | Account observations complete; not a proof of no accrued charges |
| Spend limits | Workers and Durable Objects labelled Free tier; no activity in History | Observed labels/history, not a configured monetary hard cap |
| Billable Usage | Current Month, Daily, visible Spectrum chart No data; daily refreshed estimate notice | Actual account-wide monetary total and exact billing-period dates not displayed; other product sections not inspected |
| Inventory | Owner report: one existing Worker, created 26 November, fetch handler, no custom routes/domain, workers.dev-only; zero Pages; no Language Platform Worker | Current inventory reported, target project not created; existing Worker not modified |
| Access | Owner report: one accepted Super Administrator with individual MFA on; no other members or pending invitations | Individual MFA/member observation complete; actual Git/app credential scopes and account-wide MFA enforcement not reverified |
| Invocation/observability | Owner report: no invocation dataset rows and zero recorded observability events in last seven days | Dataset-scoped observations only, not proof of no static traffic or provider metadata |
| Observability configuration | Owner report: no log/trace destinations, no explicit Worker observability block, Logpush off, no tail consumers; Free normal, sample rate 1, cap 500,000,000 bytes/day | Effective default logging, actual retention and location not established; no claim that all logs disabled |

## Distinguish product facts from provider documentation

[Static asset billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) and [Worker script routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) explain that a matching asset may be served without a script invocation. Thus empty invocation results do not establish zero visits. [Observability pricing](https://developers.cloudflare.com/observability/pricing/) and [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) describe the seven-day standard retention under December 2026 pricing; this is a published plan characteristic, not actual account evidence or evidence of India-local 180-day ICT log retention. Free tier status does not prove all account activity costs zero. [Billable Usage guide](https://developers.cloudflare.com/billing/manage/billable-usage/) describes daily cost visibility. Record missing values as unknown, not zero.

## Focused remaining account checks

1. Current Month / Month to date, scroll through every product or use Download data, share sanitized actual charges and dates if shown; if no totals or rows anywhere, record that exact display/export result rather than invent a zero.
2. Existing Worker: confirm bindings by type/count, actual static assets vs script, Git connection if any, effective logs/traces settings, any available actual retention/location. Check current Web Analytics/RUM and available build quota. Do not re-query already supplied member list, subscription, payment method, invoice or inventory merely for repetition. No longer invocation trend needed for release acceptance.
3. Confirm applicable legal log scope and feasible required retention/access separately; do not alter existing observability settings to hide or destroy required records. For Language Platform, actual target configuration, repository-scoped Git integration and live endpoint verification follow the separate authorized publication procedure.
4. Retain shared support evidence and unresolved common legal/billing facts; complete final bilingual notice and rights/security acceptance, final exact source/tree and target authorization. No new gate, no account mutation, no approval inferred.

Baseline: PR #117 merged 79598da2621a6bbcb038a0ad9de991dc09088a54; [main CI 47514348843](https://github.com/Rofikali/language-platform/actions/runs/47514348843) passed 402/402 and retained exact readiness report. Public digest unchanged. Scope approved, nine gates pending; account-level sub-observations improved, not whole-gate approval. No public bytes, deployment or additional spending.
