# Maison Restaurant

Production-grade, config-driven website for **Maison Restaurant** built with React 19, Vite 8, Tailwind CSS 4, TypeScript, and Vercel Serverless Functions.

## Prerequisites

- **Node.js**: `>= 22`
- **npm**: `10+`
- **Vercel CLI** (for local testing of `/api/*` serverless routes): `npm i -g vercel`

## Local Setup

1. Install exact locked dependencies:
   ```bash
   npm ci
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
   Or run with Vercel Functions enabled locally:
   ```bash
   vercel dev
   ```

## Scripts

- `npm run dev` — Start Vite dev server on port 3000
- `npm run build` — Run placeholder safety check (`prebuild`) and build production bundle to `dist/`
- `npm run preview` — Preview production build locally
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
- `npm run lint` — ESLint check with zero warnings allowed
- `npm run format` — Prettier formatting check
- `npm test` — Run Vitest unit & API handler tests
- `npm run test:e2e` — Run Playwright end-to-end smoke tests
- `npm run optimize-images` — Generate responsive AVIF & WebP image variants from `assets-src/`

## Customizing Restaurant Content

All business details—brand name, palette, typography, structured weekday opening hours, menu items, prices, photography, legal disclosures (FSSAI & GSTIN), and contact/WhatsApp settings—live in `src/config/restaurantConfig.ts`.

Any fields still awaiting real client details are marked with `TODO_CLIENT:` and tracked in `CLIENT_CONTENT_CHECKLIST.md`. Production builds (`VERCEL_ENV=production`) enforce `scripts/check-placeholders.mjs` to block shipping placeholder content.

## Deployment to Vercel

1. Connect the repository to Vercel (Framework: **Vite**, Build Command: `npm run build`, Output Directory: `dist`, Node.js: **22.x**).
2. Configure environment variables (`SITE_URL`, `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO`, and optional `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `VITE_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`) separately for **Production** and **Preview**.
3. Deploy and verify `/api/reservation` and `/api/contact` email delivery.
