← Back to [MAIN](MAIN.md)

# Database

- **Module:** Database
- **Module code:** DB
- **Version:** v2.1
- **Status:** Approved
- **Last updated:** 2026-12-30

## Description

Database schema and migrations: hand-written SQL migration files, the schema changes they apply, and the record of which ones are applied to production.

The app's data lives in a single Supabase project (production). The schema that existed before this module (tables `gifts`, `profiles`, `reviews` and their rules) was created directly in Supabase and is not captured in the repository: there is no baseline migration. Every later schema change is made through a migration file, starting with the first one in `supabase/migrations/`. No migration tool is installed: no Supabase CLI or any other download.

### Migration files

- A migration is a plain SQL file `supabase/migrations/<YYYYMMDDHHMMSS>_<name>.sql`. `<YYYYMMDDHHMMSS>` is the UTC date and time the file is written, chosen by hand (14 digits); `<name>` is snake_case. The folder name and naming are kept compatible with the Supabase CLI, should it be adopted later.
- The Implementer writes migration files as specified. Statements are written so that pasting the file a second time changes nothing and raises no error (e.g. `add column if not exists`, backfills limited to rows not yet filled).
- A migration is never edited once it is applied to production; a later change is a new migration.

### Applying a migration

No agent ever writes to a Supabase project: no agent writes or deletes data, runs SQL, applies a migration or changes the schema. An agent may run the app or the tests even when that reads from the real Supabase project as a side effect. Exercising a flow that writes to the real project (e.g. a real admin create or delete) is the user's job, confirmed at STOP 2. No agent ever logs in to the app with a real account or handles the user's credentials; running the app and viewing its public pages is allowed, and the user checks the admin pages at STOP 2 ([AGENTS.md](../../AGENTS.md) §2). The user applies each migration by hand:
1. opens the production project's SQL editor in the Supabase dashboard;
2. pastes the whole content of the migration file and runs it;
3. tells the Manager that it is applied (and on which date).

**Order of application.** A migration is applied to production **before** any code that depends on it is run against production. The code does not handle a missing column specially: if it runs first, the affected operations fail with the database error, and nothing is saved.

**Application record.** The table below lists every migration and whether it is applied to production. A new migration is added as `Pending` when it is specified. When the user reports that they applied it, the Specifier records the date at the next phase or task close.

| Migration file | Purpose | Applied to production |
|---|---|---|
| `20261230103506_add_gift_image_public_id.sql` (REQ-DB-003) | Adds `gifts.image_public_id` and fills it for existing rows | Applied 2026-12-30 |

Testing: the Reviewer tests the migration files by reading the repository (see Testing in [CONVENTIONS.md](CONVENTIONS.md)). Whether a migration is applied to production is confirmed by the user, since no agent writes to it.

## Requirements

### REQ-DB-001 — Removed

Removed by DEV-002: the Supabase CLI is not used.

### REQ-DB-002 — Removed

Removed by DEV-002: there is no `supabase init` folder; `supabase/` holds only `migrations/`.

### REQ-DB-003 — Migration: `image_public_id` column on `gifts`

A hand-written migration file `supabase/migrations/<YYYYMMDDHHMMSS>_add_gift_image_public_id.sql` (14-digit UTC timestamp) adds the column that stores each product image's Cloudinary public ID (its path inside the Cloudinary account, e.g. `destinos-unicos/gifts/abc123`), and fills it once for existing rows. The file holds exactly these two statements:

```sql
alter table public.gifts add column if not exists image_public_id text;

update public.gifts
set image_public_id = substring(image_url from '^https?://res\.cloudinary\.com/[^/]+/image/upload/v[0-9]+/(.+)\.[^./]+$')
where image_public_id is null
  and image_url ~ '^https?://res\.cloudinary\.com/[^/]+/image/upload/v[0-9]+/.+\.[^./]+$';
```

The column is nullable with no default. Both statements are safe to run again: the column is added only if missing, and the backfill fills only rows whose `image_public_id` is still NULL. The backfill accepts any Cloudinary account (`res.cloudinary.com/<any>`). It takes the part of the URL after `/image/upload/v<version>/`, without the file extension. Rows whose `image_url` is NULL or does not match (another host, or a URL with transformations before the version) keep `image_public_id` NULL. Examples:

| `image_url` | `image_public_id` after the backfill |
|---|---|
| `https://res.cloudinary.com/demo/image/upload/v1712345678/destinos-unicos/gifts/abc123.jpg` | `destinos-unicos/gifts/abc123` |
| `https://res.cloudinary.com/other/image/upload/v1/gift.webp` | `gift` |
| `https://example.com/images/gift.jpg` | NULL |
| NULL | NULL |

**Acceptance criteria**

- **AC-DB-003-1**
  - **Given** the repository
  - **When** `supabase/migrations/` is listed
  - **Then** exactly one of its files has a name that matches `^[0-9]{14}_add_gift_image_public_id\.sql$`
- **AC-DB-003-2**
  - **Given** that migration file
  - **When** its content is compared with the two statements above, ignoring case, whitespace differences and SQL comments
  - **Then** it holds exactly those two statements, in that order
- **AC-DB-003-3**
  - **Given** the backfill pattern of that file, evaluated with the same regular expression semantics
  - **When** it is applied to each `image_url` in the examples table
  - **Then** it yields the `image_public_id` shown in the table
- **AC-DB-003-4**
  - **Given** the repository
  - **When** the files under `supabase/` that are not git-ignored are listed, and `package.json` is parsed
  - **Then** every file under `supabase/` is a `.sql` file directly inside `supabase/migrations/`, and `package.json` has no `supabase` entry in any dependency field

## Implementation phases

| Phase | Title | Status | REQ-IDs covered |
|---|---|---|---|
| PH-DB-1 | `image_public_id` migration | Done | REQ-DB-003 |

The migration of PH-DB-1 was applied to production by the user in the SQL editor (see "Applying a migration") on 2026-12-30, so it is in place before the code of PH-ADMIN-2 ([ADMIN.md](ADMIN.md)) is run against the real project.
