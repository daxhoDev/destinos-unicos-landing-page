← Back to [MAIN](MAIN.md)

# Public site

- **Module:** Public site
- **Module code:** SITE
- **Version:** v1.1
- **Status:** Approved
- **Last updated:** 2027-01-01

## Description

The public part of the site, under the `(users)` route group, which shares the public navbar and footer. It covers:
- the landing page at `/`: hero, featured gifts, about and reviews sections;
- the gift catalog at `/catalog`;
- the components and Supabase queries they use;
- the pages' own metadata and structured data (JSON-LD, the machine-readable description of the business and its products that search engines read).

Both pages are rendered on every request (dynamic rendering): their data is read from Supabase when the page is requested, never at build time. Site-wide metadata, the social preview image, `robots.txt` and `sitemap.xml` are in [CORE.md](CORE.md). The site's public data (URL, name, business details) comes from the site constants (REQ-CORE-003).

All UI text is in Spanish. Texts quoted in the requirements are exact. Prices are in CUP and are shown as `$<price>`.

## Requirements

### REQ-SITE-001 — Public layout

Every page of the `(users)` route group is rendered as the navbar (REQ-SITE-002), the page content, the footer (REQ-SITE-010) and the business structured data (REQ-SITE-013), in that order.

**Acceptance criteria**

- **AC-SITE-001-1**
  - **Given** the page `/` or `/catalog`
  - **When** it is rendered
  - **Then** it shows the navbar at the top, the page content and the footer at the bottom

### REQ-SITE-002 — Navbar

A navigation bar fixed at the top of every public page holds a brand link to `/`: a decorative 🎁 and "Destinos Únicos". On `/` it is transparent with white text while the page is scrolled to the very top. Otherwise, and on every other page, it has a translucent white background (`.glass`) with a shadow and dark text.

On `/`:
- on screens from the `lg` breakpoint up, the in-page links "Inicio" (`#hero`), "Regalos" (`#gifts`), "Sobre mí" (`#about`), "Opiniones" (`#reviews`) and "Contacto" (`#footer`), and a "Ver catálogo" link to `/catalog` styled as a button;
- on smaller screens, a menu button (`aria-label` "Abrir menú"). It opens a side menu (`aria-label` "Menú lateral") with the brand, a close button (`aria-label` "Cerrar menú"), the same five links and a "Ver catálogo" link to `/catalog` styled as a button. Choosing a link, the close button or the dimmed backdrop closes the menu.

On any other public page, from the `lg` breakpoint up, the bar shows an "Inicio" link to `/` with a back arrow.

**Acceptance criteria**

- **AC-SITE-002-1**
  - **Given** a desktop-width screen on `/`
  - **When** the page is rendered
  - **Then** the bar shows the brand link to `/`, the five in-page links with their targets, and a "Ver catálogo" link to `/catalog`
- **AC-SITE-002-2**
  - **Given** a mobile-width screen on `/`
  - **When** the user presses "Abrir menú" and then one of the links
  - **Then** the side menu opens with the five links and "Ver catálogo", and closes after the link is chosen
- **AC-SITE-002-3**
  - **Given** a desktop-width screen on `/catalog`
  - **When** the page is rendered
  - **Then** the bar shows the brand link and an "Inicio" link to `/`, and no in-page links
- **AC-SITE-002-4**
  - **Given** the navbar's source
  - **When** it is inspected
  - **Then** each "Ver catálogo" is a single link element (no `<button>` inside it), and the brand's 🎁 (in the bar and in the side menu) has `aria-hidden="true"`

### REQ-SITE-003 — Home page and hero

The home page `/` is a `<main>` with, in order, the hero, the featured gifts section (REQ-SITE-004), the about section (REQ-SITE-007) and the reviews section (REQ-SITE-008).

The hero (`id="hero"`) fills the screen height. Its background is the image `src/assets/gifts-bg.webp`, rendered with `next/image` (`fill`, `priority`, `sizes="100vw"`, `object-cover`, empty `alt` because it is decorative), under a 135° gradient overlay from `rgba(30, 58, 95, 0.85)` through `rgba(59, 130, 246, 0.8)` (40%) to `rgba(244, 114, 182, 0.8)`. On top, in white and centred:
- a decorative 🎁;
- the page's only `<h1>`, "Destinos Únicos";
- the text "Regalos y experiencias que dejan huella en cada ocasión" (the last four words in bold);
- a link to `#gifts` styled as a light button, "Descubre Nuestros Regalos" followed by a decorative ✨.

