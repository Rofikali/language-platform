# ADR-0082 — Exact upstream package metadata and acceptance handoff

Status: merged and CI verified; no release authorization.


## Exact upstream package metadata and acceptance handoff (ADR-0082)
PR #84 merged b2dc24ee3a90e61eb6d0001db9b141f753192394; PR CI 47050808974 jobs 144061966812/144061966358 passed, main CI 47050951215 job 144062443981 passed 276/276. Owner source-license policy recorded; supplementary conventional notice scan found no additional files across 11 packages and no reported bound truncation. Exact public tree remains 31cb685003535930d34a2c3a97123e23779101630ff1a37d541b2c4fed66e555.
Retain actual supplementary findings as historical evidence. For unresolved installed Linux deployment packages, collect exact-version public npm registry metadata over HTTPS (no auth, no redirects, bounded response/time/concurrency). Match registry identity, declared license and SHA-512 integrity against the exact installed identity and frozen lock. Record safe upstream repository/directory/gitHead leads if available; distinguish missing evidence, mismatches and metadata matches. This is not upstream license-text inspection, complete provenance, legal clearance or redistribution approval. Registry failures remain explicit unresolved evidence, never inferred as clearance; security audit remains fail-closed. No application/deployment dependency version or public asset changes. Consolidate remaining owner and reviewer decisions in a single handoff. Do not solicit repeat confirmations, create routine PRs solely for activity, expose private contact data or deploy to obtain evidence. No release authorization.

Constrain lock interpretation to the observed pnpm v9 packages section and exact identity plus SHA-512 resolution line; unsupported shapes remain unresolved. Never follow repository URLs or download package archives in this automated lead collection. Record metadata-only evidence; independent upstream source and notice obligations remain separate. Both CI jobs required.

PR #85 merged e96fb511563ff8df1db4691d177ad88c3f6d9c48; PR CI 47051611096 jobs 144064668885/144064669241 passed; main CI 47051754472 job 144065165547 passed 279/279. Registry identities, declared licenses and locked SHA-512 integrity matched for 11/11 outstanding packages; 6 report source gitHead. Public tree unchanged 31cb685003535930d34a2c3a97123e23779101630ff1a37d541b2c4fed66e555.
