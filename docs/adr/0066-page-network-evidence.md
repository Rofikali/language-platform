# ADR-0066 — Page network evidence
Status: candidate for CI and review; no release authorization.

## Hypothesis
The existing external-origin-only smoke can miss same-origin query or request-body transmission. Strict request metadata classification should detect these regressions in observed page HTTP(S) events without retaining payloads or URLs.

## Decision
Use the existing canonical static HTTP registry, exact loopback origin and canonical URL, GET only, no body metadata. Aggregate classifier outcomes and require at least one static GET with zero violations. Ignore non-HTTP events explicitly. No change to runtime/network policy, permissions or cache. This is independent test evidence, not a new security boundary.

## Acceptance
Unit cases cover all registered paths, unlisted and external paths, query/fragment/credentials, methods, body flags and malformed/non-HTTP events. Run the existing real Chromium synthetic browser suite and both required CI jobs. Keep baseline exact. No personal documents or recording data. Record actual outcomes after checks, not before.

## Limits and rollback
Page-target CDP observations do not prove worker, service worker, browser/OS, DNS, WebSocket or physical-device privacy. Runtime source review and separate hosted and physical network verification remain required. Revert only this test/docs change if incompatible, with a reviewed reason; never silently weaken a failing assertion. No deployment, model distribution or spend.
