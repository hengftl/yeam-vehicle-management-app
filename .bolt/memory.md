# Project memory

## Product intent & audience

- Next.js app ("yeam") with email/password sign-in/sign-up backed by Supabase (Postgres), storing vehicle records.
- Domain is vehicle gate/log tracking: entries and exits of vehicles at a site, with a dashboard showing vehicles currently on site, a records history view, and entry/exit pairing (matched trips).
- Includes plate-read confidence indicators (e.g., low-confidence plate reads surfaced in UI).
- Thai-style license plates and Thai-market vehicle makes suggest a Thai-locale audience.

## Brand personality & voice

- No explicit branding established yet.

## Visual design & UX direction

- Dashboard and records-history views exist; confidence indicators and paired entry/exit records are displayed as connected trips.
- No confirmed component library, colors, or typography yet.

## Decisions, constraints & rationale

- Platform cannot run Next.js Turbopack; dev and build scripts use the Webpack engine — keep using Webpack.
- Database schema lives in hosted Supabase: four auth/accounts tables plus a vehicle records table (indexed); Row-Level Security enabled; unauthenticated access locked down.
- App connects to Postgres directly from the server (never via the public browser/anon key from the client).
- Database connection code falls back to the platform-provisioned hosted database URL when the primary connection setting is absent.
- Auth secret was an insecure default; replaced with a generated strong random secret. Secrets live in secure storage/env injection — never commit passwords, keys, or tokens to files (demo credentials included).
- Build-time "could not validate database schema" warnings are expected in sandbox: the database password is injected at runtime. Tables are confirmed created and reachable.
- Sample data was seeded directly into the live database (one demo sign-in account plus 13 vehicle records spanning the last three days), not via a repeatable seed script. Deliberately included edge cases: unrecorded exits from day three closed out on day two, and a low-confidence plate read.
- If the database is rebuilt from scratch, the seed must be re-run or converted into a repeatable script on request.

## Open questions & assumptions

- Does sign-in work correctly in the live preview? If not, first check the runtime database connection credential.
- No user guidance yet on desired branding, visual style, or feature roadmap for vehicle records.
- Seeded data is demo-only; assume it may be replaced or wiped when real usage begins.