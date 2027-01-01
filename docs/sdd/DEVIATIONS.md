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
