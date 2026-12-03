# ADR-0066 — Page network evidence
Status: merged and CI verified; no release authorization.

## Hypothesis
The existing external-origin-only smoke can miss same-origin query or request-body transmission. Strict request metadata classification should detect these regressions in observed page HTTP(S) events without retaining payloads or URLs.

## Decision
Use the existing canonical static HTTP registry, exact loopback origin and canonical URL, GET only, no body metadata. Aggregate classifier outcomes and require at least one static GET with zero violations. A canonical body-free GET to the exact conventional /favicon.ico path is separately classified, not admitted as a static asset; HTTP smoke independently requires denial (404). Ignore non-HTTP events explicitly. No change to runtime/network policy, permissions or cache. This is independent test evidence, not a new security boundary.

## Acceptance
Unit cases cover all registered paths, unlisted and external paths, query/fragment/credentials, methods, body flags and malformed/non-HTTP events. Run the existing real Chromium synthetic browser suite and both required CI jobs. Keep baseline exact. No personal documents or recording data. Record actual outcomes after checks, not before.

## Limits and rollback
Page-target CDP observations do not prove worker, service worker, browser/OS, DNS, WebSocket or physical-device privacy. Runtime source review and separate hosted and physical network verification remain required. Revert only this test/docs change if incompatible, with a reviewed reason; never silently weaken a failing assertion. No deployment, model distribution or spend.

Initial PR #68 run 47033488778: exact baseline passed, candidate unit suite 244/244 passed, Chromium page observation failed with one unlisted-path classification. Hypothesis: conventional browser favicon probe because the HTML has no explicit icon link. Same-PR candidate correction distinguishes only exact canonical body-free GET /favicon.ico, independently tests HTTP 404 and all rejection conditions, and reports the observed probe count. No general allowlist expansion or bypass; unknown requests still fail. PR #68 merged 7dd6907e25b3943ace968a18afb02a7dd13e2927; final CI 47033692951 candidate 144004515083 passed 245/245, exact baseline 144004515534 passed. Chromium observed 50 canonical static GETs and one conventional favicon probe, no other classified HTTP violation. HTTP smoke confirmed the favicon is denied (404). Main push CI 47033806164 static-checks succeeded; baseline intentionally skipped on push. Cache v23 unchanged. No public assets or release authorization changed.
