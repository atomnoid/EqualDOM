# System architecture

The Next.js App Router serves public pages and a private application. Authenticated routes validate the session with Supabase Auth. A per-request client sends the user's access token to PostgREST. PostgreSQL policies and transactional functions authorize access even for direct API calls. Platform routes use a separate namespace, platform membership and a verified MFA claim. Keep service credentials out of web request paths.

| Boundary | Owns | Permitted communication |
|---|---|---|
| Browser | Inputs and accessible presentation | Same-origin forms or validated APIs. Supabase session established through server callback. |
| Web | Input validation, redirects, error mapping, private/no-store responses | User-scoped database and Auth calls. No browser jobs. |
| Postgres | Membership, evidence, plan versions, usage, leases, audit | Tenant RLS and composite keys. Privileged tables use a private schema and narrowly granted functions. |
| Worker control plane (Phase 2) | Lease, heartbeat, per-job policy and quota reconciliation | Restricted database RPCs. Pass bounded job parameters to a disposable browser. |
| Browser sandbox (Phase 2) | Accessibility evaluation | Controlled egress only. No database credentials, host mounts, inbound listener or access to internal services. |
| Provider adapters | Billing events, notifications, GitHub, AI and KMS in their phases | Scoped keys, idempotent receipts, verified signatures, minimal disclosed data. |
| Storage | Private tenant exports and opt-in evidence | Membership checks followed by short-lived signed access. |

## Decisions

1. **ADR-001 · Use the specified stack.** Start with a pnpm TypeScript workspace, Next.js/Tailwind, Supabase Auth and relational constraints. Separate web, worker, scanner, shared policy, DB and UI ownership. Native controls first, accessible Radix primitives for complex controls.
2. **ADR-002 · Put tenancy in PostgreSQL.** A workspace slug locates a resource. Authenticated identity, active membership and role determine access. Serialize changes to limited resources on the workspace row. Do not derive privileges from client metadata. Choose transactional RPCs for multi-row writes.
3. **ADR-003 · Defer infrastructure with measurable triggers.** A leased Postgres queue and one isolated worker are the starting design. Benchmark 1–2 jobs on controlled fixtures before choosing concurrency. Scale against queue age, CPU, memory, egress and cost per completed page. Enforce global daily spend and workspace caps before accepting work.
4. **ADR-004 · Keep plan, entitlement and availability distinct.** A centrally versioned policy describes purchased rights. Each mutation checks workspace state, role, feature phase and quota. Recheck before job execution. Billing activation depends on reconciled signed events.
5. **ADR-005 · Treat evidence as scoped and historical.** Persist engine, config, viewport, authorization state and coverage. A failed or skipped page is unknown. Only a successful comparable retest resolves a finding. Validate source revision and human approval before PR creation. Retain immutable signed ACR revisions.
6. **ADR-006 · Separate platform administration.** An operator bootstraps the first role using a restricted deployment session with an audit entry. Require AAL2 on each privileged read and write. Future sensitive actions require fresh step-up, a reason and a redacted audit record.
7. **ADR-007 · Keep development independent of commercial services.** Local Supabase and test email are the development path. Web and worker deploy separately. Choose commercially eligible hosting, India-eligible merchant of record and KMS after owner review. Track provider fees, AI tokens, retries and storage per plan.

See [MIGRATIONS.md](MIGRATIONS.md), [ENTITLEMENTS.md](ENTITLEMENTS.md) and [THREAT_MODEL.md](THREAT_MODEL.md).
