# ADR-0072 — Credentials-free Wrangler configuration review

Status: merged and CI verified; no publication authorization.

Hypothesis: pure JSON guard and modeled redirects cannot demonstrate that the provider CLI accepts the configuration. Run the actual published Wrangler CLI in a disposable directory with no Cloudflare credentials and explicit --dry-run. Independently execute the existing preflight against exact source and matching synthetic approval identifiers; it must still refuse on the current unapproved register. Verify source before and after. Reuse existing static-checks, no deployment job. The direct tool pin is 4.169.1; transitive dependencies are not frozen by pnpm dlx. This is isolated review evidence only; lock/audit production tooling before using credentials. No runtime dependency or public/cache change. A successful CLI dry run is not proof of actual hosted behavior, billing, accessibility, language, privacy or rights. Do not upload, create a Cloudflare project, production branch or release tag. Both CI jobs required.

PR #75 merged; CI 47041957138 and main CI 47042082835 succeeded; actual Wrangler 4.169.1 dry run, actual preflight refusal and unchanged source verified. Transitive lock intake follows ADR-0073.
