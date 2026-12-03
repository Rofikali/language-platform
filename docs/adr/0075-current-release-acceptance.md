# ADR-0075 — Current source-bound acceptance packet

Status: merged and CI verified; no release authorization.

PR #77 merged 0503e0f5fa643e5f56e8f88c42a7a89a852bb0b6; exact PR CI 47044483143 jobs 144040740432 and 144040740816 passed; main CI 47044616229 job 144041183633 passed. 258/258 tests; 17 canonical HTTP responses and 64,331 response bytes verified against source in local Cloudflare runtime, headers/MIME/redirect/refusal and browser offline/accessibility passed. Frozen toolchain audit 134 dependencies, zero known advisories at review time. v25 public tree 31cb685003535930d34a2c3a97123e23779101630ff1a37d541b2c4fed66e555; 18 staged files, 64776 bytes. No hosted or physical-device evidence.

Hypothesis: stale v23/v24 review references and duplicated historical notes risk reviewing the wrong asset inventory. Retain historical evidence, link a single v25 intake packet with exact source and CI manifest, native product outputs, current rights table and unresolved owner decisions. Verify historical committed asset blobs and manifest digest mechanically, independent of current asset changes. Rebuild review evidence for final exact commit. No fabricated native/device/legal approval, no deployment, no new runtime dependencies, no changes to public bytes. Both CI jobs required.

PR #78 merged 0a030689ef3199bf41ef7af227a525711fd91750; PR CI 47045371724 jobs 144043719745/144043720117 succeeded, main CI 47045511260 job 144044174908 succeeded. 259/259 tests, exact historical manifest validation, local Cloudflare asset and browser verification, 134-dependency audit zero known vulnerabilities at review time. Public tree SHA-256 31cb685003535930d34a2c3a97123e23779101630ff1a37d541b2c4fed66e555.
