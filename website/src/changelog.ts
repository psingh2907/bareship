// The latest releases, read from the repo's CHANGELOG.md at build time, for the home page's release link
// (Hero.astro) and its "Recent releases" list (Releases.astro). The site builds from website/, so the
// changelog is one level up.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type Release = {
  version: string;
  date: string;
  /** The release's headline: its summary paragraph up to the first comma, full stop or bracket. */
  title: string;
  /** The release's section on the site's changelog page. */
  href: string;
};

export function releases(count: number): Release[] {
  const changelog = readFileSync(resolve(process.cwd(), '../CHANGELOG.md'), 'utf8');
  const found: Release[] = [];
  for (const match of changelog.matchAll(
    /^## (\d+\.\d+\.\d+) \((\d{4}-\d{2}-\d{2})\)\n+([^\n]+)/gm,
  )) {
    const [heading, version, date, summary] = match;
    const title = summary.split(/[,.(]/)[0].replace(/`/g, '').trim();
    // The id Starlight gives the heading: "0.5.0 (2026-11-25)" → "050-2026-11-25".
    const id = heading
      .slice(3)
      .split('\n')[0]
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    found.push({ version, date, title, href: `/reference/changelog/#${id}` });
    if (found.length === count) break;
  }
  return found;
}

/** 2026-11-25 → 25 Nov 2026 */
export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
