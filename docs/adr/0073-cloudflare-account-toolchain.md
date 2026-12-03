# ADR-0073 — Owner account confirmation and deployment toolchain

Status: lock intake candidate; no deployment authorization.


## Owner account confirmation and deployment toolchain intake (ADR-0073; 2026-12-03)
The owner confirms Workers Free is active, no paid subscriptions enabled, and no existing Worker named language-platform. This is owner-reported account evidence, not independent account/API verification or deployment approval. Do not record account ID, tokens, email, payment details or screenshots in the public repo. Recheck at final authorization. GitHub integration, provider build settings, hosted behavior and rollback remain unverified; hosting gate stays PENDING. PR #75 merged 6ef2a495a6a68005b944feee5a75a96fd3dab5c8; PR CI 47041957138 both jobs passed (258/258), main push 47042082835 passed. Actual Wrangler 4.169.1 dry run succeeded without deployment. Toolchain lock intake uses a separate deployment-only manifest and pinned pnpm; no application dependencies or public asset changes. Review-only generation produces a lock candidate for inspection, not an authorized dependency graph. Before merge, replace temporary lock generation with frozen lock, audit and dry run; refuse high/critical advisories or unknown audit results. No deployment, account mutation, production branch or credentials.

Use the separated exact Wrangler manifest; obtain generated lock and audit metadata from CI. Do not merge temporary generation, do not install application dependencies. Replace with frozen lock and credentials-free review before merge. No private account details in source. Hosting approval requires actual independently accepted evidence; the owner confirmation alone does not complete it.


Toolchain intake CI 47043579405 job 144037703646 generated 134-dependency graph but reported one high advisory in Miniflare's ws@8.21.0: GHSA-37g9-w4hg-h9qr / CVE-2026-140009 (https://github.com/advisories/GHSA-37g9-w4hg-h9qr; patched 8.23.0). No public runtime exposure claimed. Refuse that lock; constrain miniflare>ws to exact 8.23.0 in isolated toolchain, generate fresh lock and repeat registry audit. Temporarily omit candidate unpinned dry run during patched lock intake; restore frozen dry run before merging. No advisory suppression, deployment or production authorization.


Patched lock intake CI 47043824461 candidate job 144038515554 resolved 134 dependencies, registry audit status 0, no known vulnerabilities (info/low/moderate/high/critical all zero). Adopt its exact pnpm-generated lock with miniflare>ws 8.23.0. Temporary lock-generation script and job step removed before merge. Actual frozen install with scripts disabled, repeat audit and actual Wrangler CLI dry run in isolated HOME required in final CI. Only the deployment toolchain has dependencies; public assets and root runtime package remain unchanged. Audit is point-in-time known advisory evidence, not proof of absence of defects; provenance and rights review remain open. No deployment.
