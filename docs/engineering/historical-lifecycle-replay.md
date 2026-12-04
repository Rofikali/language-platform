# ENG-06 historical lifecycle replay

Actual connector-observed PR #101 failed candidate 7cbd901b9915909c88a95cb8ee2f91e9ad4e243c (run 47119095796, 322/327), repaired candidate e10cb0c36ffbdeffad2eba7c920219f1ad755bfd (run 47119467931, 327/327), merged main 68f0515cf475d94d978f3b90887b78a604a10da0 (push 47119722945, 327/327). Exact candidate/merge parents and trees verified, all relevant workflow blob identities pinned. The fixture reconstructs only needed GitHub metadata fields and five seven-line checkout assertion excerpts from observed values; job steps unrelated to checkout omitted, skipped push job remains empty. Observed current main 619947fade9eec07e7ca953a9f397eba4bebaf05 is historical and different from the merged PR revision. No credentials, signed URLs or full logs retained.

Run explicitly from an authorized Linux checkout with existing GitHub authentication:

```bash
node infra/engineering/collect-lifecycle-cli.mjs 101 47119095796 1 7cbd901b9915909c88a95cb8ee2f91e9ad4e243c 47119467931 1 e10cb0c36ffbdeffad2eba7c920219f1ad755bfd 47119722945 1
```

Exit 0: historical GitHub evidence review only; exit 2: reconcile/refusal; exit 1: argument/setup failure. No persistence, agent invocation, Git mutation, new credentials or paid service. The offline regression replay exercises actual observed historical response fields through the collector; it is not a live test of the CLI transport. Historical data may expire or be rerun, and then must refuse. ENG-06 still requires actual ENG-05 acceptance and independently verified sessions, review and intervention evidence. No fabricated failure or acceptance.

## Prior root checkpoint (verbatim; historical)

# Engineering operating contract

## Historical evidence compatibility (ADR-0108)
ADR-0108: historical collector now matches actual pinned push workflow job set (static-checks success and verify-merged-source skipped with zero steps), validates both identities but evaluates checkout only for executed static job; PRs still require both executed jobs. Receipt admission refuses duplicate run IDs before persisting a new objective. Independent preparatory compatibility fix; no acceptance promotion, live Codex, spend, schedule or release.

## Current engineering checkpoint (ADR-0107)
#110 merged 22eadf886656d3436c53436c6df2703dc9615e0e; main CI 47300723155 passed. ENG-04 accepted, ENG-05 live Codex deferred. [Combined foundation](docs/engineering/final-independent-batch.md): historical evidence, workspace separation, quota refusal and reported receipts. No acceptance bypass, actual dispatch, spend, schedule or release. Earlier checkpoints historical.

