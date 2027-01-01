← Back to [MAIN](MAIN.md)

# Authentication

- **Module:** Authentication
- **Module code:** AUTH
- **Version:** v1.1
- **Status:** Approved
- **Last updated:** 2027-01-01

## Description

Access to the admin panel: the login page under the `(auth)` route group (`/auth/login`), the Supabase clients and the environment variables they read, session handling, the current profile query, and the request proxy (`src/proxy.ts`) that guards the `/admin` and `/auth` routes.

All UI text is in Spanish. Texts quoted in the requirements are exact.

## Requirements

### REQ-AUTH-001 — Supabase clients and environment variables

`src/lib/supabase.tsx` creates the app's Supabase clients with `createServerClient` from `@supabase/ssr`. Both read the project URL from the environment variable `NEXT_PUBLIC_SUPABASE_URL` and the publishable key from `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. No other environment variable is read by this file, and the former names `SUPABASE_URL` and `SUPABASE_KEY` are not read anywhere in `src/`. Every environment the app runs in (the local `.env` and the production host) must define these two variables. The Cloudinary variables are not affected (REQ-ADMIN-009 in [ADMIN.md](ADMIN.md)).

- `createSupabaseServer()` returns a client for server code (Server Components, server actions, queries). It reads and writes cookies through Next.js `cookies()`. When writing cookies fails (a Server Component can't set cookies), the failure is ignored and no error is thrown.
- `createSupabaseMiddlewareClient(request)` returns `{ supabase, supabaseResponse }` for the request proxy (REQ-AUTH-006). It reads the request's cookies. When Supabase writes cookies, they are set on the request and on a new `supabaseResponse` (a `NextResponse.next` for that request), so the refreshed session reaches the browser.

**Acceptance criteria**

- **AC-AUTH-001-1**
  - **Given** `NEXT_PUBLIC_SUPABASE_URL` is `U` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is `K`
  - **When** `createSupabaseServer()` is called
  - **Then** `createServerClient` is called with `U` as the URL and `K` as the key
- **AC-AUTH-001-2**
  - **Given** `NEXT_PUBLIC_SUPABASE_URL` is `U` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is `K`
  - **When** `createSupabaseMiddlewareClient(request)` is called
  - **Then** `createServerClient` is called with `U` as the URL and `K` as the key
- **AC-AUTH-001-3**
  - **Given** a client from `createSupabaseServer()` whose cookie store throws when a cookie is set
  - **When** Supabase writes cookies through it
  - **Then** no error is thrown
- **AC-AUTH-001-4**
  - **Given** a client from `createSupabaseMiddlewareClient(request)`
  - **When** Supabase writes a cookie through it
  - **Then** the cookie is set on the request and on the returned `supabaseResponse`
- **AC-AUTH-001-5**
  - **Given** the repository
  - **When** the files under `src/` are searched
  - **Then** no code reads `process.env.SUPABASE_URL` or `process.env.SUPABASE_KEY`

### REQ-AUTH-002 — Login layout

Every page of the `(auth)` route group is rendered inside the auth layout:
- on screens from the `lg` breakpoint up, a decorative side panel (gradient background with floating circles) holding a "Volver al inicio" link to `/`, a gift icon, the heading "Destinos Únicos", the text "Regalos y experiencias que dejan huella en quienes más quieres" and "© {year} Destinos Únicos", where `{year}` is the current year;
- on smaller screens, instead of the panel, a "Volver" link to `/` above the content;
- the page content inside a centred white card.

**Acceptance criteria**

- **AC-AUTH-002-1**
  - **Given** any page under `(auth)`
  - **When** it is rendered
  - **Then** it shows the side panel with "Volver al inicio" (link to `/`), "Destinos Únicos", the tagline and "© {current year} Destinos Únicos", the mobile-only "Volver" link to `/`, and the page content inside the card

### REQ-AUTH-003 — Login page

`/auth/login` shows:
- the heading "Bienvenido de vuelta" and the text "Ingresa tus credenciales para acceder al panel";
- the field "Correo electrónico" (input `email`, type email, required, placeholder "tu@correo.com");
- the field "Contraseña" (input `password`, type password, required, placeholder "••••••••"), with a button that toggles the input between hidden and visible text;
- the submit button "Iniciar sesión", which reads "Iniciando sesión…" (with a spinner) and is disabled while the login runs;
- below the form, the text "¿Necesitas una cuenta? Contacta al administrador" ("Contacta al administrador" is plain text, not a link).

The form submits to the server action `handleLogin` (REQ-AUTH-004). The page does not display the error that action returns.

**Acceptance criteria**

- **AC-AUTH-003-1**
  - **Given** a visitor with no session
  - **When** they open `/auth/login`
  - **Then** the page shows "Bienvenido de vuelta", the fields "Correo electrónico" and "Contraseña", both required, and the button "Iniciar sesión"
- **AC-AUTH-003-2**
  - **Given** the login page
  - **When** the visitor clicks the password visibility button, and clicks it again
  - **Then** the password input becomes type text, and then type password again
- **AC-AUTH-003-3**
  - **Given** the login page
  - **When** the login is running
  - **Then** the submit button reads "Iniciando sesión…" and is disabled

### REQ-AUTH-004 — Login action

The server action `handleLogin(prevState, formData)`:
1. reads `email` and `password` from the form. If either is missing or empty, it returns `{ success: false, error: "Email y contraseña son requeridos" }`;
2. signs in through the query `login(email, password)` (`src/lib/queries/auth/login.tsx`), which calls Supabase `auth.signInWithPassword` on a client from `createSupabaseServer()` and returns `{ data }` or `{ error }`;
3. if sign-in fails, logs the error on the server and returns `{ success: false, error }` with the Supabase error message;
4. otherwise redirects to `/admin`.

**Acceptance criteria**

- **AC-AUTH-004-1**
  - **Given** a form with an empty email or an empty password
  - **When** `handleLogin` runs
  - **Then** it returns the error "Email y contraseña son requeridos" and does not call Supabase
- **AC-AUTH-004-2**
  - **Given** an email and password that Supabase rejects with message `M`
  - **When** `handleLogin` runs
  - **Then** the error is logged on the server and the result is `{ success: false, error: M }`
- **AC-AUTH-004-3**
  - **Given** an email and password that Supabase accepts
  - **When** `handleLogin` runs
  - **Then** the browser is redirected to `/admin`

### REQ-AUTH-005 — Current profile

`getCurrentProfile()` (`src/lib/queries/getCurrentProfile.ts`) gets the signed-in user with Supabase `auth.getUser` on a client from `createSupabaseServer()`, then reads that user's row from the table `profiles` (the single row whose `user_id` is the user's id). It returns `{ profile }`, where `profile` is a `Profile` (`src/types.d.ts`) with the row's `id`, `name`, `created_at` and `role` (`USER` or `ADMIN`) and the user's `email` from Supabase Auth. If getting the user fails (including when there is no session) or reading the profile fails (including when there is no row), it logs the error on the server and returns `null`.

