# Maison Restaurant — Client & Operations Handover

## 1. Editing Restaurant Content (`src/config/restaurantConfig.ts`)

All restaurant facts, branding, menu items, prices, opening hours, legal details, and contact channels live in **`src/config/restaurantConfig.ts`**:

- **Brand & Colors**: Edit `brand` and `theme.colors`. Theme tokens (`charcoal`, `ivory`, `gold`, `goldAccessible`, `goldHover`, `surfaceDark`, `success`, `danger`) automatically apply across CSS variables.
- **Contact & Maps**: Update `contact.addressLines`, `contact.phoneDisplay`, `contact.phoneRaw`, `contact.whatsappNumber` (international digits without `+`, e.g. `919820011223`), `contact.email`, `contact.googleMapsDirectionsUrl`, and `contact.googleMapsEmbedUrl` (optional iframe embed URL).
- **Menu, Prices & GST**: Update `menu.items`. Set `ordering.pricesIncludeGst` (`true` or `false`) and `ordering.taxLabel` to match your billing policy.
- **Opening Hours**: Edit `openingHoursSchedule` per weekday (`dayIndex`: `0` = Sunday … `6` = Saturday). Hero hours, Contact hours, Footer hours, Reservation IST slot filtering, and JSON-LD structured data all derive directly from `openingHoursSchedule`.
- **Offers & Guest Reviews**:
  - Add real seasonal packages under `offers.items` (the Offers section renders automatically once populated).
  - Add real customer reviews under `testimonials.items` with `verified: true` (the Testimonials section renders automatically once verified entries are present).
- **Legal Details**: Fill `legal.entityName`, `legal.fssaiLicense`, `legal.gstin`, and `privacyPolicy.lastUpdated` / `termsOfService.lastUpdated`.

> **Important**: `VERCEL_ENV=production` builds automatically run `scripts/check-placeholders.mjs` and fail if any `TODO_CLIENT`, `.example`, or placeholder words remain in `src/config/restaurantConfig.ts` or `dist/index.html`.

---

## 2. Updating Photography

1. Place high-resolution `.jpg` or `.png` originals in `assets-src/` (minimum **1920 px wide** for hero photographs; minimum **1200 px wide** for dish/room shots).
2. Run:
   ```bash
   npm run optimize-images
   ```
   This script converts originals into responsive **AVIF** and **WebP** files (`480w`, `800w`, `1280w`, `1920w`) in `src/assets/optimized/` and updates `src/assets/imageManifest.ts`, `public/og-image.jpg`, and favicons.
3. Reference the asset key (`imageKey`) inside `src/config/restaurantConfig.ts`.

---

## 3. Environment Variables (Vercel Project Settings)

Configure separate values for **Production** and **Preview** environments in **Vercel → Project → Settings → Environment Variables** (server-side variables must **not** start with `VITE_`):

| Variable                   | Required | Purpose                                                                                                                                 |
| -------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`                 | Yes      | Canonical site origin (e.g. `https://maisonrestaurant.in`), used for OG tags, canonical links, JSON-LD, `robots.txt`, and `sitemap.xml` |
| `RESEND_API_KEY`           | Yes      | Resend API key for live reservation & enquiry emails                                                                                    |
| `MAIL_FROM`                | Yes      | Verified Resend sender identity (e.g. `Maison Restaurant <bookings@yourdomain.in>`)                                                     |
| `MAIL_TO`                  | Yes      | Restaurant reservations / hospitality inbox email                                                                                       |
| `UPSTASH_REDIS_REST_URL`   | Optional | Upstash Redis URL for distributed rate limiting & sequential `MAI-YYYY-XXXX` booking IDs                                                |
| `UPSTASH_REDIS_REST_TOKEN` | Optional | Upstash Redis REST token                                                                                                                |
| `VITE_TURNSTILE_SITE_KEY`  | Optional | Cloudflare Turnstile public site key                                                                                                    |
| `TURNSTILE_SECRET_KEY`     | Optional | Cloudflare Turnstile server secret key                                                                                                  |

---

## 4. Redeploying & Local Development

- **Local frontend dev**: `npm run dev` (runs Vite on port `3000`)
- **Local full-stack dev with `/api/*`**: `npx vercel dev`
- **Verification before pushing**:
  ```bash
  npm ci && npm run typecheck && npm run lint && npm test && npm run build
  ```
- **Deploy**: Push to the connected GitHub `main` branch (auto-deploys to Vercel Production), or trigger a redeploy in the Vercel Dashboard after environment variable changes.
- **Vercel Build Settings**: Framework preset `Vite`, Build Command `npm run build`, Output Directory `dist`, Node.js version `22.x`.

---

## 5. Accounts to Transfer to Client

1. **GitHub Repository** (source code & CI workflow)
2. **Vercel Project** (hosting, analytics, speed insights, environment variables, domain redirects between `www` and apex with HTTPS)
3. **Domain Registrar DNS** (`A` / `CNAME` records + SPF/DKIM records for Resend email delivery)
4. **Resend Account** (verified sending domain & transactional email logs)
5. **Upstash Redis** (optional Marketplace integration for rate limiting / booking sequence numbers)
6. **Cloudflare Turnstile** (optional spam protection widget keys)
