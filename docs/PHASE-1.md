# Phase 1 handoff · 28 November 2026

**Status.** The foundation is implemented and its local checks passed. The owner selected local verification for this checkout. The integrated Auth and human accessibility gates remain open. Phase 2 has not started.

## Delivered changes

| Area | Files | Working behavior |
|---|---|---|
| Public website | apps/web/app/(public), components/marketing.tsx, lib/pages.ts, app/globals.css, packages/ui | Server-rendered home, pricing, roadmap, docs, tutorial, legal drafts, availability and contact. The sample finding includes affected markup and a repair. Unavailable features explain their state. |
| Identity | apps/web/lib/session.ts, auth-actions.ts, mfa.ts, app/auth/callback, app/account, proxy.ts | User-scoped server client, PKCE email/Google flows, cookie refresh, authenticator enrollment/challenge, sign-out and fixed callback destination. Google requires explicit configuration. |
| Workspace and onboarding | apps/web/app/app, app/onboarding, app/api, lib/mutations.ts, lib/validation.ts | Workspace and initial owner created atomically. Server-validated website registration records consent and canonical origin. Paginated workspace switcher and role-aware site controls. |
| Database | supabase/migrations/202611280001_foundation.sql, packages/db, tests/generate-db.mjs | Profiles, workspaces, memberships, sites, private platform roles and audit records. RLS, restricted grants, verified-identity checks and serialized Free capacity. Public row types generated from the migrated catalog. |
| Platform administration | apps/web/app/admin, scripts/bootstrap-admin.sql | Separate MFA/role gate in PostgreSQL, audited single-use super-admin bootstrap, timestamped database counts and permission-specific paginated user, workspace and audit views. Later operational metrics are marked unavailable. |
| Development and verification | README, .env.example, supabase/config.toml, apps/web/Dockerfile, compose.yaml, .github/workflows/verify.yml, tests | Local environment instructions, web health endpoint, separate test identities and a disposable local-stack browser harness. |

## Checks performed

| Check | Result and scope |
|---|---|
| Lint | ESLint and the specification digest, section count and document-link checks passed. |
| Type checking | Strict TypeScript and Next route type generation passed. The generated database row contract matched the migration catalog. |
| Automated tests | Ten passed. The suite covers plan boundaries, input validation, internal-origin rejection, atomic owner provisioning, cross-tenant RLS and writes, Free capacity, viewer restrictions, suspension, and MFA/role gates. Six exercise migration-backed embedded PostgreSQL with fixture Auth identities. |
| Production build | Shared package and Next.js production build passed. The web health route returned a successful response from the built local server. |
| Browser | Headless Edge passed 24 axe and horizontal-overflow checks across six routes at 320, 768, 1024 and 1440 px. Additional checks covered public routes, missing resources, private-route redirects, skip link, FAQ keyboard interaction, nonce CSP, cross-origin mutation denial and sitemap exclusions. The axe injection context bypassed CSP only for test instrumentation. Keyboard and hydration checks ran with normal CSP. |
| Security hygiene | The npm production advisory audit returned no known vulnerabilities. A local pattern check found no matching private-key blocks or selected credential formats in source. These checks do not constitute a security or conformance assessment. |

## Security boundaries and open work

- Local tests exercised the SQL authorization logic. A full Supabase stack, Docker and development OAuth credentials were unavailable. Real email delivery/callback, Google OAuth, session refresh, TOTP, operator bootstrap and the independent-session website-limit race need integrated verification. The local-stack test harness and CI definition have not been executed here. Container image and compose startup remain unverified.
- Screen-reader review, signed-in keyboard onboarding, zoom, authenticated pages and assistive-technology testing remain open. Public browser checks cover the listed pages and viewport sizes only.
- Only Free workspaces can be provisioned. The database enforces one active site with a workspace lock and a uniqueness constraint. Replace the Free-specific constraint with versioned billing entitlements before enabling paid plans. No billing, browser worker, encrypted journey credential ingestion or repository-write endpoint is exposed.
- Website registration performs no DNS lookup or outbound fetch. Connection-time egress checks and independent isolation testing are mandatory Phase 2 work. Domain verification, quota reservations, scan progress and findings depend on that worker.
- The admin foundation provides access control and read views. Subscription reconciliation, operations, support, CMS, feature management and expanded audit actions remain assigned to the later admin delivery. Owner review of privacy/terms, support contact, hosting, rates, recovery and provider setup is pending.

## Next review

Review the migration grants and role projections first. On a disposable supported stack, run the integrated flow in the verification workflow, exercise Google callback and session expiry, and record human accessibility results. Resolve foundation findings before authorizing Phase 2 implementation. The issue register tracks external approvals and later release gates. See [ISSUES.md](ISSUES.md) and [PLAN.md](PLAN.md).
