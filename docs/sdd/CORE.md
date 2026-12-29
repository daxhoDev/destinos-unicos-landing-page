← Back to [MAIN](MAIN.md)

# Core

- **Module:** Core
- **Module code:** CORE
- **Version:** v0.1
- **Status:** Draft
- **Last updated:** 2026-12-29

> **Draft.** Specification is not finished. Decided items are kept as prose under "Decided so far" until requirements (`REQ-<CODE>-NNN`) and acceptance criteria are written; everything under "Open points" needs the user's decision before approval (`AGENTS.md` §6.3).

## Description

The application shell shared by every route group: the root layout and page metadata (`src/app/layout.tsx`), the global stylesheet with fonts, design tokens and animations (`src/styles/globals.css`), and the shared TypeScript types (`src/types.d.ts`).

## Requirements

### REQ-CORE-001 — Fonts

Fonts are loaded from Google Fonts through a CSS `@import` at the top of `src/styles/globals.css` (Poppins, weights 300–800, and Playfair Display, weights 600–800, with `display=swap`); the app does not use `next/font`. Poppins is the body font of every page: the `--font-body` design token is `"Poppins", system-ui, sans-serif` and the `body` element uses it.

**Acceptance criteria**

- **AC-CORE-001-1**
  - **Given** the global stylesheet `src/styles/globals.css`
  - **When** it is inspected
  - **Then** its first rule is an `@import` of a `https://fonts.googleapis.com/css2` URL requesting the families Poppins and Playfair Display, and no file under `src/` imports `next/font`
- **AC-CORE-001-2**
  - **Given** any page of the app
  - **When** it is rendered in a browser
  - **Then** the computed `font-family` of the `body` element starts with `Poppins`, followed by `system-ui, sans-serif`

## Implementation phases

| Phase | Title | Status | REQ-IDs covered |
|---|---|---|---|
| PH-CORE-1 | Existing documented behaviour | Done | REQ-CORE-001 |

## Open points

1. Playfair Display is imported but no style applies it: headings use the `font-heading` class, and no `--font-heading` token is defined in `src/styles/globals.css`. Which font headings should use is not established.
2. Pending extraction: the behaviour implemented in `src/app/layout.tsx`, `src/styles/globals.css` (except the fonts in REQ-CORE-001) and `src/types.d.ts` is not specified yet (AGENTS.md §10.4).
