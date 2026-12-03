# ADR-0074 — Actual local Cloudflare asset-runtime review

Status: merged and CI verified; no deployment authorization.


## Actual local Cloudflare asset-runtime review (ADR-0074)
PR #76 merged 53d54bcf3c89826296047d53482f13d60ccdbca8; PR CI 47044064817 jobs 144039343057/144039343471 and main CI 47044201058 job 144039810221 passed. 258/258 tests; frozen 134-dependency toolchain registry audit zero known advisories; Wrangler 4.169.1 dry run passed with isolated HOME; lock SHA-256 aa7dfce4a17e7fe3bc00914b1488b2a5be814913b34b66b6ea63d5df45044383. Owner confirms Free, no paid subscription, name available; no provider mutation.
Candidate runs the exact frozen Wrangler CLI with explicit local-only loopback development server and temporary home/state. Check every canonical served asset byte-for-byte against committed source, MIME, static security headers, HTML redirect, denied research and missing paths; run existing writing-only Chromium integration against that validated loopback origin with independent ephemeral browser profile. Preserve existing preview-server and research checks. Provider emulator is not a hosted service, billing, TLS, physical device, independent language or release approval. No deployment, production branch, token or public changes. Cleanup must stop local process group and delete only temporary state.

Use explicit local-only CLI with dynamic loopback port, no bindings or provider credentials, exact frozen toolchain, isolated temporary files and process group. Verify GET body bytes, intended security headers, MIME, canonical redirect and denied paths. Reuse Chromium writing smoke against validated local origin; retain research smoke on default preview path. No claim of strict raw HTTP alias refusal at hosted provider: local preview and provider routing differ. Actual hosted account and network behavior remain independent gates. Both PR CI jobs required.

## Verified result
PR #77 merged 0503e0f5fa643e5f56e8f88c42a7a89a852bb0b6; exact PR CI 47044483143 jobs 144040740432 and 144040740816 passed; main CI 47044616229 job 144041183633 passed. 258/258 tests; 17 canonical HTTP responses and 64,331 response bytes verified against source in local Cloudflare runtime, headers/MIME/redirect/refusal and browser offline/accessibility passed. Frozen toolchain audit 134 dependencies, zero known advisories at review time. v25 public tree 31cb685003535930d34a2c3a97123e23779101630ff1a37d541b2c4fed66e555; 18 staged files, 64776 bytes. No hosted or physical-device evidence.
