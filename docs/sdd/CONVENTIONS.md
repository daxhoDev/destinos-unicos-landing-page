← Back to [MAIN](MAIN.md)

# Conventions

**Version:** v0.1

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
- **Scripts (`package.json`):** `pnpm dev` (development server), `pnpm build` (production build), `pnpm start` (serve the production build), `pnpm lint` (ESLint).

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
- `src/styles/globals.css` — global stylesheet; `src/types.d.ts` — shared types; `src/assets/` — images imported by components; `public/` — static files.

## Testing

No test suite exists yet: there are no test files, no test runner and no `test` script. Test file locations and naming are defined here when the user decides them.

## Environment preflight

TBD — decided by the user once the Stack is decided (see [AGENTS.md](../../AGENTS.md) §4.6): script path and name, variant(s), runtime(s), minimum version(s), test command.

## Dependencies

- Dependencies are installed with pnpm (`pnpm install`); `pnpm-lock.yaml` is committed.
- **Build scripts:** the install-time build scripts of `sharp` and `unrs-resolver` are not run (`ignoredBuiltDependencies` in `pnpm-workspace.yaml`). The `allowBuilds` block in `pnpm-workspace.yaml` currently holds placeholder values for these two packages; it is to be brought in line with this policy in a later task.

## Other

TBD — decided by the user.
