# Operations runbook

Use separate local, staging and production projects. Keep the web runtime on user-scoped credentials. Restrict database-owner credentials to migrations and operator commands. Store runtime secrets in the host secret manager and rotate per environment. Never log session cookies, tokens, HTML, source or journey secrets.

## Verification and recovery

Run workspace lint, typecheck, tests and build before advancing. Exercise migrations against a disposable database and restore a recent backup into an isolated destination. Compare migration versions, row counts, workspace membership and two-tenant reads, then test representative writes. Initial internal recovery targets are RPO 24 hours and RTO 8 hours. Record measured results before launch.

Monitor failures by request ID, queue age/depth, worker heartbeat, p95 duration, provider reconciliation, spend per workspace and usage by plan. Present unavailable values when a source is absent. Pause admission before overload, let leases expire or finish with bounded reconciliation, and resume after cause and capacity are verified.

## Incident response

Disable affected entry points. Isolate the worker or integration, revoke sessions/installation tokens, rotate keys and retain redacted audit records. Establish affected tenant IDs, time window, data categories and recovery point. Owner evaluates notice obligations. Restore from a verified backup or roll forward, check tenant access and document corrective actions.

## Data lifecycle

Proposed windows are 24 hours for anonymous results, 30 days for Free history and operational logs, and 12 months for paid history and audit metadata. Owner reviews retention, subprocessors and international transfers before launch. Account export and deletion require ownership confirmation, scheduled-job cancellation, subscription reconciliation, grace period, object purge and disclosed backup expiration. Only essential account/security messages are mandatory.
