← Back to [MAIN](MAIN.md)

# Admin panel

- **Module:** Admin panel
- **Module code:** ADMIN
- **Version:** v0.1
- **Status:** Draft
- **Last updated:** 2026-12-29

> **Draft.** Specification is not finished. Decided items are kept as prose under "Decided so far" until requirements (`REQ-<CODE>-NNN`) and acceptance criteria are written; everything under "Open points" needs the user's decision before approval (`AGENTS.md` §6.3).

## Description

The admin panel under the `(admin)` route group (`/admin`): the dashboard, the product list (`/admin/products`) and the product edit page (`/admin/products/[id]`), with their server actions (current profile, logout, products), admin components, admin Supabase queries and the Cloudinary image integration.

## Requirements

None yet: the behaviour of this module is pending extraction (see Open points).

## Implementation phases

None yet.

## Open points

1. Pending extraction: the behaviour implemented in `src/app/(admin)/`, `src/components/admin/`, `src/lib/queries/admin/` and `src/lib/cloudinary.ts` is not specified yet (AGENTS.md §10.4).
