import fs from 'node:fs/promises';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite';
import { DEFAULT_RESTAURANT_CONFIG } from './src/config/restaurantConfig.ts';

function isPlaceholder(value: string): boolean {
  const trimmed = value.trim();
  return trimmed === '' || trimmed.toUpperCase().startsWith('TODO_CLIENT');
}

function resolveSiteUrl(): string {
  const raw =
    process.env.SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '');
  return raw.replace(/\/+$/, '');
}

function buildRestaurantJsonLd(siteUrl: string): Record<string, unknown> {
  const cfg = DEFAULT_RESTAURANT_CONFIG;
  const openingHoursSpecification = cfg.openingHoursSchedule
    .filter((day) => !day.isClosed)
    .flatMap((day) =>
      day.windows.map((w) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: day.schemaDay,
        opens: w.schemaOpen24,
        closes: w.schemaClose24,
      }))
    );

  const sameAs = [cfg.contact.social.instagramUrl, cfg.contact.social.facebookUrl].filter(
    (url): url is string => typeof url === 'string' && !isPlaceholder(url)
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: cfg.brand.name,
    description: cfg.seo.description,
    image: siteUrl ? `${siteUrl}/og-image.jpg` : '/og-image.jpg',
    ...(siteUrl ? { url: siteUrl } : {}),
    telephone: cfg.contact.phoneDisplay,
    email: cfg.contact.email,
    servesCuisine: cfg.seo.servesCuisine,
    priceRange: cfg.seo.priceRange,
    acceptsReservations: true,
    menu: siteUrl ? `${siteUrl}/#menu` : '#menu',
    address: {
      '@type': 'PostalAddress',
      streetAddress: cfg.contact.addressLines.join(', '),
      addressLocality: cfg.contact.cityCountry,
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: cfg.seo.geo.latitude,
      longitude: cfg.seo.geo.longitude,
    },
    ...(!isPlaceholder(cfg.contact.googleMapsDirectionsUrl)
      ? { hasMap: cfg.contact.googleMapsDirectionsUrl }
      : {}),
    openingHoursSpecification,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

function maisonSeoPlugin(): Plugin {
  const outDir = path.resolve(import.meta.dirname, 'dist');

  return {
    name: 'maison-seo-plugin',
    transformIndexHtml(html, ctx) {
      const siteUrl = resolveSiteUrl();
      const tags: HtmlTagDescriptor[] = [];

      if (siteUrl) {
        tags.push(
          {
            tag: 'link',
            attrs: { rel: 'canonical', href: `${siteUrl}/` },
            injectTo: 'head',
          },
          {
            tag: 'meta',
            attrs: { property: 'og:url', content: `${siteUrl}/` },
            injectTo: 'head',
          }
        );
      }

      // Preload hashed responsive hero AVIF asset in production bundle for LCP
      if (ctx.bundle) {
        const heroEntries = Object.keys(ctx.bundle)
          .map((fileName) => {
            const match = /^assets\/hero-(\d+)-[^.]+\.avif$/.exec(fileName);
            return match ? { fileName: `/${fileName}`, width: Number(match[1]) } : null;
          })
          .filter((entry): entry is { fileName: string; width: number } => entry !== null)
          .sort((a, b) => a.width - b.width);

        if (heroEntries.length > 0) {
          tags.push({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'image',
              type: 'image/avif',
              imagesrcset: heroEntries.map((e) => `${e.fileName} ${e.width}w`).join(', '),
              imagesizes: '100vw',
              fetchpriority: 'high',
            },
            injectTo: 'head',
          });
        }
      }

      const jsonLd = buildRestaurantJsonLd(siteUrl);
      tags.push({
        tag: 'script',
        attrs: { type: 'application/ld+json' },
        children: JSON.stringify(jsonLd),
        injectTo: 'head',
      });

      const resolvedHtml = siteUrl
        ? html.replaceAll('content="/og-image.jpg"', `content="${siteUrl}/og-image.jpg"`)
        : html;

      return { html: resolvedHtml, tags };
    },
    async closeBundle() {
      const siteUrl = resolveSiteUrl();
      if (!siteUrl) return;
      try {
        await fs.mkdir(outDir, { recursive: true });
        await fs.writeFile(
          path.join(outDir, 'robots.txt'),
          `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`,
          'utf8'
        );
        const lastmod = new Date().toISOString().split('T')[0];
        await fs.writeFile(
          path.join(outDir, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteUrl}/</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`,
          'utf8'
        );
      } catch {
        // Ignore write errors in non-build contexts
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), maisonSeoPlugin()],
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('/react/') || id.includes('/react-dom/'))
              return 'vendor-react';
            if (id.includes('/motion/') || id.includes('/framer-motion/'))
              return 'vendor-motion';
            if (id.includes('/zod/')) return 'vendor-zod';
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
