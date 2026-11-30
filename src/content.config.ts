import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const news = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/news' }),
  schema: ({ image }) =>
    z.object({
      id: z.string(),
      permalink: z.url(),
      caption: z.string().max(200),
      caption_ru: z.string().max(220),
      media_type: z.enum(['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM']),
      timestamp: z.string(),
      image: image(),
      alt: z.object({ ro: z.string(), ru: z.string() }),
    }),
});

export const collections = { news };
