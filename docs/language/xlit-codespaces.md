# Codespaces — Job 1 model acquisition runbook

Status: historical operator procedure; acquisition and private inference completed on owner evidence (ADR-0043). No agent-direct Codespace execution. This is temporary cloud Linux research, not production hosting, deployment or actual inference.

## Cost boundary
Use a personal-account Codespace only within the owner's remaining included usage, preferably the smallest available 2-core machine. GitHub Free personal allowance documented on 2026-12-02: 120 core-hours and 15 GB-month; a 2-core machine consumes 2 core-hours per active hour (up to 60 active hours if allowance unused). Actual account allowance, storage and budgets must be checked by the owner before creation. No paid usage authorized; stop if quota/budget is insufficient. Stopping saves compute, not storage; delete the temporary Codespace only after preserving reviewed evidence and any user-owned files needed, and with owner confirmation. No secret upload, port forwarding, prebuild or new service required.
References: https://docs.github.com/en/billing/concepts/product-billing/github-codespaces ; https://docs.github.com/en/codespaces/troubleshooting/troubleshooting-included-usage ; https://docs.github.com/en/codespaces/developing-in-a-codespace/stopping-and-starting-a-codespace .

## Create and check
Open https://github.com/Rofikali/language-platform, Code > Codespaces, create on main (or https://github.com/codespaces/new, select repository/main/2-core). Open integrated Bash terminal. On a new clean checkout:
```bash
cd /workspaces/language-platform
git status --short
git switch main
git pull --ff-only origin main
git rev-parse HEAD
node --version
```
If status is not clean, stop and preserve existing work; do not reset or discard. Require Node 22 or newer. Direct Node entrypoints below are exactly the package.json script targets and avoid installing pnpm or any dependency for Job 1; if Node is older, use the Codespace's available Node version manager to select 22, or report the blocker. Optional pinned pnpm 10.32.0 commands are documented in xlit-local-research.md.

## Acquire outside repository
```bash
umask 077
mkdir -p -m 700 "$HOME/lp-model-review"
node research/xlit/acquire-local.mjs "$HOME/lp-model-review"
```
This creates a private uniquely named xlit-review-* subdirectory; download only the immutable revision c4065f395489f928cec58ca9a1840f68589a4b9b, verifies identities and codec before graphs, then writes manifest.observed.json only on complete acquisition. Exit nonzero is incomplete. Do not rerun repeatedly if DNS/CDN blocked; report the exact error without signed redirect URLs or credentials. No runtime is installed or executed. No graph in repo, public, Git history, GitHub release or CI.

## Inspect the exact result
Use the actual directory printed on success, not the parent directory or a guessed path:
```bash
read -r -p 'Paste the exact bundle directory printed above: ' BUNDLE
node research/xlit/inspect-local.mjs "$BUNDLE"
git status --short
```
If files already exist from manual downloads, use an external directory holding the exact five names, not a directory in the repo. Inspect it directly with the same command; no need to download again. Transfer from local PC only through an owner-controlled file transfer to an external directory (for example the VS Code desktop Codespaces remote session opened on the external directory); never commit to transfer. The previous chat's download checklist is not evidence of actual bytes. Keep source files immutable. If a Codespace rebuild/delete removes external data, reacquire from the immutable source; do not assume this is durable storage.

## Return evidence and stop
Paste only the JSON inspection output (checks, sizes, digests, codecStatus, complete) or the exact non-sensitive error, and git status. Complete=true means the five bytes passed the registered checks, not licensing, runtime acceptance or production approval. No automatic copy/rename of observed manifest to manifest.json; independent provenance/rights review remains required. Job 2 is separate. Stop Codespace using command palette Codespaces: Stop Codespace or https://github.com/codespaces; storage can continue consuming allowance. Retain needed external files and evidence before deleting. No spend, unattended automation or deployment authorized.

## Historical owner evidence (ADR-0042)
Owner-provided Codespaces acquisition and subsequent independent read-only inspection output, source 4ad7096a7e73ece346ca1976fba9c72425ebd30a, Node v24.22.2, reports all five VERIFIED, codecStatus VERIFIED, complete true; total 14,408,372 bytes. Target vocabulary 5,680 bytes, SHA256 8e966333b4891626f8f0d896fb4a2eca54a26d2c8db761add038c64b20efeae8, existing Git blob pin retained. Other four sizes/hashes match register. No agent-direct access to external directory, no approved manifest, no inference. Untracked package-lock.json reported; preserve, do not commit or delete automatically.
Do not repeat successful acquisition. Keep the bundle outside repository; do not commit the untracked npm lock. Continue with [external runtime review](xlit-runtime-review.md) and preserve the separate approval gates.

## Superseding checkpoint
See [actual evidence](xlit-actual-evidence.md). No additional owner terminal test required for accepted runs; preserve external directories and stop idle Codespace. New actual experiments remain separately gated.
