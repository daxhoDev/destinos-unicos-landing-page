← Back to [MAIN](MAIN.md)

# Deviations

This is the historical record of every user decision that contradicts an **already approved** spec. Edits to specs that are not yet approved are plain edits and are not recorded here. Every deviation is also propagated to all affected docs. Rules: [AGENTS.md](../../AGENTS.md) §6.6.

<!--
Entry template:

### DEV-NNN — <title>
- **Date:** YYYY-MM-DD
- **Spec said:** <what the approved spec said: spec file (relative to `docs/sdd/`), REQ-IDs and previous version, e.g. AUTH.md, REQ-AUTH-002, v1.1>
- **User decided:** <the decision>
- **Reason:** <reason>
- **Affected files:** <list>
- **CHANGELOG ref:** <entry reference>
-->

### DEV-001 — Impeccable config file created by hand; out-of-repo Brave integration accepted
- **Date:** 2026-12-30
- **Spec said:** TOOLING.md, Description ("It writes" list), REQ-TOOL-003, REQ-TOOL-004, REQ-TOOL-005, v1.0: the installer writes `.impeccable/config.json` and `.impeccable/config.local.json`; `config.json`'s other keys are kept as the installer writes them; outside the repository only the engine binary cache in `~/.impeccable/` is written.
- **User decided:** the installer creates neither config file, so the Implementer creates `.impeccable/config.json` holding only `{"telemetry": false}`; `config.local.json` is not created and is still git-ignored in advance. The files the installer writes outside the repository (`~/.impeccable/browser/host` and the Brave native-messaging manifest `style.impeccable.browser.json`) are accepted as part of the tool, including the Brave integration.
- **Reason:** the actual install (impeccable 4.13.22) behaves differently from what the spec expected; telemetry must stay off, and the user wants the Brave integration.
- **Affected files:** TOOLING.md
- **CHANGELOG ref:** Changed · 2026-12-30 · TOOLING.md → v1.1 · task chore/impeccable-setup / PH-TOOL-1 · DEV-001

### DEV-002 — Supabase CLI dropped; migrations applied by hand in the SQL editor
- **Date:** 2026-12-30
- **Spec said:** DATABASE.md, Description (Supabase CLI, telemetry, who runs which command, credentials), REQ-DB-001, REQ-DB-002, REQ-DB-003 (file created with `supabase migration new`; `add column` without `if not exists`), PH-DB-1, v1.0; CONVENTIONS.md v0.5 (Stack, Project structure, Testing, Database migrations, Dependencies); AGENTS.md §2 "Supabase projects", §2.3, §2.4; `implementer.md` and `reviewer.md` Permissions: migrations were created and applied with the Supabase CLI (dev dependency 3.8.0, `supabase init` folder, `db push --remote` run by the user).
- **User decided:** nothing is downloaded or installed for migrations. A migration is a hand-written SQL file in `supabase/migrations/<YYYYMMDDHHMMSS>_<name>.sql` that the user pastes into the production project's SQL editor before running the code that needs it. Applied migrations are tracked in a table in DATABASE.md, recorded by the Specifier at the next close after the user reports them. Migrations are safe to run twice (`add column if not exists`). REQ-DB-001 and REQ-DB-002 are removed.
- **Reason:** the user prefers an approach that needs no download or install.
- **Affected files:** DATABASE.md, CONVENTIONS.md, MAIN.md, AGENTS.md, .claude/agents/implementer.md, .claude/agents/reviewer.md
- **CHANGELOG ref:** Changed · 2026-12-30 · DATABASE.md → v2.0, CONVENTIONS.md → v0.6 · task feat/admin-product-crud / PH-DB-1 · DEV-002

