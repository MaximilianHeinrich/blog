import { getCollection, type CollectionEntry } from 'astro:content';
import { withBase } from '../../config/paths';
import { DATE_LOCALE } from '../../config/strings';
import { hasDraftPrefix } from './slug';

export type ContentType = 'posts' | 'pages';

type DraftableEntry = { id: string; filePath?: string; data: { draft?: boolean } };

/**
 * The collection loader already reduces every path to its slug — see
 * `generateId` in src/content.config.ts — so the ID is the URL segment.
 */
export function entrySlug(entry: CollectionEntry<ContentType>) {
  return entry.id;
}

export function entryDate(entry: CollectionEntry<ContentType>) {
  return entry.data.pubDate || entry.data.updatedDate || new Date(0);
}

/**
 * Frontmatter wins when it says anything at all — writing `draft: false` on an
 * underscored folder publishes it, and `draft: true` holds back a post whose
 * name looks ready. Only silence falls through to the naming convention, which
 * is what an entry created and published entirely from Obsidian relies on:
 * astro-composer creates a post as `_mein-beitrag/` and publishes it by
 * renaming, writing no `draft` frontmatter at all.
 *
 * The convention is read off `filePath` rather than `id`, because the ID has
 * already had its underscores stripped by the time anything sees it.
 */
export function isDraft(entry: DraftableEntry) {
  return entry.data.draft ?? hasDraftPrefix(entry.filePath ?? entry.id);
}

export function isPublished(entry: DraftableEntry) {
  return !isDraft(entry);
}

export async function getPublishedEntries<T extends ContentType>(collection: T) {
  const entries = await getCollection(collection, isPublished);
  return entries
    .sort((a, b) => entryDate(b as CollectionEntry<ContentType>).getTime() - entryDate(a as CollectionEntry<ContentType>).getTime());
}

export function entryPath(collection: ContentType, entry: CollectionEntry<ContentType>) {
  const slug = entrySlug(entry);
  const base = collection === 'pages' ? '' : `/${collection}`;
  const path = `${base}/${slug}/`.replace(/\/+/g, '/');
  return withBase(path);
}

/** Words an adult reads per minute in continuous German prose. */
const WORDS_PER_MINUTE = 200;

/**
 * Minutes the post's body is likely to take, rounded up and never below one.
 *
 * The body is raw Markdown, so the parts a reader does not read word by word
 * are dropped first: fenced code, inline code, URLs behind links and images,
 * and the punctuation of headings, lists and tables. What is left is close
 * enough to prose that a plain word count is honest.
 */
export function readingMinutes(body: string | undefined) {
  if (!body) return 1;

  const prose = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^[>\-*+|#\s]+/gm, ' ')
    .replace(/[*_~`]/g, '');

  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function formatDate(date: Date | undefined) {
  if (!date) return '';
  return new Intl.DateTimeFormat(DATE_LOCALE, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date);
}

/** Link to the Archives page with a filter preselected. */
export function archiveFilterPath(filter: 'category' | 'tag', value: string) {
  const query = new URLSearchParams({ [filter]: value });
  return `${withBase('/archives/')}?${query.toString()}`;
}

export type ArchiveTerm = {
  value: string;
  count: number;
};

/** Collect the archive filter terms used by published posts. */
export function collectArchiveTerms(
  posts: Array<CollectionEntry<'posts'>>,
  field: 'tags' | 'categories'
): ArchiveTerm[] {
  const counts = new Map<string, number>();

  for (const post of posts) {
    const terms = new Set((post.data[field] || []).map((term) => term.trim()).filter(Boolean));
    for (const term of terms) counts.set(term, (counts.get(term) || 0) + 1);
  }

  const collator = new Intl.Collator(DATE_LOCALE);
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => field === 'tags'
      ? b.count - a.count || collator.compare(a.value, b.value)
      : collator.compare(a.value, b.value));
}

export function adjacentEntries<T extends ContentType>(entries: Array<CollectionEntry<T>>, current: CollectionEntry<T>) {
  const index = entries.findIndex((entry) => entry.id === current.id);
  return {
    previous: index >= 0 ? entries[index + 1] : undefined,
    next: index > 0 ? entries[index - 1] : undefined
  };
}

export function relatedPosts(posts: Array<CollectionEntry<'posts'>>, current: CollectionEntry<'posts'>, limit = 3) {
  const currentTerms = new Set(current.data.tags || []);

  return posts
    .filter((entry) => entry.id !== current.id)
    .map((entry) => {
      const score = (entry.data.tags || []).filter((term) => currentTerms.has(term)).length;

      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || entryDate(b.entry as any).getTime() - entryDate(a.entry as any).getTime())
    .slice(0, limit)
    .map((item) => item.entry);
}
