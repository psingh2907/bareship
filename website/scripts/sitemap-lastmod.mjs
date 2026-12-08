/**
 * Adds <lastmod> to the sitemap Starlight writes, from each page's lastUpdated date (set by sync-docs.mjs
 * from git). Search engines use it to decide what to recrawl. Runs after `astro build` (pnpm build).
 *
 *   node scripts/sitemap-lastmod.mjs
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEBSITE = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(WEBSITE, 'src/content/docs');
const DIST = join(WEBSITE, 'dist');

const files = dir =>
  readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? files(full) : /\.mdx?$/.test(entry.name) ? [full] : [];
  });

// Page path (/build/offline/) → its last-updated date.
const dates = new Map();
for (const file of files(DOCS)) {
  const date = /^---\n[\s\S]*?\nlastUpdated: (\d{4}-\d{2}-\d{2})\n/.exec(
    readFileSync(file, 'utf8'),
  )?.[1];
  const id = relative(DOCS, file).replace(/\.mdx?$/, '');
  if (date) dates.set(id === 'index' ? '/' : `/${id}/`, date);
}

let added = 0;
for (const name of readdirSync(DIST).filter(n => /^sitemap-\d+\.xml$/.test(n))) {
  const path = join(DIST, name);
  const xml = readFileSync(path, 'utf8').replace(/<loc>([^<]+)<\/loc>/g, (match, loc) => {
    const date = dates.get(new URL(loc).pathname);
    if (!date) return match;
    added++;
    return `${match}<lastmod>${date}</lastmod>`;
  });
  writeFileSync(path, xml);
}
console.log(`sitemap-lastmod: ${added} of ${dates.size} pages dated`);