### DEV-003 — App test suite (Vitest) moved out of PH-ADMIN-2 to PH-ADMIN-3
- **Date:** 2026-12-30
- **Spec said:** ADMIN.md, Implementation phases (PH-ADMIN-2 "also sets up the app test suite"), v1.1; CONVENTIONS.md v0.8 (Project structure `vitest.config.ts`; Testing: app suite introduced in PH-ADMIN-2, `pnpm test` running `vitest run`, app suite setup and isolation, including the tests of `src/lib/supabase.tsx`): PH-ADMIN-2 installed Vitest and its test libraries, and the Reviewer tested the acceptance criteria of PH-ADMIN-2's requirements (REQ-ADMIN-004 to 008, 010 to 017 and REQ-AUTH-001 of AUTH.md v1.0) with automated app tests.
- **User decided:** no library is downloaded or installed now. PH-ADMIN-2 closes without the app test suite: `package.json`, the lockfile and the test script are unchanged and there is no Vitest configuration. The Reviewer checks PH-ADMIN-2's code against the acceptance criteria without automated tests, and the user confirms a real create and a real delete at STOP 2. The Vitest setup and the app tests move to a new phase, PH-ADMIN-3 (Planned), taken up as a future task when the user decides to install.
- **Reason:** the user does not want to download or install the test libraries now.
- **Affected files:** ADMIN.md, CONVENTIONS.md, MAIN.md
- **CHANGELOG ref:** Changed · 2026-12-30 · ADMIN.md → v1.2, CONVENTIONS.md → v0.9 · task feat/admin-product-crud / PH-ADMIN-2 · DEV-003

### DEV-004 — Bold font file bundled for the social preview image; STOP 2 checked on production only
- **Date:** 2027-01-01
- **Spec said:** CORE.md, REQ-CORE-005 and AC-CORE-005-1, AC-CORE-005-3, PH-CORE-3 (Verification), v1.0: the preview image title is "large, bold" but uses the built-in default font of `next/og` and loads no font file; STOP 2 is checked "on a Vercel deployment". SITE.md, PH-SITE-2 (Verification), v1.0: the same.
- **User decided:** the title uses Poppins Bold from `src/assets/fonts/Poppins-Bold.ttf`, committed with its licence `src/assets/fonts/OFL.txt`, downloaded once by the Implementer from `google/fonts` (`ofl/poppins`) and read from disk, never fetched at render time (new AC-CORE-005-4). STOP 2 is checked on the production deployment only.
- **Reason:** the only font built into `next/og` is regular, so the approved requirement could not render a bold title; on preview deployments Next builds the preview image URLs from the preview host, so AC-CORE-004-2 fails there.
- **Affected files:** CORE.md, SITE.md, CONVENTIONS.md, MAIN.md, README.md
- **CHANGELOG ref:** Changed · 2027-01-01 · CORE.md → v2.0, SITE.md → v1.1, CONVENTIONS.md → v0.11 · task feat/seo / PH-CORE-3 · DEV-004

### DEV-005 — Poppins Regular also bundled for the social preview image
- **Date:** 2027-01-01
- **Spec said:** CORE.md, REQ-CORE-005 and AC-CORE-005-1, AC-CORE-005-3, AC-CORE-005-4, PH-CORE-3, v2.0: the slogan and "Holguín, Cuba" use the built-in default font of `next/og`; the image loads exactly one font file, `Poppins-Bold.ttf`.
- **User decided:** the slogan and "Holguín, Cuba" use Poppins Regular from `src/assets/fonts/Poppins-Regular.ttf` (same source and licence), registered as "Poppins" 400 next to Bold 700; the image loads exactly these two local font files.
- **Reason:** the `fonts` option of `next/og` replaces the built-in font instead of adding to it, so the built-in font cannot be kept next to Poppins Bold.
- **Affected files:** CORE.md, CONVENTIONS.md, MAIN.md
- **CHANGELOG ref:** Changed · 2027-01-01 · CORE.md → v3.0, CONVENTIONS.md → v0.12 · task feat/seo / PH-CORE-3 · DEV-005
