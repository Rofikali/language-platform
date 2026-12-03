# Cloudflare Free through GitHub — gated release plan

> **Current release review (v25):** use [the current acceptance packet](../releases/free/current-acceptance-v25.md) for the latest exact observed asset inventory, actual local Cloudflare verification, native review and owner evidence intake. Older v23/v24 candidate counts and statuses below are historical. Review-only, not deployment authorization.

Status: NOT AUTHORIZED / NOT DEPLOYED. Owner prefers direct Git integration, not manual upload. Owner confirms Workers Free active, no paid subscriptions enabled, no existing Worker named language-platform (2026-12-03). Independent provider integration, actual billing and quotas remain unverified. No deployment approved.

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
Root wrangler.jsonc is review-only: name language-platform, assets ./public, auto-trailing-slash, not_found_handling none, no main, bindings, routes, script or paid services, workers_dev false, preview_urls false. Do not rely on noindex or disabled version URLs as an access control. ADR-0072/0073/0074 verified credentials-free frozen Wrangler 4.169.1 dry run and actual local static serving, headers, redirects, bytes and Chromium offline behavior. Actual hosted provider behavior remains unverified. ADR-0073 adopts a separately frozen, audited deployment toolchain. Frozen installation, audit and dry run passed at the observed checkpoint; repeat on final exact source. Before publication confirm actual build image and account, provenance/rights, routing/headers and rollback/stop plan.

## Future connection — DO NOT execute until final approval
The first import wizard can deploy immediately. Do not click Save and Deploy, connect an auto-deploy integration, or create a public preview now. After language/device, rights/privacy/support, security and hosting gates have actual accepted evidence, review the final endpoint config (workers_dev true for free subdomain, preview URLs false), update gate register via reviewed PR, confirm all CI and exact final commit/manifest. Owner separately approves that exact SHA and asset tree digest. Establish dedicated production/free branch at the accepted SHA, protect it and disable previews; never connect main or research branches for automatic publication. Branch creation and provider connection remain separate final actions.

Planned dashboard settings after approval:
- Cloudflare Workers & Pages > Create application > Import a repository / Connect GitHub. Grant Cloudflare access only to Rofikali/language-platform. Do not enable paid products.
- Worker name language-platform (availability/account subdomain unverified; match Wrangler name).
- Git production branch production/free, repository root, no preview builds, no version URLs, no custom domain required.
- Build command: node infra/cloudflare-git-preflight.mjs. Node 22. Official Workers Builds image documents NODE_VERSION, packageManager exact pnpm pin and SKIP_DEPENDENCY_INSTALL=1; plan to skip automatic install and use pinned, separately reviewed tooling only. Verify actual image/tool versions in build logs. No app build needed. After final approval, install the separately locked deployment toolchain using pnpm --dir infra/cloudflare-toolchain install --frozen-lockfile --ignore-scripts; repeat registry audit before credentialed use.
- Build variables LP_APPROVED_COMMIT and LP_APPROVED_TREE_SHA256 populated manually by owner only after exact final approval. WORKERS_CI_BRANCH and WORKERS_CI_COMMIT_SHA injected by provider; guard refuses if missing or mismatching. Never commit credentials. This guard must remain configured and cannot prevent a privileged external operator from bypassing it.
- Deploy command: planned (NOT AUTHORIZED TO RUN): re-run exact-source guard, then invoke ./infra/cloudflare-toolchain/node_modules/.bin/wrangler deploy --config wrangler.jsonc from repository root. Use only the verified frozen toolchain; no unpinned auto-install. Verify pin and invocation in final release plan. Do not use direct upload, Functions, runtime Worker, SPA fallback, analytics or paid APIs.
- Initial deployment is the publication action; do not proceed until authorized. Check actual free account, no paid subscriptions, logs/retention, support contact, TLS, response headers, /index.html redirect, /sw.js MIME, root bytes and offline integrity, 404 unknown/research paths, actual asset-only billing and rollback. A published endpoint is not private merely because noindex is present. Keep noindex until separately approved indexing decision.

Every later update requires accepted CI, exact new SHA/tree owner authorization and deliberate production branch promotion. Update Cloudflare approval variables for that exact source only. On failure stop and retain last accepted writing-only release; do not deploy old audio-enabled code or force cache downgrade. No deployment or account action performed by this PR.

## Official documentation reconfirmed 2026-12-03
- https://developers.cloudflare.com/workers/ci-cd/builds/build-image/ (Ubuntu 24.04, Node override, skip automatic dependency install)
- https://developers.cloudflare.com/workers/ci-cd/builds/configuration/ (provider branch/SHA variables, overridable; not an independent security boundary)
- https://developers.cloudflare.com/workers/wrangler/commands/workers/ (deploy --dry-run compiles without live deployment)
- https://github.com/cloudflare/workers-sdk/releases/tag/wrangler%404.169.1 (specific published CLI, review only; no claim of latest or fully locked graph)


