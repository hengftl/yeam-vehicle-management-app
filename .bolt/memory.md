# Project memory

## Product intent & audience

- Next.js app ("yeam") with email/password sign-in/sign-up backed by Supabase (Postgres), storing vehicle records.
- Users authenticate and save/manage vehicle records; vehicle table has an index for fast lookups.

## Brand personality & voice

- No explicit branding established yet.

## Visual design & UX direction

- No visual design cues observed yet; no component library or styling choices confirmed.

## Decisions, constraints & rationale

- Platform cannot run Next.js Turbopack; dev and build scripts switched to the Webpack engine — keep using Webpack.
- Database schema lives in hosted Supabase: four auth/accounts tables plus a vehicle records table; Row-Level Security enabled; unauthenticated access locked down.
- App connects to Postgres directly from the server (never via the public browser/anon key from the client).
- Database connection code falls back to the platform-provisioned hosted database URL when the primary connection setting is absent.
- Auth secret was an insecure default; replaced with a generated strong random secret. Secrets must live in secure storage/env injection — never commit passwords, keys, or tokens to files.
- Build-time "could not validate database schema" warnings are expected in sandbox: the database password is injected by the hosting environment at runtime, not readable in files. Tables are confirmed created and reachable.

## Open questions & assumptions

- Does sign-in work correctly in the live preview? If not, first check the runtime database connection credential.
- No user guidance yet on desired branding, visual style, or feature roadmap for vehicle records.