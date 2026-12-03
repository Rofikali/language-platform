# Cloudflare Free through GitHub — gated release plan

Status: NOT AUTHORIZED / NOT DEPLOYED. Owner prefers direct Git integration, not manual upload. Logged-in Cloudflare account reported by owner; subscription, billing, integration and quotas not independently verified.

## Provider selection (official docs checked 2026-12-03)
Workers Builds is Cloudflare's recommended Git-connected path for new projects. Assets-only requests and storage are free; Free build minutes 3,000/month and 20,000 assets per version, maximum single asset 25 MiB. Actual account terms/limits must be checked. Pages Git integration remains an alternative, but may have different routing/fallback and quota behavior; not the selected candidate. Sources:
- https://developers.cloudflare.com/workers/ci-cd/builds/
- https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/
- https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/
- https://developers.cloudflare.com/workers/static-assets/headers/
- https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/
- https://developers.cloudflare.com/workers/ci-cd/builds/configuration/

## Prepare now (no Cloudflare actions)
Root wrangler.jsonc is review-only: name language-platform, assets ./public, auto-trailing-slash, not_found_handling none, no main, bindings, routes, script or paid services, workers_dev false, preview_urls false. Do not rely on noindex or disabled version URLs as an access control. No actual Wrangler runtime/schema or provider dry run performed yet; before publication pin and verify the deployment tooling, confirm provider build image, and test routing/headers on a separately approved environment or at authorized publication with explicit rollback/stop plan.

## Future connection — DO NOT execute until final approval
The first import wizard can deploy immediately. Do not click Save and Deploy, connect an auto-deploy integration, or create a public preview now. After language/device, rights/privacy/support, security and hosting gates have actual accepted evidence, review the final endpoint config (workers_dev true for free subdomain, preview URLs false), update gate register via reviewed PR, confirm all CI and exact final commit/manifest. Owner separately approves that exact SHA and asset tree digest. Establish dedicated production/free branch at the accepted SHA, protect it and disable previews; never connect main or research branches for automatic publication. Branch creation and provider connection remain separate final actions.

Planned dashboard settings after approval:
- Cloudflare Workers & Pages > Create application > Import a repository / Connect GitHub. Grant Cloudflare access only to Rofikali/language-platform. Do not enable paid products.
- Worker name language-platform (availability/account subdomain unverified; match Wrangler name).
- Git production branch production/free, repository root, no preview builds, no version URLs, no custom domain required.
- Build command: node infra/cloudflare-git-preflight.mjs. Node 22. Verify build environment and dependency-install controls before use. No app build needed.
- Build variables LP_APPROVED_COMMIT and LP_APPROVED_TREE_SHA256 populated manually by owner only after exact final approval. WORKERS_CI_BRANCH and WORKERS_CI_COMMIT_SHA injected by provider; guard refuses if missing or mismatching. Never commit credentials. This guard must remain configured and cannot prevent a privileged external operator from bypassing it.
- Deploy command: use separately reviewed pinned Wrangler CLI with the root configuration; no unpinned auto-install/command authorized now. Verify pin and invocation in final release plan. Do not use direct upload, Functions, runtime Worker, SPA fallback, analytics or paid APIs.
- Initial deployment is the publication action; do not proceed until authorized. Check actual free account, no paid subscriptions, logs/retention, support contact, TLS, response headers, /index.html redirect, /sw.js MIME, root bytes and offline integrity, 404 unknown/research paths, actual asset-only billing and rollback. A published endpoint is not private merely because noindex is present. Keep noindex until separately approved indexing decision.

Every later update requires accepted CI, exact new SHA/tree owner authorization and deliberate production branch promotion. Update Cloudflare approval variables for that exact source only. On failure stop and retain last accepted writing-only release; do not deploy old audio-enabled code or force cache downgrade. No deployment or account action performed by this PR.
