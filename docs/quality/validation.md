# Validation log
Prior local starter package: eight unit tests and static guard passed; browser navigation blocked by environment. That is not evidence for this adapted remote commit. Remote exact-revision CI, manual browser tests and real speech recognition remain to be verified. Record commit, device/browser, commands, results and blockers without invented passes.

Foundation PR #1: remote static-ci run 46621320401 completed successfully for 7858e766dfb1ff8ffa370d9988d2ba4006f2d7a5, merged at 9b0463770937399fd319f49241114bc6d7314696. No production browser/microphone evidence. pnpm migration exact-revision CI and WASM benchmark pending; no WASM acceleration shipped.

PR #2: CI run 46622382625 passed pinned pnpm, frozen install, tests and lockfile; merged 74808fb14d64617e46e1dff0ea905bc907d57e20. Workspace batch: exact CI, benchmark and browser pending at authoring. No production model/WASM/deployment.

PR #3: head 7cffc5b34971d49a36f9920a3adccbc82018f049; static-ci run 46623674718 job 142559687130 passed 15/15 tests, 8 static assets and lockfile. Node synthetic PCM 16384 samples on Intel Xeon 6975P-C: module 104 bytes, memory 65536 bytes, cold compile 0.199330 ms; JS p50 0.348449 ms / p95 0.554384 ms; WASM p50 0.205489 ms / p95 0.230851 ms including copy/validation. Median ratio about 1.70 on this run only. Merged e4c8d33e33e7d315ced0df3b09f9ed58f7c3cde9. No production WASM or real device speech result. Candidate/HTTP change requires separate CI evidence.

PR #4: CI 46624111978 succeeded for 9776e754faf6cd597d29cb60248af1955bc57098; merged d26e14a9957d28cd5c0eb45150eb52b61b9f2605. HTTP smoke and review-only staging passed; no browser proof. Offline/model intake batch requires new CI and real browser evidence. No model weights or production deployment.

PR #5: exact head a9844dd6817561e0ac22c4bbff2f5c1e17ae8212 CI 46625017036 passed static, HTTP, WASM and review-only staging; merged a5dbfa7fa19f70d4cc2b57ed961bb851bd0b85a2. Browser integration and local model verification change pending exact CI. Advertised hashes are not downloaded file measurements.

PR #6: CI 46625517656 passed 20/20 tests, 13 assets, HTTP, Chromium 158.0.8127.36 typing, offline activation/reload/removal, synthetic cache privacy and no external page HTTP requests, WASM research and candidate staging; merged c4909030705b4f2a5b318efa92ae3cd35d2b96a1. Candidate hash 8f76ee75f166951d668537a61524ac6353a5814e54decc9870d088cd609cdf3a (PR CI revision only). ADR-0014 research requires separate CI; no real model, mobile, microphone or production proof.

PR #7 merged d32181fe9113585ac9331f41beacd7af0aea544a; CI 46638084124 succeeded on 98a039c7fc9f4dfeff43e7b0c3b2f7e89901251b including unit, HTTP, Chromium, benchmark and candidate checks. Injected sessions only. Audio runtime batch pending exact CI. Registry DNS and pinned upstream config retrieval unavailable in review environment; no actual ONNX execution.

PR #8: exact head 02be81976f26a69104dc4510af768848e5b35d0f, CI 46638624513 passed 29/29 tests, 18 assets, actual offline Chromium WASM, HTTP and candidate. Merged 678b9adbb34ba108f8d56f2acba6e4bc51819d90. ADR-0016 registry and governance candidate requires new CI; no production proof.

PR #9 exact head 2a60884815149b3c7bea53cc3bcff1cea7ca5580 CI 46640006036 passed 32/32, 19 assets, browser/HTTP/WASM/candidate; merged e42015f0b451885c2870c66d343d4b0776b4aba9. All 19 changed blob SHAs match. Connector lists PR events only. Independent diagnostic PR #10 run 46642036930 job 142623393974 checked out and asserted exact merged SHA, passed full suite, candidate hash 87bf8843c139f395acd8e598ab42c6ef9a48f8d85aba0d79d6c0ad567929ed38; diagnostic closed unmerged. No claim of push-triggered CI. ADR-0017 candidate pending new exact CI.

PR #11 head 3112af67aca6a4f54226ed26c25f8ebe410dd975, CI 46642558812 passed 39/39, 20 assets, HTTP, browser, WASM, candidate; merged 3cd89733db0a941b0fc16c635c56efb5f42437ac. Diagnostic #12 exact merged-source job 142626184992/run 46642835292 passed full suite; tree SHA-256 3b440670ca21243fa6d03fb52326947ce7d63957c85d1745af149f22a6c17760; closed unmerged. No direct push-run claim. ADR-0018 new tests pending exact CI.

PR #13 head 6c35d34ca329c4d0e239c207ae27cb616bc77c16 CI 46643974854 passed 46/46, expanded browser recovery, 20 assets, full static gates. Merged 6f8eaf8a5e3047103fa1c03bdaab6d95e3ceec3c. Diagnostic #14 exact-main job 142630971585/run 46644196355 passed; normal diagnostic also passed and closed unmerged. Candidate tree hash unchanged 3b440670ca21243fa6d03fb52326947ce7d63957c85d1745af149f22a6c17760. ADR-0019 candidate requires new CI; upstream pinned files and registry unresolved in review environment. No actual inference evidence.
