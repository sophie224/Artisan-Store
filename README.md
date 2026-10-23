# Artisan store

A small storefront for handmade goods, built with Next.js (App Router), React and Tailwind CSS.

## Features

- Product catalog with category filters and product detail pages
- Shopping cart saved in the browser, with a slide-out cart drawer
- Account registration and sign-in with hashed passwords and signed session cookies

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set `SESSION_SECRET` to a random string of at least 32 characters:

   ```bash
   cp .env.example .env.local
   openssl rand -base64 32
   ```

3. Start the dev server and open [http://localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` - start the dev server
- `npm run build` - production build
- `npm run start` - serve the production build
- `npm run lint` - run ESLint

## Notes

- Product data is static and lives in `lib/products.ts`.
- User accounts are stored in `data/users.json`, which is created on first sign-up and is not committed. This only works on a host with a persistent file system.
- Checkout is not implemented yet.
