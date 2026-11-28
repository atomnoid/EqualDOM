# Workspace entitlements · version 1

USD per workspace per month. Limits apply to a billing period. Seat, journey and ACR allowances are proposed values in specification section 6.

| Resource | Free | Developer | Business | Agency |
|---|---:|---:|---:|---:|
| Price (USD) | 0 | 19 | 49 | 99 |
| Active websites | 1 | 3 | 10 | 30 |
| Attempted page/state scans | 3 | 300 | 1500 | 5000 |
| AI fix requests | 0 | 30 | 150 | 400 |
| Seats | 1 | 2 | 5 | 10 |
| Journey runs | 0 | 0 | 30 | 100 |
| ACR exports | 0 | 0 | 5 | 20 |
| Basic single public page and findings | Yes | Yes | Yes | Yes |
| Multi-page verified scans, monitoring, root causes, regressions, GitHub, standard printable HTML/CSV/PDF exports | No | Yes | Yes | Yes |
| Authenticated journeys, guided manual checks, ACR | No | No | Yes | Yes |
| White-label reports and site-scoped client portals | No | No | No | Yes |

Only Free workspace provisioning is in Phase 1. Active website limits apply inside the database write transaction. Paid offers, checkout and features require their implementation and release gates. Anonymous scans have a separate abuse-limited quota and kill switch.

## Authorization and accounting

Resolve an active workspace and membership before loading the current effective plan version. Viewers read. Members request scans and edit findings. Owners and admins manage sites, teams and billing. Preserve the last owner. A client viewer requires explicit site grants. Platform roles are independent.

Reserve the maximum page units inside the enqueue transaction under a workspace/period lock. Deduplicate the request, worker attempts and terminal reconciliation separately. Charge each attempted state once, refund infrastructure failures once and release unused reservations. Journeys reserve both runs and pages. AI requires a fix unit, tenant token budget and global spend headroom. Recheck on dequeue, export, retry and download. Preserve data on downgrade, deny new premium actions and retain prior exports until expiry. Version changes prospectively. Never accept a plan from a checkout return URL.
