← Back to [MAIN](MAIN.md)

# Public site

- **Module:** Public site
- **Module code:** SITE
- **Version:** v0.1
- **Status:** Draft
- **Last updated:** 2026-12-29

> **Draft.** Specification is not finished. Decided items are kept as prose under "Decided so far" until requirements (`REQ-<CODE>-NNN`) and acceptance criteria are written; everything under "Open points" needs the user's decision before approval (`AGENTS.md` §6.3).

## Description

The public part of the site, under the `(users)` route group, which shares the public navbar and footer: the landing page at `/` (hero, gifts, about and reviews sections) and the gift catalog at `/catalog`, with the components and Supabase queries they use.

## Requirements

None yet: the behaviour of this module is pending extraction (see Open points).

## Implementation phases

None yet.

## Open points

1. Pending extraction: the behaviour implemented in `src/app/(users)/`, `src/components/` (the files directly in it), `src/components/catalog/`, `src/components/home/`, `src/lib/queries/getGifts.ts` and `src/lib/queries/home/` is not specified yet (AGENTS.md §10.4).
