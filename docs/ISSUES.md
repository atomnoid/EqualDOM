# Delivery register

| ID | Owner | Open work | Close with |
|---|---|---|---|
| FND-01 | Engineering | Verify auth, tenant and admin boundaries in a disposable environment | Successful email/Google callback, MFA challenge, two-tenant SQL suite, concurrency and direct-route tests |
| UX-01 | Product / accessibility reviewer | Test critical public, onboarding and admin paths | Keyboard, screen reader, contrast, reduced motion, zoom and 320/768/1024/1440 px review |
| OPS-01 | Operator | Configure environment-specific Supabase, auth redirects, email and recovery | Local setup evidence, staging smoke and restore drill |
| SEC-02 | Infrastructure | Isolate worker network and enforce spend limits | Independent egress test, benchmark and operational kill switch |
| BILL-03 | Owner / engineering | Validate merchant-of-record eligibility for India, payout, tax, fees and KYC | Approved vendor, signed sandbox webhook and reconciliation tests |
| PRIV-03 | Owner | Contact channel, brand/domain checks, legal text, retention and subprocessors | Approved English policies and named support owner |
| ADV-04 | Engineering | GitHub, AI consent and patch verification | Section 17 acceptance suite and human merge |
| ADV-05 | Engineering / reviewer | KMS, guided journeys and official ITI template rights | Sections 18–19 acceptance and license review |
| AGY-06 | Engineering | Client grants, branding and GitLab parity | Section 20 cross-client tests |
| GTM-01 | Founder | Interview ten buyers, recruit three paid pilots and track conversion after release | Consent-based evidence and actual unit economics |

See [PLAN.md](PLAN.md) for order. No credentials are needed to review the plan. Owner supplies provider accounts through a secret manager when the applicable integration is ready.

## Phase 1 evidence and remaining gates

Database authorization, public pages and signed-out behavior have local test coverage. FND-01 still requires real Supabase email and Google callbacks, session refresh, TOTP challenge, audited bootstrap and concurrent reservations against independent database sessions. A disposable local-stack test harness covers the email, TOTP, bootstrap, tenant and website-capacity flows when Docker is available. Google requires separate development OAuth credentials. The owner selected local checks for this checkout.

UX-01 still requires human screen-reader, keyboard-only signed-in onboarding, zoom and privileged-page review. OPS-01 includes the unexecuted container and CI workflow, deployment trust configuration, gateway rate limits, secret rotation and restore rehearsal. Phase 2 worker implementation starts after review of the Phase 1 gate. The full billing, privileged operations, customer team and content workflows retain their planned phase assignments.
