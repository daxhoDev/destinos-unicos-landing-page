# MAIN — SDD Documentation Index

This is the entry point of the project documentation. Every document below links back to this file.

Process rules (workflow, agents, git, documentation rules): [AGENTS.md](../../AGENTS.md)

## Project overview

Destinos Únicos is the website of a business offering original gifts and personalised experiences, with delivery in Havana, Cuba. It is a Next.js web app with three parts: a public site (landing page and gift catalog), a login for administrators, and an admin panel to manage the catalog's products. Data and authentication are served by Supabase; product images are hosted on Cloudinary. Changes to the database schema are made through SQL migration files applied by hand in Supabase. The site's content is in Spanish.

Most of the existing behaviour is not specified yet: it is extracted into its module when a task first touches it (see each module's Open points and [AGENTS.md](../../AGENTS.md) §10.4).

## Process docs

| Document | Purpose | Version |
|---|---|---|
| [CONVENTIONS.md](CONVENTIONS.md) | Project-wide conventions (stack, style, structure, testing, dependencies) | v0.9 |
| [CHANGELOG.md](CHANGELOG.md) | Change history, references only | — |
| [DEVIATIONS.md](DEVIATIONS.md) | Record of user decisions that contradict approved specs | — |
| [_TEMPLATE.md](_TEMPLATE.md) | Spec module template (template, not a module) | — |

## Modules

| Document | Code | Purpose | Version | Status |
|---|---|---|---|---|
| [CORE.md](CORE.md) | CORE | Shared application shell: root layout and metadata, global styles (fonts, design tokens, animations) and shared types | v0.1 | Draft |
| [SITE.md](SITE.md) | SITE | Public site: landing page and gift catalog | v0.1 | Draft |
| [AUTH.md](AUTH.md) | AUTH | Admin login, Supabase session handling and route protection | v1.0 | Approved |
| [ADMIN.md](ADMIN.md) | ADMIN | Admin panel: dashboard and product management, with image upload | v1.3 | Approved |
| [ENV.md](ENV.md) | ENV | Environment preflight: health-check script that verifies the runtime(s), their minimum versions and the test suite before work starts | v1.0 | Approved |
| [DATABASE.md](DATABASE.md) | DB | Database schema and migrations: hand-applied SQL migration files, the schema changes they apply and their application record | v2.1 | Approved |
| [TOOLING.md](TOOLING.md) | TOOL | Third-party development tools for AI agents: installation, configuration and usage rules (Impeccable) | v1.1 | Approved |

<!-- Modules are added as rows: | [<NAME>.md](<NAME>.md) | <CODE> | <approved purpose> | vX.Y | Draft/Approved | -->
