import { defineCollection, reference, z, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { toSlug } from './lib/content/slug';

const taxonomyTerm = z.string().trim().min(1);

/**
 * Entry IDs are the public slug, not the file path.
 *
 * By default a folder post is identified by `mein-beitrag/index`, and Obsidian
 * writes the folder note as `_index.md`, so the ID becomes `mein-beitrag/_index`
 * and flips whenever the editor renames the file. Anything that has to name an
 * entry — a series chapter list, above all — would have to track that. Reducing
 * the path to the slug makes the ID stable and writable by hand.
 */
const generateId = ({ entry }: { entry: string }) => toSlug(entry);

/**
 * A chapter written the way it reads in the vault.
 *
 * Obsidian's file names carry the draft underscore and the folder-note suffix;
 * neither belongs in a reference, and both change under the editor's hands. The
 * value is reduced to a slug before it is resolved, so `_mein-beitrag`,
 * `mein-beitrag/_index` and `mein-beitrag` all point at the same post.
 */
const chapter = z.preprocess(
  (value) => typeof value === 'string' ? toSlug(value) : value,
  reference('posts')
);

// `draft` is deliberately optional rather than defaulted: leaving it out is a
// meaningful third state. An entry that says nothing falls back to the vault's
// underscore convention (`_mein-beitrag/` is a draft), while writing the field
// out overrides that either way. `isDraft()` in src/lib/content/entries.ts is
// where the two signals meet, so the default must not fill the gap in first.

const baseSchema = ({ image }: SchemaContext) => z.object({
  title: z.string(),
  description: z.string().optional(),
  pubDate: z.coerce.date().optional(),
  updatedDate: z.coerce.date().optional(),
  draft: z.boolean().optional(),
  // Either a file next to the entry (`./cover.jpg`), which Astro processes and
  // optimizes, or a remote URL, which is used as-is.
  cover: z.union([image(), z.string()]).optional(),
  toc: z.union([z.boolean(), z.enum(['center', 'side'])]).optional(),
  comments: z.boolean().optional(),
  math: z.boolean().optional(),
  mermaid: z.boolean().optional(),
  gallery: z.boolean().optional(),
  lightbox: z.boolean().optional()
});

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.{md,mdx}', generateId }),
  schema: (ctx) => baseSchema(ctx).extend({
    pubDate: z.coerce.date(),
    tags: z.array(taxonomyTerm).default([]),
    categories: z.array(taxonomyTerm).default([])
  })
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}', generateId }),
  schema: (ctx) => baseSchema(ctx).extend({
    tags: z.array(taxonomyTerm).default([]),
    links: z.array(z.object({
      label: z.string(),
      url: z.string().url(),
      icon: z.string().optional(),
      variant: z.enum(['primary', 'secondary']).default('secondary')
    })).default([]),
    featured: z.boolean().default(false)
  })
});

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.{md,mdx}', generateId }),
  schema: (ctx) => baseSchema(ctx).extend({
    layout: z.enum(['page', 'timeline']).default('page')
  })
});

const series = defineCollection({
  loader: glob({ base: './src/content/series', pattern: '**/*.{md,mdx}', generateId }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    draft: z.boolean().optional(),
    // One chapter is a legitimate starting state — a series usually exists
    // before its second instalment is written — so the floor is 1, not 2.
    chapters: z.array(chapter).min(1)
  })
});

export const collections = {
  posts,
  pages,
  series
};
