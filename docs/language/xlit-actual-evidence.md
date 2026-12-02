# IndicXlit actual private research evidence — 2026-12-02

Owner-supplied Codespaces terminal outputs, not agent-reproduced. Last operator-reported checkout 4ad7096a7e73ece346ca1976fba9c72425ebd30a; exact checkout was not reprinted during the timed runs. Windows 11 VS Code remote Linux Codespace, Node v24.22.2, pnpm 10.32.0, ONNX Runtime Web 1.23.2, WASM one inference thread, network namespace via unshare, 120 s timeout and 512 MiB V8 heap setting (not total-memory cap). Model revision c4065f395489f928cec58ca9a1840f68589a4b9b. All five files and codec verified. Owner typed APPROVE RESEARCH; local manifest accepted; no redistribution approval.

## Provenance
Pinned Hugging Face revision API returned MIT declaration, AI4Bharat IndicXlit quantized base and Aksharantar dataset, exact registered graph LFS SHA256/size and metadata Git blob IDs. npm registry tarball integrity matched lock: sha512-T09JUtMn+CZLk3mFwqiH0lgQf+4S7+oYHHtk6uhaYAAJI95bTcKi5bOOZYwORXfS/RLZCjDDEXGWIuOCAFlEjg==. Frozen scripts-disabled install with pnpm 10.32.0; lock unchanged; audit reported no known vulnerabilities; store untouched. License inventory MIT, BSD-3-Clause, Apache-2.0, ISC. These are reported observations, not exhaustive supply-chain or legal approval. Initial pnpm 12.25.1 lock was superseded by pinned installation. Runtime lock SHA256 f570d4a11e3a93d793382cc5744b7d30556aebc5f9f869a083bda83ad1f05236.

Observed WASM SHA256 (not independently rehashed by agent):
- ort-wasm-simd-threaded.asyncify.wasm: babec0bbddb6d3082623b99b7e1391b75e0729bcca076ff8424d7753af97fada
- ort-wasm-simd-threaded.wasm: 45eaee27761ad883742a8d4b8fce1538d60ce43b51adf1726fafccc59b8c1a15
- ort-wasm-simd-threaded.jsep.wasm: ac0d8f1cfbf2732420ad78a86072b8507253c63885a61c3fd640b3055256d31d

## Observations
First smoke: load 994.328404 ms; moi 124.906620 ms -> মই; axomiya 99.426562 ms -> আসমীয়া; namaskar 130.646331 ms -> নামাস্কাৰ. Three subsequent fresh processes:

| Run | Load ms | moi ms | axomiya ms | namaskar ms | peak RSS MiB | wall s |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 987.128734 | 139.771158 | 128.426361 | 128.830966 | 323.3828125 | 2.01 |
| 2 | 1010.786760 | 108.337122 | 136.016663 | 192.542521 | 339.60546875 | 2.04 |
| 3 | 1077.603639 | 209.761497 | 217.450762 | 182.776030 | 344.81640625 | 2.28 |

Means: load 1025.173 ms; nine inference samples 160.435 ms; peak RSS 335.935 MiB. All outputs identical across runs. Provisional reference strings মই, অসমীয়া, নমস্কাৰ yield 1/3 exact matches; not a native-reviewed representative corpus. Unknown CPU vendor warning was nonfatal; cause unestablished. Peak RSS is Node process high-water mark, not browser memory or proof of a leak. GNU time unavailable; Bash time and Node resourceUsage used. No native/device/browser inference evidence.

## Decision
Accept private acquisition, runtime smoke and initial reproducibility checkpoint. No repeated owner terminal testing for already obtained evidence. Prioritize repository-side scoring, native-reviewed reference corpus, decoder investigation, sustained lifecycle and later worker integration. Normal CI uses synthetic fixtures only, never downloads weights/runtime. No deployment, paid usage, model/runtime distribution or release approval. Untracked package-lock.json remains owner-local; do not commit or delete. Preserve external files; stop Codespace when idle. New actual model experiments require an approved environment and fresh evidence; no fabricated acceptance.

## Draft quality and abstention baseline (ADR-0059)
PR #59 merged b5eb7ff5086287b4088d33f542d38f8451df4a37; CI 46857116238 candidate 143376431207 passed 218/218 and actual Chromium synthetic editor interaction, exact base 143376431747 passed. Candidate measures existing dictionary code against 61 unreviewed draft evaluation rows (3 diagnostics excluded). Exact lookup emits 8/61, all 8 match provisional labels; ranked dictionary emits 21/61 but top-1/3/5 matches remain 8/61. Code-point micro CER with missing outputs treated as empty: exact 230/258, ranked 220/258. Historical owner actual neural diagnostics scored once per unique input: 1/3 match, CER 3/16; dictionary 3/3 on same known words. This is not representative, independent held-out, native-reviewed or evidence of beam-search accuracy. Add 64-row independent native-review worksheet, never import evaluation labels as dictionary entries. No model rerun, downloads, public assets, dependencies, distribution, deployment or owner terminal testing. Exact runtime artifact access, representative quality and real browser/device evidence remain blocked.