Eight decorative floating emojis and a bottom wave divider complete it. Every decorative emoji has `aria-hidden="true"`. The entrance animations stay as they are.

**Acceptance criteria**

- **AC-SITE-003-1**
  - **Given** the page `/`
  - **When** it is rendered
  - **Then** the hero shows "Destinos Únicos" as the page's only `<h1>`, the tagline, and a "Descubre Nuestros Regalos" link to `#gifts`, followed by the gifts, about and reviews sections
- **AC-SITE-003-2**
  - **Given** the hero's source
  - **When** it is inspected
  - **Then** the background image is a `next/image` with `fill`, `priority`, `sizes="100vw"` and `alt=""`, no inline `backgroundImage` style loads `gifts-bg.webp`, and the CTA is a single link element with no `<button>` inside it

### REQ-SITE-004 — Featured gifts section

The featured gifts section (`id="gifts"`) shows:
- a decorative 🎁;
- the `<h2>` "Nuestros Regalos Destacados";
- the text "Cada regalo está pensado para crear momentos especiales e inolvidables";
- the gift list (REQ-SITE-005) with the popular gifts;
- a "Ver catálogo completo →" link to `/catalog` styled as a button;
- a bottom wave divider.

The popular gifts come from `getPopularGifts()` (`src/lib/queries/home/getPopularGifts.ts`). It opts out of caching and reads from the `gifts` table the rows with `is_active` and `is_popular` true, newest first (`created_at` descending), at most 3. It maps `image_url` to `imageUrl`. On a query error it logs the error and returns an empty list.

**Acceptance criteria**

- **AC-SITE-004-1**
  - **Given** active popular gifts in Supabase
  - **When** `/` is rendered
  - **Then** the section shows "Nuestros Regalos Destacados" and at most the three newest active popular gifts, and a "Ver catálogo completo →" link to `/catalog` (a single link element, no `<button>` inside it)
- **AC-SITE-004-2**
  - **Given** the gifts query returns an error
  - **When** `/` is rendered
  - **Then** the error is logged on the server and the section shows no gifts

### REQ-SITE-005 — Gift list and gift card

The gift list shows gifts in a grid (1 column, 2 from `sm`, 3 from `md`). When given a category, it shows only the gifts of that category. Activating a card opens the gift modal (REQ-SITE-006) for that gift.

Each card shows:
- the gift's image, 176×176, `alt` the gift name. A spinner is shown until the image loads. When the gift has no image, a brand gradient box with a decorative 🎁 is shown instead, and no `<img>` is rendered (the card never requests `/placeholder.jpg` or any other missing file);
- the gift name as a heading: `<h3>` on `/` (under the section's `<h2>`) and `<h2>` on `/catalog` (under the page's `<h1>`), with the same look on both;
- the price `$<price>` in a gradient badge.

The whole card is clickable. The gift name inside the heading is also a `<button type="button">` that opens the modal, so the card can be reached and opened with the keyboard (Tab, then Enter or Space), with a visible focus indicator.

**Acceptance criteria**

- **AC-SITE-005-1**
  - **Given** a list of gifts and a selected category
  - **When** the list is rendered
  - **Then** only the gifts of that category are shown, each with its image (alt = name), name and `$<price>`
- **AC-SITE-005-2**
  - **Given** a gift card
  - **When** the user clicks anywhere on it, or focuses its name button with Tab and presses Enter
  - **Then** the gift modal opens for that gift
- **AC-SITE-005-3**
  - **Given** a gift with no image
  - **When** its card is rendered
  - **Then** a gradient box with 🎁 (`aria-hidden="true"`) is shown, no `<img>` is rendered for it, and no request is made for `/placeholder.jpg`
- **AC-SITE-005-4**
  - **Given** the pages `/` and `/catalog`
  - **When** their HTML is inspected
  - **Then** the gift names are `<h3>` elements on `/` and `<h2>` elements on `/catalog`

### REQ-SITE-006 — Gift modal

