# Client Content Checklist — Maison Restaurant

Before switching `VERCEL_ENV=production` live, replace every `TODO_CLIENT:` entry in `src/config/restaurantConfig.ts` (and verify the items below) with confirmed client details.

## 1. Brand & Legal Disclosures

- [ ] **Legal Restaurant Name**: Confirm `"Maison Restaurant"` or provide exact legal trading name (`brand.name`, `legal.entityName`).
- [ ] **Logo & Brand Colours**: Supply vector SVG logo if replacing the `"M"` monogram, and confirm palette (`#171717`, `#F6F1E8`, `#C5A46D`, `#E5D9C8`, `#FFFFFF`).
- [ ] **FSSAI Licence Number**: 14-digit FSSAI registration/licence number (`legal.fssaiLicense`).
- [ ] **GSTIN**: 15-character GST Identification Number (`legal.gstin`).
- [ ] **Privacy Policy & Terms**: Legal counsel review of `legal.privacyPolicy` and `legal.termsOfService`.

## 2. Location, Contact & Channels

- [ ] **Street Address & PIN**: Full physical address (`contact.addressLines`, `contact.cityCountry`).
- [ ] **Coordinates & Google Maps**: Exact `geo.latitude`, `geo.longitude`, `contact.googleMapsDirectionsUrl`, and optional `contact.googleMapsEmbedUrl`.
- [ ] **Phone Number**: Public restaurant landline/mobile (`contact.phoneDisplay`, `contact.phoneRaw`).
- [ ] **WhatsApp Number**: Business WhatsApp number with country code (`contact.whatsappNumber`, e.g., `919820012345`).
- [ ] **Public Email & Inbox**: Public contact email (`contact.email`) and Vercel `MAIL_TO` / `MAIL_FROM` domain setup in Resend.
- [ ] **Instagram & Facebook URLs**: Live profile URLs (`contact.social.instagramUrl`, `contact.social.facebookUrl`).

## 3. Opening Hours & Reservation Rules

- [ ] **Weekday Schedule**: Confirm split lunch/dinner hours and closed day (`openingHoursSchedule` in `src/config/restaurantConfig.ts`).
- [ ] **Minimum Lead Time & Max Party Size**: Confirm `minLeadMinutes` (currently `120`) and `maxPartySize` (currently `12`).

## 4. Menu, Pricing & Ordering

- [ ] **Menu Items & Prices**: Confirm all dishes, descriptions, INR prices, and `veg`/`non-veg` flags (`menu.items`).
- [ ] **GST Handling**: Confirm whether listed prices already include tax (`ordering.pricesIncludeGst`) or add GST on top.
- [ ] **Online Ordering Scope**: Confirm WhatsApp enquiry workflow vs future payment gateway checkout.

## 5. Photography & Social Proof

- [ ] **Hero Photo (`>= 1920px` wide)**: Replace `assets-src/hero_maison_dining_*.jpg` (currently `1376×768`) with real restaurant photography at least 1920 px wide, then run `npm run optimize-images`.
- [ ] **Interior, Kitchen & Dish Photos**: Replace remaining photos in `assets-src/` with real photography and re-run `npm run optimize-images`.
- [ ] **Verified Testimonials**: Add real guest reviews with written permission (`verified: true`) to `testimonials.items` (section stays hidden while empty/unverified).
- [ ] **Seasonal Offers**: Add real dining packages to `offers.items` or leave empty to keep the Offers section hidden.
