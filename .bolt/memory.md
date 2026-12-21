# Project memory

## Product intent & audience

- Next.js app ("yeam") with email/password sign-in/sign-up backed by Supabase (Postgres), storing vehicle records.
- Domain is vehicle gate/log tracking: entries and exits of vehicles at a site, with a dashboard showing vehicles currently on site, a records history view, and entry/exit pairing (matched trips).
- Includes plate-read confidence indicators (e.g., low-confidence plate reads surfaced in UI).
- Thai-style license plates and Thai-market vehicle makes suggest a Thai-locale audience.

## Brand personality & voice

- No explicit branding established yet.

## Visual design & UX direction

- Records history screen now leads with three summary cards: total entries, vehicles currently on site, and the busiest hour for the selected date range (dash shown when no data).
- Summary cards follow the page's date controls ("Today", "7 days", calendar picker) and deliberately ignore text search/make filters — they always describe the whole date range.
- Records history also includes: free-text search (plate, make, model, color, vehicle type) with in-box clear button; a make dropdown auto-built from actual records; a single clear-filters link showing matched-vs-total counts when filters are active. Excel export respects active filters.
- On-site calculation matches plate numbers using the same logic as the dashboard.
- Empty-state rule: show only one empty-state box when filters match nothing, not one per data source.
- No confirmed component library, colors, or typography yet.

## Decisions, constraints & rationale

- Platform cannot run Next.js Turbopack; dev and build scripts use the Webpack engine — keep using Webpack.
- Database schema lives in hosted Supabase: four auth/accounts tables plus a vehicle records table (indexed); Row-Level Security enabled; unauthenticated access locked down.
- App connects to Postgres directly from the server (never via the public browser/anon key from the client).
- Database connection code falls back to the platform-provisioned hosted database URL when the primary connection setting is absent.
- Auth secret was an insecure default; replaced with a generated strong random secret. Secrets live in secure storage/env injection — never commit passwords, keys, or tokens to files (demo credentials included).
- Build-time "could not validate database schema" warnings are expected in sandbox: the database password is injected at runtime. Tables are confirmed created and reachable.
- Sample data was seeded directly into the live database (one demo sign-in account plus 13 vehicle records spanning the last three days), not via a repeatable seed script. Edge cases included: unrecorded exits from day three closed out on day two, and a low-confidence plate read.
- If the database is rebuilt from scratch, the seed must be re-run or converted into a repeatable script on request.
- Filtering/search is applied client-side on the records list; the same filter state drives the Excel export so exports match what's on screen.

## Open questions & assumptions

- Does sign-in work correctly in the live preview? If not, first check the runtime database connection credential.
- Summary cards not yet verified in a live browser; expected numbers with seeded data: 8 entries, 3 on site.
- Earlier filter controls also unverified live; date-picker usability on phone-sized screens should be checked.
- No user guidance yet on desired branding, visual style, or feature roadmap for vehicle records.
- Seeded data is demo-only; assume it may be replaced or wiped when real usage begins.