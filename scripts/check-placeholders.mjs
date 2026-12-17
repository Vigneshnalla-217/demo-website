import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const CONFIG_PATH = path.join(ROOT, 'src', 'config', 'restaurantConfig.ts');
const DIST_INDEX = path.join(ROOT, 'dist', 'index.html');

const FORBIDDEN_PATTERNS = [
  { label: 'TODO_CLIENT marker', regex: /TODO_CLIENT/i },
  { label: '.example placeholder domain', regex: /\.example\b/i },
  { label: 'Demo wording', regex: /\bdemo\b/i },
  { label: 'Fictional wording', regex: /\bfictional\b/i },
  { label: 'Sample wording', regex: /\bsample\b/i },
  { label: 'Illustrative wording', regex: /\billustrative\b/i },
];

async function scanFile(filePath, findings) {
  try {
    const content = await fs.readFile(filePath, 'utf8');
    const lines = content.split('\n');
    lines.forEach((line, index) => {
      // Ignore TypeScript comments
      const trimmed = line.trim();
      if (
        trimmed.startsWith('//') ||
        trimmed.startsWith('*') ||
        trimmed.startsWith('/*')
      ) {
        return;
      }
      for (const pattern of FORBIDDEN_PATTERNS) {
        if (pattern.regex.test(line)) {
          findings.push({
            file: path.relative(ROOT, filePath),
            line: index + 1,
            issue: pattern.label,
            snippet: trimmed.slice(0, 120),
          });
        }
      }
    });
  } catch {
    // Ignore missing optional file
  }
}

async function run() {
  const isStrict =
    process.env.VERCEL_ENV === 'production' || process.argv.includes('--strict');
  const findings = [];

  await scanFile(CONFIG_PATH, findings);
  await scanFile(DIST_INDEX, findings);

  if (findings.length === 0) {
    console.log('Placeholder check passed: no TODO_CLIENT or demo strings found.');
    return;
  }

  console.warn(
    `\nPlaceholder check found ${findings.length} item(s) awaiting real client data:`
  );
  for (const f of findings.slice(0, 20)) {
    console.warn(`  - ${f.file}:${f.line} [${f.issue}] ${f.snippet}`);
  }
  if (findings.length > 20) {
    console.warn(`  ...and ${findings.length - 20} more.`);
  }

  if (isStrict) {
    console.error(
      '\nBuild blocked in production mode (VERCEL_ENV=production). Replace all TODO_CLIENT and placeholder content in src/config/restaurantConfig.ts first.'
    );
    process.exit(1);
  } else {
    console.warn(
      'Non-production build allowed to continue. Production deploy (VERCEL_ENV=production) will fail until resolved.\n'
    );
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