**Acceptance criteria**

- **AC-AUTH-005-1**
  - **Given** a signed-in user with email `E` and a `profiles` row with name "Ana" and role `ADMIN`
  - **When** `getCurrentProfile()` is called
  - **Then** it returns `{ profile }` with name "Ana", role `ADMIN`, email `E` and the row's `id` and `created_at`
- **AC-AUTH-005-2**
  - **Given** `auth.getUser` returns an error (e.g. no session)
  - **When** `getCurrentProfile()` is called
  - **Then** it logs the error and returns `null` without reading `profiles`
- **AC-AUTH-005-3**
  - **Given** a signed-in user with no readable `profiles` row
  - **When** `getCurrentProfile()` is called
  - **Then** it logs the error and returns `null`

### REQ-AUTH-006 — Request proxy

`src/proxy.ts` exports the Next.js request proxy `proxy`. It runs on every request except those whose path starts with `_next/static`, `_next/image`, `api/webhooks` or `favicon.ico`, or ends with `.svg`, `.png`, `.jpg`, `.jpeg`, `.gif` or `.webp`. For each request it gets the user with `auth.getUser` on a client from `createSupabaseMiddlewareClient(request)` (REQ-AUTH-001), then:
- with no user and a path starting with `/admin`, it redirects to `/auth/login`;
- with a user and a path starting with `/auth`, it redirects to `/admin`;
- otherwise it returns `supabaseResponse`, which carries any refreshed session cookies.

**Acceptance criteria**

- **AC-AUTH-006-1**
  - **Given** no signed-in user
  - **When** a request for `/admin` or any path under it reaches the proxy
  - **Then** it is redirected to `/auth/login`
- **AC-AUTH-006-2**
  - **Given** a signed-in user
  - **When** a request for `/auth/login` reaches the proxy
  - **Then** it is redirected to `/admin`
- **AC-AUTH-006-3**
  - **Given** any user, signed in or not
  - **When** a request for a public path such as `/` or `/catalog` reaches the proxy
  - **Then** the proxy returns `supabaseResponse` with no redirect

### REQ-AUTH-007 — Login pages kept out of search results

The auth layout (`src/app/(auth)/layout.tsx`) exports `metadata` with `robots: { index: false }`, so every page of the `(auth)` route group carries a `robots` meta tag with `noindex` and search engines do not list it. `robots.txt` also asks crawlers not to visit `/auth` (REQ-CORE-006 in [CORE.md](CORE.md)).

**Acceptance criteria**

- **AC-AUTH-007-1**
  - **Given** the page `/auth/login`
  - **When** its HTML `<head>` is inspected
  - **Then** it has a `<meta name="robots">` whose content includes `noindex`

## Implementation phases

| Phase | Title | Status | REQ-IDs covered |
|---|---|---|---|
| PH-AUTH-1 | Existing behaviour | Done | REQ-AUTH-001, REQ-AUTH-002, REQ-AUTH-003, REQ-AUTH-004, REQ-AUTH-005, REQ-AUTH-006 |

PH-AUTH-1 records the behaviour extracted from the existing code (AGENTS.md §10.4). The requirements shown above are the target state: REQ-AUTH-001 includes the change of the environment variable names (from `SUPABASE_URL` and `SUPABASE_KEY` to `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`), which is made in PH-ADMIN-2 ([ADMIN.md](ADMIN.md)) and covered there.

REQ-AUTH-007 is implemented in PH-CORE-3 ([CORE.md](CORE.md)), task `feat/seo`.
