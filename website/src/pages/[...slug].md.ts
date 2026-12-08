// Each docs page as plain Markdown at its address plus .md (/build/offline/ → /build/offline.md), for AI
// tools and coding agents that read a single page. Linked from each page's <head> (src/routeData.ts).
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { absoluteLinks, pageUrl } from './llms.txt';

export const getStaticPaths: GetStaticPaths = async () =>
  (await getCollection('docs'))
    .filter(entry => entry.id !== 'index')
    .map(entry => ({ params: { slug: entry.id }, props: { entry } }));

export const GET: APIRoute<{ entry: CollectionEntry<'docs'> }> = ({ props: { entry } }) => {
  const { title, description } = entry.data;
  const text = [
    `# ${title}`,
    '',
    ...(description ? [`> ${description}`, ''] : []),
    `Source: ${pageUrl(entry.id)}`,
    '',
    absoluteLinks((entry.body ?? '').trim()),
    '',
  ].join('\n');
  return new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
