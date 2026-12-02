# Codespaces — historical Job 2 runtime review preparation
Completed on owner evidence; see [actual evidence](xlit-actual-evidence.md). The steps below are retained for future approved environments, not a request to rerun.
Prerequisite: owner supplied successful five-file inspection (ADR-0042); no need to download again. Technical acquisition complete. Independent rights and approval still required before inference. Original code/model MIT and converter same terms; preserve notices and assess provenance and dependency rights. No production distribution. 
Use separate private external directory, no install into application repository. Check remaining free quota. Keep untracked application package-lock.json untouched and never commit it.
```bash
cd /workspaces/language-platform
git pull --ff-only origin main
pnpm --version
```
Require pinned pnpm 10.32.0. If missing or different, report actual version; do not globally install or change repo configuration without review.
```bash
umask 077
RUNTIME="$(mktemp -d "$HOME/lp-runtime-review.XXXXXX")"
printf '%s\n' "$RUNTIME"
cd "$RUNTIME"
printf '%s\n' '{"name":"lp-xlit-runtime-review","version":"0.0.0","private":true,"packageManager":"pnpm@10.32.0","dependencies":{"onnxruntime-web":"1.23.2"}}' > package.json
pnpm view onnxruntime-web@1.23.2 version license dependencies dist.integrity --json
pnpm install --lockfile-only --ignore-scripts
```
Only after lock generation succeeds:
```bash
sha256sum pnpm-lock.yaml
cat pnpm-lock.yaml
pnpm audit --json
printf 'audit exit=%s\n' "$?"
```
Return package metadata, lock and audit output (no tokens, private URLs or credentials). Audit failure or unavailable service is not PASS. Lock generation may fetch metadata; no runtime package execution or application dependency installation intended. Review exact registry provenance, package integrity and transitive licenses/advisories; evaluation pin 1.23.2 is not current latest or security endorsement. After review, separate scripts-disabled frozen install and package/WASM digest checks, external network/resource isolation, explicit model manifest approval and actual fixed-word smoke. Do not run inference yet. No automatic approval of manifest.observed.json. Stop Codespace if not actively using it; storage allowance remains.

## Actual Xlit research baseline (ADR-0043)
Owner-provided actual offline WASM smoke and three fresh-process runs accepted as private research evidence, not agent reproduction or production readiness. See docs/language/xlit-actual-evidence.md. Mean load 1025.173 ms, mean word latency 160.435 ms, mean peak RSS 335.935 MiB; identical outputs but only 1/3 provisional exact matches. No repeat owner terminal testing of accepted checkpoint. Repository-side bounded exact Unicode code-point scoring with up to five references/candidates; no silent normalization, synthetic tests are not native-reviewed accuracy. New actual execution, browser/device and redistribution gates remain separate. Keep public assets, dependencies and CI download policy unchanged.