The gift modal covers the page with a dimmed, blurred backdrop. Clicking the backdrop closes it. Its card shows:
- a close button ✕ (`aria-label` "Cerrar");
- the gift's image (`alt` the gift name, `sizes="(max-width: 768px) 100vw, 50vw"`), which fills the left half on desktop and the top on mobile. When the gift has no image, the brand gradient box with a decorative 🎁 is shown instead, with no `<img>`;
- a decorative 🎁;
- the gift name (`<h3>`);
- the price `$<price>`;
- the description;
- a "Consultar" link styled as a button, followed by a decorative 💬. It opens in a new tab (`rel="noopener noreferrer"`) `https://wa.me/+5359573660?text=Hola,%20me%20interesa%20el%20regalo%20"<name>"`, where `<name>` is the gift name with its spaces replaced by `%20`;
- a "Cerrar" button that closes the modal.

**Acceptance criteria**

- **AC-SITE-006-1**
  - **Given** the modal open for a gift
  - **When** it is rendered
  - **Then** it shows the gift's image (or the gradient box if it has none), name, `$<price>`, description, the "Consultar" WhatsApp link with the gift name in the message, and the "Cerrar" button
- **AC-SITE-006-2**
  - **Given** the modal open
  - **When** the user clicks the backdrop, ✕ or "Cerrar"
  - **Then** the modal closes
- **AC-SITE-006-3**
  - **Given** the modal's source
  - **When** it is inspected
  - **Then** "Consultar" is a single link element with no `<button>` around or inside it, and the 🎁 and 💬 have `aria-hidden="true"`

### REQ-SITE-007 — About section

The about section (`id="about"`) shows:
- a decorative 💫;
- the `<h2>` "Sobre Destinos Únicos";
- the text "Creamos momentos inolvidables a través de regalos y experiencias únicas para cada ocasión especial.";
- three cards, each with a decorative icon, an `<h3>` title and a text:
  - 💝 "Quién soy": "Soy Yari, apasionada por sorprender y alegrar a las personas con detalles originales y personalizados.";
  - 🎁 "Qué hago": "Ofrezco regalos y experiencias únicas, pensadas para cada persona y momento especial.";
  - ✨ "Por qué contactarme": "Te ayudo a crear recuerdos inolvidables y a sorprender a quienes más quieres con detalles únicos.".

Every icon has `aria-hidden="true"`.

**Acceptance criteria**

- **AC-SITE-007-1**
  - **Given** the page `/`
  - **When** the about section is rendered
  - **Then** it shows "Sobre Destinos Únicos", the intro text and the three cards with the titles and texts above, with their icons `aria-hidden="true"`

### REQ-SITE-008 — Reviews section

The reviews come from `getReviews()` (`src/lib/queries/home/getReviews.ts`). It reads the rows of the `reviews` table with `is_active` true, newest first, and maps `image_url` to `imageUrl`. On a query error it returns an empty list. When the list is empty, the section is not rendered at all.

Otherwise the section (`id="reviews"`) shows:
- a decorative ⭐;
- the `<h2>` "Lo que dicen nuestros clientes";
- the text "La satisfacción de quienes confían en nosotros es nuestro mayor regalo";
- a looping slider (`keen-slider`) showing one review at a time, with "Anterior" and "Siguiente" buttons and one dot per review (`aria-label` "Ir a opinión <n>"). The current dot is highlighted.

Each review shows:
- the client's photo (`alt` "Foto de <client>"), with a spinner until it loads. When the review has no photo, a gradient circle with the client's initial is shown instead, with no `<img>`;
- the text in curly quotes;
- the client's name.

**Acceptance criteria**

- **AC-SITE-008-1**
  - **Given** active reviews in Supabase
  - **When** `/` is rendered
  - **Then** the section shows the heading and one review at a time, and "Anterior", "Siguiente" and the dots change the review shown
- **AC-SITE-008-2**
  - **Given** no active reviews, or a query error
  - **When** `/` is rendered
  - **Then** the page has no reviews section and no "Lo que dicen nuestros clientes" heading
- **AC-SITE-008-3**
  - **Given** a review with no photo
  - **When** it is rendered
  - **Then** a circle with the client's initial is shown, no `<img>` is rendered for it, and no request is made for `/placeholder.jpg`

### REQ-SITE-009 — Catalog page

