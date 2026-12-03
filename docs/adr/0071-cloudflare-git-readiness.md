# ADR-0071 — Cloudflare Git-connected readiness
Status: merged and CI verified; not deployed, not authorized.
Owner prefers GitHub connection, not manual static upload. Use provider-recommended Workers Builds for assets only on Free; no runtime Worker or paid services. Avoid direct production from main and disable previews. Root review config disables endpoints. Guard uses exact committed bytes and provider source metadata, explicit external approved SHA/tree, and all independently approved gates. This is a configuration-dependent safeguard, not provider access control. No automatic deployment workflow or token.

Hosting compatibility issue: canonical HTML aliases may redirect; v24 integrity requests reject redirects and redundantly cached index.html. Retain physical index.html in the static inventory, precache only /, preserve redirect:error and integrity, advance v25. Test modeled 307 using actual Chromium and migration, with no hosted result claimed. Future release config and endpoint activation require independent exact-source approval. See [runbook](../operations/cloudflare-git.md).

## Verified integration
PR #74 merged 21c2ad9c1256b9b885302d3b46061261ab76db11; PR CI 47039906825 candidate 144025339310 passed 258/258, exact base 144025339580 passed; main push CI 47039996033 static-checks 144025639133 passed. Cache v24->v25, actual loopback redirect refusal and root-only precache, exact historical v23->v25 migration passed. Verified public tree SHA-256 31cb685003535930d34a2c3a97123e23779101630ff1a37d541b2c4fed66e555. No hosted verification or publication.
