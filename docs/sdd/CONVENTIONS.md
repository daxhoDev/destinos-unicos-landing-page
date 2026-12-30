← Back to [MAIN](MAIN.md)

# Conventions

**Version:** v0.4

Project-wide conventions, filled in as the user decides them.

## Process

Language and git rules (branches, commits, merges) are defined in [AGENTS.md](../../AGENTS.md) (§5 Git, §8 Language).

## Docs language

English ([AGENTS.md](../../AGENTS.md) §8). The product's user-facing content (UI text, page metadata) is in Spanish.

## Stack

- **Language:** TypeScript 5 (`strict` mode), React 19.2 (TSX).
- **Framework:** Next.js 16.1 with the App Router (`src/app/`).
- **Styling:** Tailwind CSS v4 through PostCSS (`@tailwindcss/postcss`); design tokens are defined with `@theme` in `src/styles/globals.css`. `tailwind.config.ts` holds a `safelist`.
- **Fonts:** loaded from Google Fonts with a CSS `@import` in `src/styles/globals.css`, not with `next/font` (see [CORE.md](CORE.md)).
- **Backend services:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`) for data and authentication; Cloudinary (`cloudinary`) for product images, served from `res.cloudinary.com` (allowed as a remote image host in `next.config.ts`).
- **UI libraries:** `keen-slider` (slider).
- **Package manager:** pnpm only (`pnpm-lock.yaml`, `pnpm-workspace.yaml`). npm, yarn and bun are not used.
- **Scripts (`package.json`):** `pnpm dev` (development server), `pnpm build` (production build), `pnpm start` (serve the production build), `pnpm lint` (ESLint), `pnpm test` (test suite, see Testing).

## Code style

- ESLint 9 flat config (`eslint.config.mjs`) extending `eslint-config-next` (`core-web-vitals` and `typescript`), run with `pnpm lint`.
- Imports from `src/` use the `@/*` path alias (`tsconfig.json`).

## Project structure

- `src/app/` — App Router routes, split into route groups (a folder in parentheses groups routes under a shared layout without adding a URL segment):
  - `src/app/layout.tsx` — root layout and page metadata.
  - `src/app/(users)/` — public site with the shared navbar and footer; the home page (`/`) is `src/app/(users)/page.tsx`, the catalog is `src/app/(users)/catalog/`.
  - `src/app/(auth)/` — login (`/auth/login`).
  - `src/app/(admin)/` — admin panel (`/admin`), with its server actions in `src/app/(admin)/admin/actions/`.
- `src/components/` — React components; feature subfolders `admin/`, `catalog/`, `home/`.
- `src/lib/` — Supabase (`supabase.tsx`) and Cloudinary (`cloudinary.ts`) clients; `src/lib/queries/` holds data queries, by area (`admin/`, `auth/`, `home/`).
- `src/proxy.ts` — request proxy that guards the `/admin` and `/auth` routes.
- `scripts/` — development scripts; `scripts/preflight.sh` is the environment preflight script.
- `tests/` — tests, mirroring the source path (see Testing).
- `.claude/skills/impeccable/`, `.claude/agents/impeccable-*.md`, `.impeccable/` — the Impeccable design tool, as installed (see Development tools).
- `src/styles/globals.css` — global stylesheet; `src/types.d.ts` — shared types; `src/assets/` — images imported by components; `public/` — static files.

## Testing

The convention below covers the tests of the development scripts in `scripts/` and the tooling tests (see Development tools) only. The testing convention of the Next.js app (runner, environment, location) is decided when the first app tests are specified; whatever it is, those tests must also run through `pnpm test`.

- **Runner:** Node's built-in test runner (`node:test` with `node:assert`), run with `node --test`. No test dependency is installed.
- **Command:** `pnpm test`, defined in `package.json` as `"test": "node --test \"tests/**/*.test.mjs\""`. It is also the preflight's test command (see Environment preflight), so the preflight runs the suite in every gate and review.
- **Location and naming:** tests live in the top-level `tests/` folder, mirroring the path of the file they test, named `<source-name>.test.mjs` (ES modules). The tests of `scripts/preflight.sh` are `tests/scripts/preflight.test.mjs`.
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

## Development tools

Third-party development tools for AI agents are specified in [TOOLING.md](TOOLING.md) (installation, configuration, usage rules). They are not app dependencies and are not listed in `package.json`.

- **Impeccable:** design skill for Claude Code, installed at project scope without hooks, run through `npx`, telemetry off.

## Dependencies

- Dependencies are installed with pnpm (`pnpm install`); `pnpm-lock.yaml` is committed.
- **Build scripts:** the install-time build scripts of `sharp` and `unrs-resolver` are not run (`ignoredBuiltDependencies` in `pnpm-workspace.yaml`). The `allowBuilds` block in `pnpm-workspace.yaml` currently holds placeholder values for these two packages; it is to be brought in line with this policy in a later task.

## Other

TBD — decided by the user.
