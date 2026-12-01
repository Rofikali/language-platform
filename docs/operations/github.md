# GitHub operations
Owner created public Rofikali/language-platform; retain visibility. Initial commit anchors main. Work via bounded branches/PRs, static-ci only. Review exact head, all expected checks, changed files and docs before merge; no bypass. Verify main and post-merge checks. Recommend main protection/ruleset requiring static-checks with no mandatory human reviewer if owner selects this policy; confirm actual GitHub settings separately. Never assume configured. No recurring autopilot or arbitrary PR cap. Manual go ahead continues AGENTS.md.

Use pinned pnpm via Corepack; CI runs frozen install and pnpm test only. Do not add unrelated native/compiler tests until scoped WASM work requires them. See ADR-0009.
