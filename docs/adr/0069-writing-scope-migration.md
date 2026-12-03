# ADR-0069 — Exact historical writing-scope migration
Status: merged and CI verified; no deployment or final approval.



## Exact historical scope migration (ADR-0069)
PR #71 merged 48150c803a738661bbf78b2d7c4d662a4d40f849; initial CI 47036192071 detected two indirect research imports; repaired without dropping tests. Final PR CI 47036294029 candidate job 144013217336 passed 252/252; exact base job 144013217779 passed. Main push CI 47036443226 job 144013709564 succeeded. Cache v23->v24; 18 public assets, 64,860 bytes; largest 19,689 bytes; exact observed tree SHA-256 4f4ef7979b68257fe6cbbd7380b1deddf0f4b07b82362dce62ca5bf11bb4a362. Chromium writing-only smoke observed 30 canonical static GETs plus one denied favicon probe. Owner scope approved; independent acceptance and publication remain pending.
Candidate adds an actual Chromium transition from exact committed v23 audio-enabled bytes to the current writing-only assets using an isolated loopback fixture, no deployment. Both old clients retain their current document and generation until explicit close; new generation waits and old audio cache is purged on activation, unrelated cache preserved. Verify absent audio controls and microphone denial, offline typing and denied former audio URLs after activation. CI checkout includes history to read the immutable prior source; no dependency or public asset changes. Existing synthetic update/failure/eviction tests are retained. Physical and hosted migration remain unverified; no deployment or tag authorization.


## Hypothesis and acceptance
Existing version transition and synthetic generation checks do not alone establish that removing assets from a real historical generation works. Test actual v23 committed bytes and current writing-only assets on isolated loopback Chromium. Load historical files by immutable commit with full history in CI, never fetch or deploy from the research branch. Confirm cache inventory and waiting activation, preserve old client's synthetic edits until explicit discard, remove old cache only on activation, preserve unrelated cache, confirm new writing-only offline operation and denial of twelve removed routes. Retain original failure/eviction/update test. The test uses fake documents and does not start audio or request microphone access. Both CI jobs required.

## Limits
No production provider, physical-device or independent linguistic/privacy signoff; no deployment, tag or spending. Old installed clients can retain the old shell until they close, so communicate save/close/update and do not force activation. Rollback remains writing-only and strictly increasing cache version.

## Verified result
PR #72 merged a556874905051b1f4bf951663dc4d92ef9fe46d7; final CI 47036776702 candidate job 144014846305 passed 252/252, exact base 144014845827 passed. Main push CI 47036895486 job 144015257238 passed. Exact historical v23->v24 loopback Chromium migration passed: two old clients, waiting activation, explicit synthetic discard, old cache purged, unrelated cache preserved, 12 former audio paths 404, writing-only offline reload. Public bytes unchanged: 18 files, 64,860 bytes, tree SHA-256 4f4ef7979b68257fe6cbbd7380b1deddf0f4b07b82362dce62ca5bf11bb4a362. No production or physical-device evidence.
