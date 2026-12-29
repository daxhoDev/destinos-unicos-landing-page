# Destinos Únicos

Website for original gifts and personalised experiences, with delivery in Havana, Cuba.

## Overview

A [Next.js](https://nextjs.org) web app, bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app), with three parts:

- a public site: the landing page and the gift catalog;
- a login for administrators;
- an admin panel to manage the catalog's products.

Data and authentication are served by [Supabase](https://supabase.com); product images are hosted on [Cloudinary](https://cloudinary.com). The site's content is in Spanish.

The full specification is in [docs/sdd/MAIN.md](docs/sdd/MAIN.md).

## Requirements

- [Node.js](https://nodejs.org)
- [pnpm](https://pnpm.io) (the only package manager used by the project)

## Installation

```bash
pnpm install
```

## Development

Run the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the home page by modifying `src/app/(users)/page.tsx`. The page auto-updates as you edit the file.

The fonts (Poppins and Playfair Display) are loaded from [Google Fonts](https://fonts.google.com) by a CSS import in `src/styles/globals.css`.

Other scripts:

```bash
pnpm build   # production build
pnpm start   # serve the production build
pnpm lint    # run ESLint
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
