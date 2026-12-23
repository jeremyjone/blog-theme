import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const posts = defineCollection({
  loader: glob({ base: process.env.BLOG_POSTS || './posts', pattern: '**/*.md' }),
  schema: z.object({
    id: z.number().int().positive(),
    title: z.string().trim().min(1),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    description: z.string().default(''),
    category: z.string().trim().min(1),
    tags: z.array(z.string().trim().min(1)).default([]),
    cover: z.string().optional(),
    draft: z.boolean().default(false),
  }),
})
export const collections = { posts }
