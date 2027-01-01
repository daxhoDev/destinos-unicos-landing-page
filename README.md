# Destinos Únicos

Website for original gifts and personalised experiences, with delivery in Holguín, Cuba.

## Overview

A [Next.js](https://nextjs.org) web app, bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app), with three parts:

- a public site: the landing page and the gift catalog (a missing product or review image is shown as a coloured placeholder);
- a login for administrators;
- an admin panel to manage the catalog's products: create them (with an image of up to 5 MB), edit them, hide them from or show them in the public catalog, and delete them permanently together with their image.

Only signed-in users whose profile has the `ADMIN` role can change products.

For search engines and link sharing, the site publishes:
- a title and description for each public page, with its canonical address under `https://destinos-unicos.vercel.app` (the home page and `/catalog`);
- a social preview image, generated with code, shown when a link is shared (e.g. on WhatsApp or Facebook);
- structured data ([schema.org](https://schema.org) JSON-LD): the business's details (address, phone, email and social profiles) on every public page, and the list of catalog products with their prices on `/catalog`;
- `robots.txt` and `sitemap.xml`.

The admin and login pages are kept out of search results.

Data and authentication are served by [Supabase](https://supabase.com); product images are hosted on [Cloudinary](https://cloudinary.com). The site's content is in Spanish.

The full specification is in [docs/sdd/MAIN.md](docs/sdd/MAIN.md).

## Requirements

- [Node.js](https://nodejs.org) 24.0.0 or later
- [pnpm](https://pnpm.io) 12.0.0 or later (the only package manager used by the project)

## Installation

```bash
pnpm install
```

## Configuration

The app reads its settings from environment variables, set in a `.env` file at the repository root (`.env*` files are git-ignored and never committed). The same variables must also be defined wherever the app is deployed.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL of the Supabase project |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key of the Supabase project |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (server only; never give it the `NEXT_PUBLIC_` prefix) |

## Development

Run the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the home page by modifying `src/app/(users)/page.tsx`. The page auto-updates as you edit the file.

The site's font, Poppins, comes from [Google Fonts](https://fonts.google.com) through `next/font`, which downloads it during the build and serves it from the site itself, so `pnpm build` needs access to Google Fonts. The social preview image uses its own copies of Poppins Bold and Regular in [`src/assets/fonts/`](src/assets/fonts/), under the SIL Open Font License 1.1 ([`OFL.txt`](src/assets/fonts/OFL.txt)).

Other scripts:

```bash
pnpm build   # production build
pnpm start   # serve the production build
pnpm lint    # run ESLint
pnpm test    # run the tests
```

Tests use Node's built-in test runner and live in [`tests/`](tests/).

### Environment check

Before working on the project, check that the environment is ready (Linux or macOS, run from the repository root):

```bash
./scripts/preflight.sh
```

The script checks that Node.js and pnpm are installed and meet the minimum versions above, runs the tests, and prints a summary with the result of each check (`PASS`, `FAIL` or `SKIPPED`). It exits with code `0` only when every check passed.

### Database migrations

The database lives in Supabase. Changes to its schema are plain SQL files in [`supabase/migrations/`](supabase/migrations/), named `<YYYYMMDDHHMMSS>_<name>.sql`. No migration tool is installed: each file is applied by hand, by pasting it into the project's SQL editor in the Supabase dashboard, before running code that depends on it. Every migration is safe to run twice.

### Design tool

The repository includes [Impeccable](https://www.npmjs.com/package/impeccable), a design skill for [Claude Code](https://claude.com/claude-code) that critiques and refines the site's front-end design through the `/impeccable` command. It is installed at project scope in `.claude/skills/impeccable/`, with no hooks and with telemetry turned off in `.impeccable/config.json`. It is a development aid only, not a dependency of the app. Per-machine settings (`.impeccable/config.local.json`) are not committed.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