`/catalog` loads every active gift with `getGifts()` (`src/lib/queries/getGifts.ts`): rows of `gifts` with `is_active` true, newest first, `image_url` mapped to `imageUrl`. On a query error it logs the error and returns an empty list. The page shows:
- a decorative 🎁;
- the page's only `<h1>`, "Catálogo de Regalos", with the look of the other section titles;
- the text "Explora nuestra colección completa de regalos y experiencias";
- a category selector with the buttons "Románticos" (💕), "Fechas Especiales" (🎉) and "Cumpleaños" (🎂). "Románticos" is selected at first, and the selected button is highlighted. Every emoji has `aria-hidden="true"`;
- the gift list (REQ-SITE-005) filtered by the selected category;
- the text "¿Buscas algo diferente?" and the link "¡Contáctanos para opciones personalizadas!" followed by a decorative 💬 (`aria-hidden="true"`). The link opens `https://wa.me/+5359573660?text=Hola,%20me%20gustaría%20encargar%20un%20regalo%20personalizado!` in a new tab (`rel="noopener noreferrer"`).

**Acceptance criteria**

- **AC-SITE-009-1**
  - **Given** active gifts of several categories
  - **When** `/catalog` is opened
  - **Then** "Catálogo de Regalos" is the page's only `<h1>`, "Románticos" is selected and only romantic gifts are shown
- **AC-SITE-009-2**
  - **Given** `/catalog` open
  - **When** the user selects "Cumpleaños"
  - **Then** only birthday gifts are shown and "Cumpleaños" is highlighted
- **AC-SITE-009-3**
  - **Given** `/catalog`
  - **When** it is rendered
  - **Then** it shows the "¿Buscas algo diferente?" text and the contact link to the WhatsApp URL above, opening in a new tab

### REQ-SITE-010 — Footer

The footer (`id="footer"`) has a top wave divider and, on a dark background, three columns:
- brand: a decorative 🎁, "Destinos Únicos" and "Regalos y experiencias que dejan huella en cada ocasión especial.";
- "Contacto" (`<h2>`):
  - the phone "+53 59573660" (link `tel:+5359573660`);
  - the email "yrd261180@gmail.com" (link `mailto:yrd261180@gmail.com`);
  - the address "Calle 9 No. 17 entre 6 y 10, Ciudad Jardín, Holguín, Cuba";
  - each item with a decorative icon;
- "Redes Sociales" (`<h2>`): links to Instagram (`https://www.instagram.com/yaritzar8011?igsh=MTBscDF0bmw3OXJw`, `aria-label` "Instagram") and Facebook (`https://www.facebook.com/share/175uXcUorm/`, `aria-label` "Facebook"), opening in a new tab.

Below them: "© {year} Destinos Únicos. Todos los derechos reservados. Hecho con 💝 por Dax'ho.", where `{year}` is the current year and the 💝 is decorative.

The two column headings keep their current look. Every decorative emoji has `aria-hidden="true"`.

**Acceptance criteria**

- **AC-SITE-010-1**
  - **Given** any public page
  - **When** the footer is rendered
  - **Then** it shows the brand, the phone, email and address with their links, the Instagram and Facebook links, and the copyright line with the current year
- **AC-SITE-010-2**
  - **Given** the footer's source
  - **When** it is inspected
  - **Then** "Contacto" and "Redes Sociales" are `<h2>` elements, there is no `<h4>`, and the 🎁, the contact icons and the 💝 have `aria-hidden="true"`

### REQ-SITE-011 — Button component

`src/components/button.tsx` renders a rounded pill with two variants:
- default: blue-pink shimmer gradient (`.btn-shimmer`), white text;
- `light`: translucent white with a white border.

Both lift slightly on hover and show a pink focus ring. Without an `href` it renders a `<button>` that calls `onClick`. With an `href` it renders a single link element with the same look:
- a `next/link` for internal paths starting with `/`;
- a plain `<a>` for in-page anchors (`#…`) and external URLs;
- external links open in a new tab with `rel="noopener noreferrer"`.

On the public pages, a link that looks like a button uses this link form, never a `<button>` inside an `<a>` or an `<a>` inside a `<button>`.

**Acceptance criteria**

- **AC-SITE-011-1**
  - **Given** the Button with an `href`
  - **When** it is rendered
  - **Then** the output is a single `<a>` with the button's look and no `<button>` element
