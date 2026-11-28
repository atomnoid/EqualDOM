# Workspace entitlements · version 2

USD per workspace per month. Limits apply to a billing period. Seat, journey and ACR allowances are proposed values in specification section 6.

| Resource | Free | Developer | Business | Agency |
|---|---:|---:|---:|---:|
| Price (USD) | 0 | 19 | 49 | 99 |
| Active websites | 1 | 3 | 10 | 30 |
| Attempted page/state scans | 3 | 300 | 1500 | 5000 |
| Monthly AI credits | 0 | 20 | 75 | 200 |
| Seats | 1 | 2 | 5 | 10 |
| Journey runs | 0 | 0 | 30 | 100 |
| ACR exports | 0 | 0 | 5 | 20 |
| Basic single public page and findings | Yes | Yes | Yes | Yes |
| Multi-page verified scans, monitoring, root causes, regressions, GitHub, standard printable HTML/CSV/PDF exports | No | Yes | Yes | Yes |
| Authenticated journeys, guided manual checks, ACR | No | No | Yes | Yes |
| White-label reports and site-scoped client portals | No | No | No | Yes |

Future Enterprise has an allowance of **500 monthly AI credits**. Its other entitlements and pricing are undecided. It is outside the current plan catalog.

Only Free workspace provisioning is in Phase 1. Active website limits apply inside the database write transaction. Paid offers, checkout and features require their implementation and release gates. Anonymous scans have a separate abuse-limited quota and kill switch.

## Authorization and accounting

Resolve an active workspace and membership before loading the current effective plan version. Viewers read. Members request scans and edit findings. Owners and admins manage sites, teams and billing. Preserve the last owner. A client viewer requires explicit site grants. Platform roles are independent.

Reserve the maximum page units inside the enqueue transaction under a workspace/period lock. Deduplicate the request, worker attempts and terminal reconciliation separately. Charge each attempted state once, refund infrastructure failures once and release unused reservations. Journeys reserve both runs and pages. Recheck on dequeue, export, retry and download. Preserve data on downgrade, deny new premium actions and retain prior exports until expiry. Version changes prospectively. Never accept a plan from a checkout return URL.

## AI credit policy

Free and anonymous users have no AI access. Only an authorized member of an active paid workspace can explicitly initiate an AI fix. Check eligibility on the server, including on dequeue and retry. Try rule-based fixes first, then securely reuse validated fixes from the same tenant and source revision. Both paths consume zero credits.

Reserve one monthly credit per logical model-backed fix and its worst-case token and monetary allowance atomically before calling the provider. Enforce both organization and global hard spending caps against settled and outstanding spend. Keep retries under the same credit and reserve sufficient spend for each attempt. Reconcile actual provider costs, including billable failures, and release unused capacity once. An uncertain charge remains reserved pending reconciliation.

The platform admin kill switch disables AI dispatch independently of all non-AI services. Admin usage views report credits, input/output tokens, API expenditure and cost per customer. Section 17 defines the provider, data-handling and release requirements. [Master specification](MASTER-SPEC.md)
