← Back to [MAIN](MAIN.md)

# Conventions

**Version:** v0.13

Project-wide conventions, filled in as the user decides them.

## Process

Language and git rules (branches, commits, merges) are defined in [AGENTS.md](../../AGENTS.md) (§5 Git, §8 Language).

## Docs language

English ([AGENTS.md](../../AGENTS.md) §8). The product's user-facing content (UI text, page metadata) is in Spanish.

## Stack

- **Language:** TypeScript 5 (`strict` mode), React 19.2 (TSX).
- **Framework:** Next.js 16.1 with the App Router (`src/app/`).
- **Styling:** Tailwind CSS v4 through PostCSS (`@tailwindcss/postcss`); design tokens are defined with `@theme` in `src/styles/globals.css`. `tailwind.config.ts` holds a `safelist`.
- **Fonts:** Poppins only, from Google Fonts, loaded with `next/font/google` (built into Next.js, no package installed) from the root layout, downloaded at build time and served from the site itself; no CSS `@import` of Google Fonts (see [CORE.md](CORE.md)).
- **SEO:** page metadata through the Next.js `metadata` export; the social preview image, `robots.txt` and `sitemap.xml` through Next.js metadata files (`next/og` for the image, built into Next.js); structured data as JSON-LD scripts (see [CORE.md](CORE.md) and [SITE.md](SITE.md)).
- **Backend services:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`) for data and authentication; Cloudinary (`cloudinary`) for product images, served from `res.cloudinary.com` (allowed as a remote image host in `next.config.ts`).
- **UI libraries:** `keen-slider` (slider).
- **Package manager:** pnpm only (`pnpm-lock.yaml`, `pnpm-workspace.yaml`). npm, yarn and bun are not used.
- **Scripts (`package.json`):** `pnpm dev` (development server), `pnpm build` (production build), `pnpm start` (serve the production build), `pnpm lint` (ESLint), `pnpm test` (test suite, see Testing).

## Code style

- ESLint 9 flat config (`eslint.config.mjs`) extending `eslint-config-next` (`core-web-vitals` and `typescript`), run with `pnpm lint`.
- Imports from `src/` use the `@/*` path alias (`tsconfig.json`).

## Project structure

- `src/app/` — App Router routes, split into route groups (a folder in parentheses groups routes under a shared layout without adding a URL segment):
  - `src/app/layout.tsx` — root layout and site-wide page metadata.
  - `src/app/opengraph-image.tsx`, `src/app/twitter-image.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts` — Next.js metadata files: generated social preview image, `robots.txt` and `sitemap.xml`.
  - `src/app/(users)/` — public site with the shared navbar and footer; the home page (`/`) is `src/app/(users)/page.tsx`, the catalog is `src/app/(users)/catalog/`.
  - `src/app/(auth)/` — login (`/auth/login`).
  - `src/app/(admin)/` — admin panel (`/admin`), with its server actions in `src/app/(admin)/admin/actions/`.
- `src/components/` — React components; feature subfolders `admin/`, `catalog/`, `home/`.
- `src/lib/` — Supabase (`supabase.tsx`) and Cloudinary (`cloudinary.ts`) clients, the site constants (`site.ts`: site URL, name, slogan, site-wide description `SITE_DESCRIPTION` and business details), and the schema.org structured data (JSON-LD) builders of the public site (`structuredData.ts`, rendered by `src/components/jsonLd.tsx`); `src/lib/queries/` holds data queries, by area (`admin/`, `auth/`, `home/`).
- `src/proxy.ts` — request proxy that guards the `/admin` and `/auth` routes.
- `scripts/` — development scripts; `scripts/preflight.sh` is the environment preflight script.
- `supabase/migrations/` — hand-written SQL migration files (see Database migrations); `supabase/` holds nothing else.
- `vitest.config.ts` — Vitest configuration of the app tests (see Testing); added in PH-ADMIN-3, not present yet.
- `tests/` — tests, mirroring the source path (see Testing).
- `.claude/skills/impeccable/`, `.claude/agents/impeccable-*.md`, `.impeccable/` — the Impeccable design tool, as installed (see Development tools).
- `src/styles/globals.css` — global stylesheet; `src/types.d.ts` — shared types; `src/assets/` — images imported by components, and `src/assets/fonts/` — the font files of the social preview image (`Poppins-Bold.ttf`, `Poppins-Regular.ttf`) with their licence (`OFL.txt`), see [CORE.md](CORE.md) REQ-CORE-005; `public/` — static files.

## Testing

There are two suites, both in the top-level `tests/` folder and both run by `pnpm test`:

- **Node suite:** the tests of the development scripts in `scripts/`, the tooling tests (see Development tools) and the database tests (see Database migrations). Runner: Node's built-in test runner (`node:test` with `node:assert`), run with `node --test`; files `*.test.mjs` (ES modules). No test dependency is installed for it.
- **App suite:** the tests of the Next.js app (`src/`). Runner: Vitest, with React Testing Library and jsdom; files `*.test.ts` (logic, server actions; Node environment) and `*.test.tsx` (components; jsdom environment). Not set up yet: it is introduced in PH-ADMIN-3 ([ADMIN.md](ADMIN.md)), a future task (DEV-003). Until then the app has no automated tests, nothing is installed for them, and the app's acceptance criteria are checked by code review and by the user at STOP 2.
- **Command:** `pnpm test`, defined in `package.json` as `"test": "node --test \"tests/**/*.test.mjs\" && vitest run"` once the app suite exists (PH-ADMIN-3); until then it is `"test": "node --test \"tests/**/*.test.mjs\""`, only the Node suite. It is also the preflight's test command (see Environment preflight), so the preflight runs every suite that exists in every gate and review.
- **Location and naming:** tests live in the top-level `tests/` folder, mirroring the path of the file they test, named `<source-name>.test.mjs` (Node suite) or `<source-name>.test.ts` / `<source-name>.test.tsx` (app suite). The tests of `scripts/preflight.sh` are `tests/scripts/preflight.test.mjs`; the tests of `src/app/(admin)/admin/actions/products.ts` are `tests/app/(admin)/admin/actions/products.test.ts`; the tests of `src/components/admin/ProductCard.tsx` are `tests/components/admin/ProductCard.test.tsx`.
- **App suite setup** (PH-ADMIN-3): dev dependencies `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event` and `@testing-library/jest-dom`, plus `@vitejs/plugin-react` only if Vitest needs it to compile the TSX; installed with pnpm with caret ranges like the other dev dependencies. `vitest.config.ts` resolves the `@/*` alias to `src/`, includes only `tests/**/*.test.ts` and `tests/**/*.test.tsx` (so the `.mjs` files stay in the Node suite), and runs `.tsx` tests in jsdom. Shared test setup (e.g. the jest-dom matchers) goes in `tests/setup.ts`.
- **App suite isolation:** app tests never contact Supabase, Cloudinary or any network service. The Supabase client (`@/lib/supabase`), the Cloudinary helpers or SDK (`@/lib/cloudinary`, `cloudinary`), the profile query (`@/lib/queries/getCurrentProfile`) and the Next.js runtime modules (`next/cache`, `next/navigation`) are replaced by Vitest mocks. The tests of `src/lib/supabase.tsx` itself mock `@supabase/ssr` and `next/headers` instead, and set the environment variables they need inside the test.
- **Database tests:** the tests of the migration files (see Database migrations) are `tests/supabase/supabase.test.mjs`, in the Node suite. Like the tooling tests, they only read the repository (files, `package.json`, `git ls-files`); they never contact a database.
- **Tooling tests:** the tests of a third-party development tool's installed state (see Development tools) live in `tests/tooling/<tool>.test.mjs`; the Impeccable tests are `tests/tooling/impeccable.test.mjs`. Unlike the preflight tests, they read the repository itself (files under the repository root, and `git check-ignore`), and only read: they never install, run or change the tool or any file.
- **Isolation of the preflight tests:** every test of `scripts/preflight.sh` runs the script in its own temporary folder (with its own `package.json`, or none) with a `PATH` that holds only a folder of stub executables: stub `node` and `pnpm` (either left out to simulate a missing runtime), plus links to the system tools the script itself needs (e.g. `bash`, `head`). Prepending the stub folder to the normal `PATH` is not enough, since a real `node` or `pnpm` elsewhere on the system would still be found. A stub `node` that must answer the script's `node -e` call forwards it to the real Node. The tests never run the script against the repository root or with the real `pnpm`, so the preflight's `pnpm test` never recurses into this suite. Temporary folders are removed after each test.

## Environment preflight

Parameters of the environment preflight script, specified in [ENV.md](ENV.md) (see [AGENTS.md](../../AGENTS.md) §4.6).

- **Script:** `scripts/preflight.sh`, run from the repository root with no arguments.
- **Variant(s):** Bash only (`preflight.sh`, Linux and macOS). There is no PowerShell variant.
- **Runtimes and minimum versions:**
  - Node.js (`node`): `>= 24.0.0`.
  - pnpm (`pnpm`): `>= 12.0.0`.
- **Test command:** `pnpm test`, run only when `package.json` defines a `test` script; otherwise check 3 is `SKIPPED`.
- The minimum versions are recorded only here and enforced only by the preflight script; `package.json` declares no `engines` or `packageManager` field.

## Database migrations

The database schema and its migrations are specified in [DATABASE.md](DATABASE.md): migration files, how they are applied, the order of application and the application record.

- **No migration tool:** nothing is installed for migrations (no Supabase CLI).
- **Migration files:** `supabase/migrations/<YYYYMMDDHHMMSS>_<name>.sql` (14-digit UTC timestamp chosen by hand, snake_case name), plain SQL, safe to run twice. A migration is never edited after it has been applied to production; a later change is a new migration.
- **Writing and applying:** the Implementer writes migration files as specified. The user applies each one by hand, pasting it into the production project's SQL editor in the Supabase dashboard, before running code that depends on it. No agent ever writes to a Supabase project: no agent writes or deletes data, runs SQL, applies a migration or changes the schema. An agent may run the app or the tests even when that reads from the real Supabase project as a side effect. Exercising a flow that writes to the real project (e.g. a real admin create or delete) is the user's job, confirmed at STOP 2. No agent ever logs in to the app with a real account or handles the user's credentials; running the app and viewing its public pages is allowed, and the user checks the admin pages at STOP 2 ([AGENTS.md](../../AGENTS.md) §2).

## Development tools

Third-party development tools for AI agents are specified in [TOOLING.md](TOOLING.md) (installation, configuration, usage rules). They are not app dependencies and are not listed in `package.json`.

- **Impeccable:** design skill for Claude Code, installed at project scope without hooks, run through `npx`, telemetry off.

## Dependencies

- Dependencies are installed with pnpm (`pnpm install`); `pnpm-lock.yaml` is committed.
- **Build scripts:** the install-time build scripts of `sharp` and `unrs-resolver` are not run (`ignoredBuiltDependencies` in `pnpm-workspace.yaml`). The `allowBuilds` block in `pnpm-workspace.yaml` currently holds placeholder values for these two packages; it is to be brought in line with this policy in a later task.

## Other

TBD — decided by the user.
