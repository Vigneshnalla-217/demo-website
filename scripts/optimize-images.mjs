import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const SOURCE_DIR = path.join(ROOT, 'assets-src');
const OUT_DIR = path.join(ROOT, 'src', 'assets', 'optimized');
const PUBLIC_DIR = path.join(ROOT, 'public');
const MANIFEST_PATH = path.join(ROOT, 'src', 'assets', 'imageManifest.ts');

const TARGET_WIDTHS = [480, 800, 1280, 1920];

const IMAGE_KEY_MAP = [
  { prefix: 'hero_maison_dining', key: 'hero' },
  { prefix: 'about_maison_interior', key: 'about' },
  { prefix: 'chef_plating_kitchen', key: 'chef' },
  { prefix: 'dish_truffle_kulcha', key: 'truffleKulcha' },
  { prefix: 'dish_saffron_sea_bass', key: 'saffronSeaBass' },
  { prefix: 'dish_lamb_rogan_jus', key: 'lambRoganJus' },
  { prefix: 'dish_chocolate_chai_tart', key: 'chocolateChaiTart' },
  { prefix: 'dish_burrata_heirloom', key: 'burrataHeirloom' },
  { prefix: 'dish_dimsum_truffle', key: 'dimsumTruffle' },
  { prefix: 'dish_saffron_risotto', key: 'saffronRisotto' },
  { prefix: 'dish_wok_noodles', key: 'wokNoodles' },
  { prefix: 'dish_malabar_biryani', key: 'malabarBiryani' },
  { prefix: 'drink_botanical_cocktail', key: 'botanicalCocktail' },
  { prefix: 'drink_tamarind_spritz', key: 'tamarindSpritz' },
];

function toCamel(str) {
  return str.replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase());
}

async function generateBrandIconsAndOg(heroFile) {
  await fs.mkdir(PUBLIC_DIR, { recursive: true });

  // 1200x630 OG image under 300 KB for WhatsApp & social previews
  await sharp(heroFile)
    .resize(1200, 630, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(path.join(PUBLIC_DIR, 'og-image.jpg'));

  const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" fill="#171717"/>
  <rect x="6" y="6" width="52" height="52" fill="none" stroke="#C5A46D" stroke-width="2"/>
  <rect x="52" y="6" width="6" height="6" fill="#C5A46D"/>
  <text x="32" y="42" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="600" fill="#F6F1E8">M</text>
</svg>`;

  await fs.writeFile(path.join(PUBLIC_DIR, 'favicon.svg'), svgIcon, 'utf8');

  const pngSizes = [
    { size: 32, name: 'favicon-32x32.png' },
    { size: 180, name: 'apple-touch-icon.png' },
    { size: 192, name: 'icon-192.png' },
    { size: 512, name: 'icon-512.png' },
  ];

  for (const { size, name } of pngSizes) {
    await sharp(Buffer.from(svgIcon))
      .resize(size, size)
      .png({ compressionLevel: 9 })
      .toFile(path.join(PUBLIC_DIR, name));
  }
}

async function run() {
  await fs.rm(OUT_DIR, { recursive: true, force: true });
  await fs.mkdir(OUT_DIR, { recursive: true });

  const files = (await fs.readdir(SOURCE_DIR)).filter((f) =>
    /\.(jpe?g|png|webp|avif)$/i.test(f)
  );

  const importLines = [];
  const entries = [];
  let heroFilePath = null;

  for (const mapping of IMAGE_KEY_MAP) {
    const file = files.find((f) => f.startsWith(mapping.prefix));
    if (!file) {
      throw new Error(
        `Missing source image in assets-src/ for prefix: ${mapping.prefix}`
      );
    }

    const inputPath = path.join(SOURCE_DIR, file);
    if (mapping.key === 'hero') {
      heroFilePath = inputPath;
    }

    const meta = await sharp(inputPath).metadata();
    const nativeWidth = meta.width ?? 1280;
    const nativeHeight = meta.height ?? 960;

    // Include widths <= nativeWidth, plus nativeWidth if none reach 1920
    const widths = TARGET_WIDTHS.filter((w) => w <= nativeWidth);
    if (widths.length === 0 || (nativeWidth < 1920 && !widths.includes(nativeWidth))) {
      if (nativeWidth > 0 && !widths.includes(nativeWidth)) {
        widths.push(nativeWidth);
      }
    }
    widths.sort((a, b) => a - b);

    const avifRefs = [];
    const webpRefs = [];
    let fallbackVar = '';

    for (const width of widths) {
      const avifName = `${mapping.key}-${width}.avif`;
      const webpName = `${mapping.key}-${width}.webp`;

      await sharp(inputPath)
        .resize({ width, withoutEnlargement: true })
        .avif({ quality: 52, effort: 5 })
        .toFile(path.join(OUT_DIR, avifName));

      await sharp(inputPath)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toFile(path.join(OUT_DIR, webpName));

      const avifVar = toCamel(`${mapping.key}Avif${width}`);
      const webpVar = toCamel(`${mapping.key}Webp${width}`);

      importLines.push(`import ${avifVar} from './optimized/${avifName}';`);
      importLines.push(`import ${webpVar} from './optimized/${webpName}';`);

      avifRefs.push({ varName: avifVar, width });
      webpRefs.push({ varName: webpVar, width });
    }

    // Use 800w webp (or largest <= 1280) as fallback <img> src
    const fallbackCandidate =
      webpRefs.find((r) => r.width >= 800) ?? webpRefs[webpRefs.length - 1];
    fallbackVar = fallbackCandidate.varName;

    const avifSrcSetExpr =
      '`' + avifRefs.map((r) => `\${${r.varName}} ${r.width}w`).join(', ') + '`';
    const webpSrcSetExpr =
      '`' + webpRefs.map((r) => `\${${r.varName}} ${r.width}w`).join(', ') + '`';

    entries.push(`  ${mapping.key}: {
    avifSrcSet: ${avifSrcSetExpr},
    webpSrcSet: ${webpSrcSetExpr},
    fallbackSrc: ${fallbackVar},
    width: ${nativeWidth},
    height: ${nativeHeight},
  },`);
  }

  if (heroFilePath) {
    await generateBrandIconsAndOg(heroFilePath);
  }

  const manifestContent = `// Auto-generated by scripts/optimize-images.mjs — do not edit manually.
export interface ResponsiveImageAsset {
  avifSrcSet: string;
  webpSrcSet: string;
  fallbackSrc: string;
  width: number;
  height: number;
}

${importLines.join('\n')}

export const IMAGE_ASSETS = {
${entries.join('\n')}
} as const satisfies Record<string, ResponsiveImageAsset>;

export type ImageAssetKey = keyof typeof IMAGE_ASSETS;
`;

  await fs.writeFile(MANIFEST_PATH, manifestContent, 'utf8');
  console.log(
    `Optimized ${entries.length} images into AVIF/WebP and generated OG/favicon assets.`
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
