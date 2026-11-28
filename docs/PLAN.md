# Delivery plan

Baseline: product and engineering specification v2.1, 28 November 2026, sections 1–25. The authoritative source is [MASTER-SPEC.md](MASTER-SPEC.md). Changes to scope, quotas or availability require a recorded decision. The initial checkout contained only a README on main. Work takes place in the nested EqualDOM Git repository.

| Phase | Deliverable and dependencies | Evidence required to advance |
|---|---|---|
| 0 · Planning | Version the brief, architecture decisions, migration sequence, threat model, entitlements, risk register and verification commands. Establish the pnpm workspace. | Check the source digest, local links, plan limits, strict TypeScript build and clean diff. |
| 1 · Foundation | SSR public routes, design tokens, responsive first-run path, verified email and Google login, transactional workspace creation, RLS, authorized site registration, separate MFA-gated admin foundation. | Exercise create/read as two unrelated users, viewer denial, site-limit race, MFA and role gates, real Auth callback, keyboard and responsive flow. Distinguish unavailable providers from empty data. |
| 2 · Scan | Verify DNS/file ownership, reserve and reconcile page units, lease jobs, constrain egress and Chromium, run axe, store redacted evidence and coverage. | Use controlled fixtures, reclaim expired leases, cancel, test infrastructure refunds and concurrent quotas. Independently validate all network boundaries before enabling public scans. |
| 3 · Paid pilot | Versioned root causes, comparable regression timeline, schedules, manual suppression, reports and private downloads, opt-in email, billing sandbox, team and admin operations. | Partial scans preserve unresolved status. Verify duplicate and reordered billing deliveries, downgrade at execution, export expiry, admin suspend/retry/audit and restore. |
| 4 · Reviewed remediation | Scoped GitHub App, source mapping, rule-based fixes, explicitly requested and budgeted paid AI, approved branch and PR, isolated verification. | Pass the AI cost-control gate below. Uninstall, stale SHA, prompt injection, budget exhaustion and failed test cases. Human merge and comparable post-deploy retest. |
| 5 · Evidence | Verified constrained journeys, KMS broker, guided manual checks, edition-specific ACR and immutable sign-off. | Scope and secret isolation, rotation, timeouts, missing evidence, stale evidence, reproducible accessible export. |
| 6 · Agency and launch | Site-scoped clients, sanitised branding, GitLab parity, load tests, operational and launch review. | Cross-client denial, consent and legal review, recovery rehearsal, accessibility assessment, measured costs and owner release approval. |

## Phase 4 AI cost-control gate

- **Billing and authorization.** Use the server-reconciled active subscription and entitlement version 2. Monthly credits are Free 0, Developer 20, Business 75 and Agency 200. Reserve 500 for future Enterprise. Keep Enterprise outside the purchasable catalog. Require a customer-initiated, authorized request for each AI fix. Free, inactive or automated requests must produce zero provider calls.
- **Remediation path.** Try deterministic rules, then reuse validated fixes only from the same tenant, repository and source revision. Revalidate in context. Only the remaining cases may reach a configurable Gemini Flash-Lite adapter. Use the paid API for private code, send minimal redacted snippets with consent and prohibit automatic model upgrades. Keep mock responses confined to development and automated tests.
- **Accounting.** Implement atomic, idempotent credit and spend reservations before dispatch. Account for outstanding reservations under both organization and global hard caps. Enforce strict input/output token, rate and retry ceilings. Recheck at dispatch and retry. Reconcile each attempt and retain uncertain charges until settled. Configure actual model rates and monetary caps before enabling AI.
- **Admin and verification.** Ship the MFA-protected, audited emergency kill switch together with credit balances, token usage, API expenditure and cost per customer. Test races, retries, stopped queues, redaction, cross-tenant and stale-cache misses, and ledger-to-dashboard reconciliation. Exercise scans, reports, manual review and rule-based fixes while AI is disabled. Preserve patch quality checks, explicit PR approval and human merge.

## Working assumptions

The later section 24 supplies the hero subheading. Preserve the section 3 supporting sentence in the workflow explanation. Label product previews as examples. Show planned billing limits without accepting money. Proposed seat, journey and ACR limits use the section 6 values until a new entitlement version is approved. UTC persistence, English interface and USD monthly prices apply throughout.

Ship changes in reviewable phases. Run lint, type checking, tests and builds at each gate. Keep external and manual results separate from local checks. Missing integration credentials block the corresponding live flow. A successful local build does not release a phase to customers.

## Product milestones

Target 10 paying workspaces in March 2027, 30 in June, 60 in September and 100+ in December. Validate demand with ten international buyer interviews and three paying pilots before expansion. Track qualified acquisition, activation, time to first completed scan, retention, churn, recurring revenue and gross contribution by plan. Cost per attempted page, journey and verified fix informs limits. These are targets. Pricing validation, domain and trademark review belong to the owner.

## Source coverage

Sections 1–5 and 24 govern public and customer UX. Sections 6, 9, 11 and 21 govern plan enforcement, schema and contracts. Sections 7 and 22 govern operations and privileged access. Sections 8, 10, 12, 13 and 23 govern infrastructure, privacy, cost and verification. Sections 14–15 and 25 govern delivery and launch. Sections 16–20 have dedicated gates above. Track outstanding work in [ISSUES.md](ISSUES.md).
