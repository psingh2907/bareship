// Share-preview tags for each page (Starlight route middleware). Every preview title names Bareship
// ("Offline – Bareship"; the home page "Bareship – …"), and the home page is a website while docs pages stay
// articles. Pages listed in og-pages.json share their own image (scripts/og-image.mjs); the rest share og.png.
// Pages with a search title (src/seo.ts) use it for <title> and the share title; ADRs drop their number from
// the front of the title, where it would push the words people search for out of view. Each page also points
// to its Markdown version (src/pages/[...slug].md.ts) for AI tools.
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import ogPages from './og-pages.json';
import { searchTitles, site } from './seo';

type HeadEntry = {
  tag: string;
  attrs?: Record<string, string | boolean | undefined>;
  content?: string;
};

const homeTitle = 'Bareship – offline-first React Native template';

export const onRequest = defineRouteMiddleware(context => {
  const route = context.locals.starlightRoute;
  const id = route.entry.id;
  const isHome = id === 'index' || id === '';
  const head = route.head as HeadEntry[];

  const set = (key: 'property' | 'name', name: string, content: string) => {
    const tag = head.find(entry => entry.tag === 'meta' && entry.attrs?.[key] === name);
    if (tag?.attrs) tag.attrs.content = content;
    else head.push({ tag: 'meta', attrs: { [key]: name, content } });
  };

  const image = ogPages.includes(id) ? `${site}/og/${id}.png` : `${site}/og.png`;
  set('property', 'og:image', image);
  set('property', 'og:image:width', '1200');
  set('property', 'og:image:height', '630');
  set(
    'property',
    'og:image:alt',
    `${route.entry.data.title} – Bareship, an offline-first React Native template`,
  );
  set('name', 'twitter:image', image);
  const adr = /^(\d{4})\. (.+)$/.exec(route.entry.data.title);
  const title = searchTitles[id] ?? (adr ? `${adr[2]} (ADR ${adr[1]})` : route.entry.data.title);
  const titleTag = head.find(entry => entry.tag === 'title');
  if (titleTag && !isHome) titleTag.content = `${title} | Bareship`;
  set('property', 'og:title', `${title} – Bareship`);
  set('property', 'og:locale', 'en_US');
  if (!isHome && id !== '404')
    head.push({
      tag: 'link',
      attrs: { rel: 'alternate', type: 'text/markdown', href: `/${id}.md`, title: 'Markdown' },
    });

  if (isHome) {
    set('property', 'og:title', homeTitle);
    set('property', 'og:type', 'website');
    set('property', 'og:image:alt', homeTitle);
  }
});