- **AC-SITE-011-2**
  - **Given** the Button without an `href`
  - **When** it is clicked
  - **Then** it is a `<button>` and calls `onClick`

### REQ-SITE-012 — Page metadata

Each public page exports its own metadata, on top of the site-wide metadata (REQ-CORE-004). Each keeps `og:site_name`, `og:type`, the social preview image and `twitter:card`.

Home `/` (`src/app/(users)/page.tsx`):
- canonical URL `/`;
- Open Graph URL `/`;
- title and description: the site-wide defaults.

Catalog `/catalog` (`src/app/(users)/catalog/page.tsx`):
- title "Catálogo de Regalos" (through the template: "Catálogo de Regalos | Destinos Únicos");
- description "Explora nuestro catálogo de regalos románticos, de cumpleaños y para fechas especiales. Envíos en Holguín, Cuba. Encarga por WhatsApp.";
- canonical URL `/catalog`;
- Open Graph URL `/catalog`;
- Open Graph and Twitter title "Catálogo de Regalos | Destinos Únicos" and the same description.

**Acceptance criteria**

- **AC-SITE-012-1**
  - **Given** the page `/`
  - **When** its `<head>` is inspected
  - **Then** `<link rel="canonical">` and `og:url` are `https://destinos-unicos.vercel.app` (the site root)
- **AC-SITE-012-2**
  - **Given** the page `/catalog`
  - **When** its `<head>` is inspected
  - **Then** `<title>`, `og:title` and `twitter:title` are "Catálogo de Regalos | Destinos Únicos", the `description`, `og:description` and `twitter:description` are the catalog description above, `<link rel="canonical">` and `og:url` are `https://destinos-unicos.vercel.app/catalog`, and `og:site_name`, `og:type`, `og:image`, `twitter:card` and `twitter:image` are present

### REQ-SITE-013 — Business structured data

The public layout renders one `<script type="application/ld+json">` with a schema.org `LocalBusiness` object, built from the site constants (REQ-CORE-003):
- `name`: "Destinos Únicos";
- `description`: the site-wide description (REQ-CORE-004);
- `url`: the site URL;
- `image`: the absolute URL of the social preview image (REQ-CORE-005);
- `telephone`: `+5359573660`;
- `email`: `yrd261180@gmail.com`;
- `address`: a `PostalAddress` with `streetAddress` "Calle 9 No. 17 entre 6 y 10, Ciudad Jardín", `addressLocality` "Holguín", `addressRegion` "Holguín" and `addressCountry` "CU";
- `areaServed`: "Holguín";
- `sameAs`: the Instagram and Facebook URLs.

It has no opening hours, coordinates or price range. It appears on every public page and on no `/admin` or `/auth` page.

**Acceptance criteria**

- **AC-SITE-013-1**
  - **Given** the page `/` or `/catalog`
  - **When** its HTML is inspected
  - **Then** it holds exactly one JSON-LD script whose object has `@context` `https://schema.org`, `@type` `LocalBusiness` and the fields and values above
- **AC-SITE-013-2**
  - **Given** the login page `/auth/login`
  - **When** its HTML is inspected
  - **Then** it holds no `LocalBusiness` JSON-LD

### REQ-SITE-014 — Product list structured data

