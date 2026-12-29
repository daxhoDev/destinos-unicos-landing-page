← Back to [MAIN](MAIN.md)

# Authentication

- **Module:** Authentication
- **Module code:** AUTH
- **Version:** v0.1
- **Status:** Draft
- **Last updated:** 2026-12-29

> **Draft.** Specification is not finished. Decided items are kept as prose under "Decided so far" until requirements (`REQ-<CODE>-NNN`) and acceptance criteria are written; everything under "Open points" needs the user's decision before approval (`AGENTS.md` §6.3).

## Description

Access to the admin panel: the login page under the `(auth)` route group (`/auth/login`), the Supabase clients and session handling, the current profile query, and the request proxy (`src/proxy.ts`) that guards the `/admin` and `/auth` routes.

## Requirements

None yet: the behaviour of this module is pending extraction (see Open points).

## Implementation phases

None yet.

## Open points

1. Pending extraction: the behaviour implemented in `src/app/(auth)/`, `src/lib/queries/auth/`, `src/lib/queries/getCurrentProfile.ts`, `src/lib/supabase.tsx` and `src/proxy.ts` is not specified yet (AGENTS.md §10.4).