## Credentials-free Wrangler configuration review (ADR-0072)
PR #74 merged 21c2ad9c1256b9b885302d3b46061261ab76db11; PR CI 47039906825 candidate 144025339310 passed 258/258, exact base 144025339580 passed; main push CI 47039996033 static-checks 144025639133 passed. Cache v24->v25, actual loopback redirect refusal and root-only precache, exact historical v23->v25 migration passed. Verified public tree SHA-256 31cb685003535930d34a2c3a97123e23779101630ff1a37d541b2c4fed66e555. No hosted verification or publication.
Candidate adds a real CLI dry run in existing static-checks (no new job): verify exact clean Git/public bytes, execute actual unapproved preflight with matching synthetic build variables and require a nonauthorization refusal, then copy only verified public files/config and pinned package metadata into an isolated temporary checkout-free directory. Execute published Wrangler 4.169.1 through pnpm 10.32.0 with explicit --dry-run and no Cloudflare credentials or telemetry; remove temporary files and recheck source. Direct CLI version pinned, transitive resolution not lockfile-bound; review-only external tool, not a production dependency or supply-chain attestation. Full transitive lock and provenance/audit acceptance remain before credentialed execution. CI must pass; no public assets, app dependencies, cache change, Cloudflare connection, deployment or production branch. Local simulator, hosted header/routing, independent acceptance and owner approval still outstanding.


## Owner account confirmation and deployment toolchain intake (ADR-0073; 2026-12-03)
The owner confirms Workers Free is active, no paid subscriptions enabled, and no existing Worker named language-platform. This is owner-reported account evidence, not independent account/API verification or deployment approval. Do not record account ID, tokens, email, payment details or screenshots in the public repo. Recheck at final authorization. GitHub integration, provider build settings, hosted behavior and rollback remain unverified; hosting gate stays PENDING. PR #75 merged 6ef2a495a6a68005b944feee5a75a96fd3dab5c8; PR CI 47041957138 both jobs passed (258/258), main push 47042082835 passed. Actual Wrangler 4.169.1 dry run succeeded without deployment. Toolchain lock intake uses a separate deployment-only manifest and pinned pnpm; no application dependencies or public asset changes. Review-only generation produces a lock candidate for inspection, not an authorized dependency graph. Before merge, replace temporary lock generation with frozen lock, audit and dry run; refuse high/critical advisories or unknown audit results. No deployment, account mutation, production branch or credentials.


Toolchain intake CI 47043579405 job 144037703646 generated 134-dependency graph but reported one high advisory in Miniflare's ws@8.21.0: GHSA-37g9-w4hg-h9qr / CVE-2026-140009 (https://github.com/advisories/GHSA-37g9-w4hg-h9qr; patched 8.23.0). No public runtime exposure claimed. Refuse that lock; constrain miniflare>ws to exact 8.23.0 in isolated toolchain, generate fresh lock and repeat registry audit. Temporarily omit candidate unpinned dry run during patched lock intake; restore frozen dry run before merging. No advisory suppression, deployment or production authorization.


Patched lock intake CI 47043824461 candidate job 144038515554 resolved 134 dependencies, registry audit status 0, no known vulnerabilities (info/low/moderate/high/critical all zero). Adopt its exact pnpm-generated lock with miniflare>ws 8.23.0. Temporary lock-generation script and job step removed before merge. Actual frozen install with scripts disabled, repeat audit and actual Wrangler CLI dry run in isolated HOME required in final CI. Only the deployment toolchain has dependencies; public assets and root runtime package remain unchanged. Audit is point-in-time known advisory evidence, not proof of absence of defects; provenance and rights review remain open. No deployment.


## Actual local Cloudflare asset-runtime review (ADR-0074)
PR #76 merged 53d54bcf3c89826296047d53482f13d60ccdbca8; PR CI 47044064817 jobs 144039343057/144039343471 and main CI 47044201058 job 144039810221 passed. 258/258 tests; frozen 134-dependency toolchain registry audit zero known advisories; Wrangler 4.169.1 dry run passed with isolated HOME; lock SHA-256 aa7dfce4a17e7fe3bc00914b1488b2a5be814913b34b66b6ea63d5df45044383. Owner confirms Free, no paid subscription, name available; no provider mutation.
Candidate runs the exact frozen Wrangler CLI with explicit local-only loopback development server and temporary home/state. Check every canonical served asset byte-for-byte against committed source, MIME, static security headers, HTML redirect, denied research and missing paths; run existing writing-only Chromium integration against that validated loopback origin with independent ephemeral browser profile. Preserve existing preview-server and research checks. Provider emulator is not a hosted service, billing, TLS, physical device, independent language or release approval. No deployment, production branch, token or public changes. Cleanup must stop local process group and delete only temporary state.
