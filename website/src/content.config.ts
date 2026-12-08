import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    // `published`: when the page's source was first committed (scripts/sync-docs.mjs), for datePublished.
    schema: docsSchema({ extend: z.object({ published: z.date().optional() }) }),
  }),
};
