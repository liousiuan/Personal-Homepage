import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const emptyToUndefined = (value: unknown) => value === null || value === '' ? undefined : value;

export const collections = {
  sections: defineCollection({
    loader: glob({ base: './src/content/sections', pattern: '*.md' }),
    schema: z.object({
      title: z.string(),
      summary: z.string(),
      empty: z.string(),
    }),
  }),
  entries: defineCollection({
    loader: glob({ base: './src/content/entries', pattern: '*.{md,mdx}' }),
    schema: z.object({
      title: z.string(),
      description: z.string(),
      section: z.enum(['home', 'research', 'projects', 'blog', 'knowledge', 'resources', 'lab', 'moments', 'about']),
      date: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
      draft: z.boolean().default(true),
      category: z.preprocess(emptyToUndefined, z.string().optional()),
      tags: z.array(z.string()).nullish().transform((value) => value ?? []),
      image: z.preprocess(emptyToUndefined, z.string().startsWith('/media/').optional()),
      imageAlt: z.preprocess(emptyToUndefined, z.string().optional()),
      link: z.preprocess(emptyToUndefined, z.string().url().refine((url) => /^https?:\/\//i.test(url)).optional()),
    }).refine(({ image, imageAlt }) => !image || Boolean(imageAlt?.trim()), {
      message: 'Add alternative text when an image is provided.',
      path: ['imageAlt'],
    }),
  }),
};
