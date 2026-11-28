# Database migration plan

Apply timestamped SQL in supabase/migrations in order using the Supabase migration ledger. Persist UUID identifiers, UTC timestamptz, tenant keys and indexes on referencing columns. Review RLS and explicit grants in the same migration as each table. Each tenant parent must expose a unique (workspace_id, id) key for child references.

| Wave | Schema and invariants | Verification |
|---|---|---|
| 1 · Identity | Auth-owned identity, profiles, workspaces, memberships, active-origin uniqueness, separate platform roles and append-only audit. Atomic create-workspace/owner and authorized site registration. | Apply from empty, roll back a failed transaction, repeat two-tenant tests via authenticated roles, deny anonymous writes and AAL1 admin access. |
| 2 · Scanning | Site verification, scans/jobs/pages, anonymous token hashes, findings/occurrences, usage periods/ledger/reservations, worker heartbeats. | Composite tenant FKs, unique job/request and page keys, concurrent reserve/reclaim, one refund and safe cancel. |
| 3 · Paid pilot | Invitations, plans/entitlement versions/subscriptions, signed billing receipts, groups/actions/deployments/regressions, reports, notifications, CMS revisions, support, flags and security events. | Unique webhook delivery, period and schedule slot; historical evidence preserved; last-owner, downgrade and private storage policies. |
| 4 · Remediation | Installation/repository mapping, deliveries, source mappings, fix requests, patch versions, verification runs and AI ledger. | Tenant and revision constraints; revocation and token budgets survive retry. |
| 5 · Journeys and evidence | Definitions/versions/steps, isolated ciphertext references, runs and step results, manual checks, criteria assessments, draft and published ACR versions, evidence snapshots and shares. | Rotation, scoped decryption, immutable sign-off, expiration and version reproduction. |
| 6 · Agency | Client groups/site grants and branding. Extend the same storage policies to every object. | Direct-ID isolation between clients of the same agency, revoked links denied. |

## Rollout and rollback

Rehearse on a disposable local Supabase database, then on staging from a sanitized prior snapshot. Check grants as anonymous, two tenants and a privileged operator. Generate API types after migration. Prefer additive nullable fields, deploy compatible readers, backfill by indexed batches, validate constraints, then switch writers. Contract obsolete fields in a later release after the rollback window. Avoid long table locks. Never edit an applied migration.

Capture a restorable backup and migration ledger before production changes. Revert application code to a compatible release first. Use a forward repair for data-bearing tables. Restore to a separate instance and reconcile writes if a destructive rollback is unavoidable. Confirm ownership, row counts, foreign keys and representative RLS queries before switching traffic. Do not run a local reset against a linked production project.