`/catalog` renders a second JSON-LD script with a schema.org `ItemList` of every active gift, whatever category is selected. It is built from the same `getGifts()` result the page already loads (no extra query, nothing at build time). Gifts keep their list order, and each is a `ListItem` with `position` (1-based) and an `item` of type `Product` with:
- `name`;
- `description`;
- `image`: the gift's image URL, left out when the gift has no image;
- `offers`: an `Offer` with `price` (the gift's price), `priceCurrency` "CUP" and `url` `https://destinos-unicos.vercel.app/catalog`.

When the list is empty, the script is not rendered. Every JSON-LD script on the site (this one and REQ-SITE-013) escapes `<` in the serialised JSON as `\u003c`, so that data such as a gift name can never close the script tag.

**Acceptance criteria**

- **AC-SITE-014-1**
  - **Given** active gifts of several categories
  - **When** `/catalog` is rendered
  - **Then** its HTML holds an `ItemList` JSON-LD with one `ListItem` per active gift (all categories), each with a `Product` holding name, description, image (when the gift has one) and an `Offer` in `CUP`
- **AC-SITE-014-2**
  - **Given** no active gifts, or a query error
  - **When** `/catalog` is rendered
  - **Then** its HTML holds no `ItemList` JSON-LD
- **AC-SITE-014-3**
  - **Given** a gift whose name contains `</script>`
  - **When** `/catalog` is rendered
  - **Then** the JSON-LD script is not broken: the `<` is serialised as `\u003c`

### REQ-SITE-015 — Semantic HTML of the public pages

On every public page:
- there is exactly one `<h1>`, and no heading level is skipped going down (an `<h3>` only follows an `<h2>`, and so on);
- no link contains a `<button>` and no `<button>` contains a link;
- every `<img>` has an `alt` attribute (empty only for decorative images);
- every emoji used as decoration is inside an element with `aria-hidden="true"`.

**Acceptance criteria**

- **AC-SITE-015-1**
  - **Given** the pages `/` and `/catalog` (with the gift modal closed)
  - **When** their heading outline is inspected
  - **Then** each has exactly one `<h1>` and no skipped heading level
- **AC-SITE-015-2**
  - **Given** the public components and pages (`src/app/(users)/`, `src/components/` files directly in it, `src/components/catalog/`, `src/components/home/`)
  - **When** their source is inspected
  - **Then** no link wraps a button or the reverse, every image has `alt`, and every emoji is inside an `aria-hidden="true"` element

## Implementation phases

| Phase | Title | Status | REQ-IDs covered |
|---|---|---|---|
| PH-SITE-1 | Existing behaviour | Done | REQ-SITE-001, REQ-SITE-002, REQ-SITE-003, REQ-SITE-004, REQ-SITE-005, REQ-SITE-006, REQ-SITE-007, REQ-SITE-008, REQ-SITE-009, REQ-SITE-010, REQ-SITE-011 |
| PH-SITE-2 | SEO: page metadata, structured data and technical audit fixes | Planned | REQ-SITE-001, REQ-SITE-002, REQ-SITE-003, REQ-SITE-004, REQ-SITE-005, REQ-SITE-006, REQ-SITE-007, REQ-SITE-008, REQ-SITE-009, REQ-SITE-010, REQ-SITE-011, REQ-SITE-012, REQ-SITE-013, REQ-SITE-014, REQ-SITE-015 |

PH-SITE-1 records the behaviour of the existing code (AGENTS.md §10.4). The requirements above describe the target state. PH-SITE-2 adds REQ-SITE-012 to REQ-SITE-015 and makes these changes to the existing behaviour:
- the public layout renders the business JSON-LD (001);
- every button-looking link becomes a single link element, through the Button's `href` form: "Ver catálogo" (002), the hero CTA (003), "Ver catálogo completo →" (004), "Consultar" (006), and the Button itself (011);
- the hero background becomes a `next/image` with `priority` (003);
- missing images show a gradient fallback instead of requesting the non-existent `/placeholder.jpg` (005, 006, 008);
- gift cards can be opened with the keyboard, and the gift name is an `<h2>` on `/catalog` (005);
- the reviews section is hidden when there are no reviews (008);
- the catalog title becomes the page's `<h1>` (009);
- the footer headings change from `<h4>` to `<h2>` with the same look (010);
- decorative emojis get `aria-hidden="true"` wherever they lacked it (002, 003, 006, 007, 009, 010).

The look of the pages does not change, apart from the fallbacks for missing images. The entrance animations and image spinners stay as they are.

PH-SITE-2 installs no dependency and keeps both pages dynamic. It starts after PH-CORE-3 ([CORE.md](CORE.md)), whose site constants it uses, within the same task (`feat/seo`).

**Verification.** No automated tests are added: the app test suite does not exist yet (PH-ADMIN-3, DEV-003), and the Node suite does not cover app code (see Testing in [CONVENTIONS.md](CONVENTIONS.md)). The Reviewer checks the source-level criteria by reading the code and runs `pnpm lint` and `pnpm build`. The public pages read Supabase, which the local network cannot reach. So the user confirms the rendered criteria at STOP 2 on the production deployment only (`https://destinos-unicos.vercel.app`, with the Supabase environment variables set), not on a preview deployment, whose image URLs use the preview host (see Verification in [CORE.md](CORE.md)). The user checks the pages, the `<head>` tags and the JSON-LD there (for example with a structured data validator).

