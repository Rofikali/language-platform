# ADR-0067 — Canonical local preview HTTP admission
Status: merged and verified, no production release approval.

## Hypothesis
The development server currently normalizes request targets through URL.pathname and ignores method/body framing. Strict raw target matching and method/body admission should prevent the test environment from accepting aliases or requests outside the intended static contract.

## Decision
Admit only raw registered GET targets without request bodies. Explicit Content-Length: 0 is allowed; Transfer-Encoding and other Content-Length values fail. Reject unsupported methods 405, bodies 400, noncanonical/unlisted targets 404, Expect requests 417 without automatic 100 Continue. Refuse using fixed no-store text and connection close, without echo or application reading of body. Node's HTTP parser still handles malformed wire syntax. No CDN or service worker policy change.

## Acceptance
Independent pure policy tests and actual loopback HTTP smoke must pass. Raw node:http tests avoid normalization by fetch; verify noncanonical paths, methods, body framing, expectations, 404 favicon, exact static assets and subsequent recovery. Existing Chromium and offline suite plus exact-base CI required. No public asset or version bump.

## Limitations and rollback
Local development server only; request denial does not prevent bytes from arriving at the transport, does not prove production hosting privacy or full HTTP protocol security, and does not authorize deployment. Revert scoped server/policy/test/docs change if needed after reviewed failure; no weakening tests silently.

## Verified integration
PR #69 merged 66158f11566e977abb5e047d40666d9477a30b7f; PR CI 47034759151 candidate job 144008057944 passed 249/249, exact base job 144008058444 passed; raw HTTP refusal/recovery and Chromium 50 static GETs plus one denied favicon probe passed; cache v23 unchanged. Main push CI 47034868726 static-checks job 144008423800 succeeded. No public assets or runtime hosting change.
