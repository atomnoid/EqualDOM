# Threat model

Assets include tenant membership, billing rights, private evidence, source snippets, test credentials and administrative authority. Actors include anonymous visitors, authenticated members of another tenant, compromised operators, hostile pages, malicious repositories and replayed provider events.

| Boundary and failure | Control | Verification / release gate |
|---|---|---|
| Customer guesses another tenant identifier | User-scoped token, active membership RLS, composite tenant references, restricted function grants and fixed search paths | Exercise positive access and direct SQL/API denial using two users and workspaces. |
| Browser forges writes, roles or return URL | Same-origin mutations, fixed callback destination, server-side identity, no role from profile metadata, secure session cookies | Foreign origin, invalid callback, revoked session, privileged direct RPC. |
| Workspace owner reaches platform records | Private role tables, MFA AAL2 and database gate on each operator operation; first assignment via audited deployment command | AAL1 operator and AAL2 customer denied; permission-specific results only. |
| Duplicate work consumes resources or bypasses plan | Atomic reserve-before-enqueue, idempotency keys, execution recheck, global and tenant spend limits | Quota races, retry/refund replay and mid-queue downgrade. |
| URL or subresource reaches an internal service | Only verified origins for crawl; classify every resolved address, enforce IP/port at connection via proxy/firewall across redirects, DNS changes and subresources. Disable direct egress. | Independent infrastructure test in Phase 2. Site registration stores an origin without fetching. |
| Worker or preview runner leaks customer data | Disposable non-root sandbox, no secrets/mounts, controlled egress, bounded CPU/memory/time and cancellation | Verify isolation, exhaustion recovery and shutdown before enabling real scans. |
| Hostile DOM or repository affects AI actions | Sanitize evidence, tenant-scoped caching, explicit consent and source allowlist, validated diff and base SHA, isolated tests, reviewer approves PR | Prompt-injection, stale revision, revoked installation and failed verification tests. |
| Journey credentials escape | Envelope encryption under KMS, tenant/flow-bound associated data, just-in-time broker, redaction, destroy browser session | Rotate and revoke keys, test cross-tenant and logging boundaries before accepting credentials. |
| Private artifacts become public | Private storage, audience-scoped expiring tokens, hashes at rest, revoke shares, exclude private pages from indexes and caches | Expired link, customer/client isolation and cache-header tests. |
| Billing replay or spoofed payment | Signed raw body, unique provider deliveries, authoritative state reconciliation and hosted checkout | Replay, reordered delivery and sandbox refund/cancel. |
| Operations leaks or erases evidence | Append-only minimal audit, request ID, reason, restricted grants, secrets excluded from logs, backups | Role/grant review, restore drill, retention and breach-response rehearsal. |

## Residual risk

Automated detection has limited coverage. A partial scan, missing human evidence or an unverified patch cannot establish conformance. DNS policy, KMS, payment signatures and runner isolation need independent verification in their delivery phases. Operator access to the database remains a privileged trust boundary. Enforce provider MFA, separated credentials, access review and tested restoration before launch.
