# EqualDOM

EqualDOM is an accessibility maintenance and remediation workspace for SaaS teams and agencies. The Phase 1 foundation includes a public site, account onboarding, tenant-scoped website registration and a separate platform admin area. See [the implementation plan](docs/PLAN.md) and [the authoritative specification](docs/MASTER-SPEC.md).

## Local web development

Use Node 24 and Corepack. Run these commands from the directory containing this README.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open `http://localhost:3000`. Public pages work without credentials. Account controls explain when configuration is missing. The web process never launches a scanner.

For real local authentication, start a disposable Supabase CLI stack with Docker using `supabase start`. A fresh stack applies the timestamped migrations. Set `APP_URL=http://localhost:3000`, `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `apps/web/.env.local` from the local project status. The public anon or publishable key is sufficient. Keep operator and future integration secrets outside the web process. The environment template lists variables by trust boundary.

Use the email link in the local mail inbox at `http://127.0.0.1:54324` in the same browser that requested it. Enable email confirmation, PKCE and the exact application callback URL in each project. Google requires its own OAuth client ID and secret in the Supabase provider configuration. Set its authorized redirect URI to the Supabase Auth callback, allow the application callback in Supabase, then enable `GOOGLE_AUTH_ENABLED` in the web environment. Configure `CONTACT_EMAIL` to publish the owner-approved contact address. [Supabase local authentication guide](https://supabase.com/docs/guides/auth/testing-auth-flows)

## Checks

```sh
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

Tests apply the versioned SQL to embedded PostgreSQL, supply local Auth fixture identities and exercise real policies. `corepack pnpm db:types` regenerates the public row types from the migrated catalog. The test command checks for schema drift.

For browser checks, install Chromium with `corepack pnpm --filter @equaldom/verification exec playwright install chromium` or set `TEST_BROWSER` to an existing Chromium executable. Set `APP_URL` to the exact loopback web origin before starting the server, set `TEST_BASE_URL` to the same origin and run `corepack pnpm test:browser`. The production build can be served with `corepack pnpm --filter @equaldom/web start`. The test uses axe and keyboard interaction on public routes.

The CI workflow also exercises a fresh local Supabase stack, two real test accounts, concurrent requests and a TOTP-protected administrator. The separate `tests/auth-browser.mjs` harness requires an empty disposable local database, Mailpit, psql, a web server at localhost:3000 and an explicit `EQUALDOM_DISPOSABLE=yes`. It creates a test platform administrator. Never run this harness against a shared project.

## Operations

The local web-only container runs with `docker compose up --build`. Pass only the public client configuration to connect to a development project reachable from the container. Prefer the host web process for the local CLI Auth flow. Worker packaging and egress controls belong to Phase 2.

Enroll and verify a TOTP authenticator at `/account` before bootstrapping the first operator. From a restricted database-owner session, execute the following once. Keep the connection secret in the configured psql environment or a protected service file.

```sh
psql -X -v user_id="VERIFIED_USER_UUID" -v reason="Initial operator assignment" -f scripts/bootstrap-admin.sql
```

The command serializes bootstrap and records the database operator and target in the audit log. Open `/admin` using a verified second-factor session. Workspace roles grant no platform access.

See [architecture](docs/ARCHITECTURE.md), [threat model](docs/THREAT_MODEL.md), [migration and rollback plan](docs/MIGRATIONS.md), [entitlements](docs/ENTITLEMENTS.md), [operations](docs/RUNBOOK.md) and [open gates](docs/ISSUES.md). Production deployment and charging require owner approval.
