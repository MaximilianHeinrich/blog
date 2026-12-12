/**
 * Path helpers shared by the collection config and the content helpers.
 *
 * This module deliberately imports nothing: `src/content.config.ts` runs before
 * `astro:content` exists, so anything it needs has to be free of that import.
 */

/** Strip a trailing folder-note filename, the extension, and leading underscores. */
export function toSlug(path: string) {
  return path
    .replace(/\.mdx?$/, '')
    .replace(/\/_?index$/, '')
    .split('/')
    .map((segment) => segment.replace(/^_+/, ''))
    .filter(Boolean)
    .join('/');
}

/**
 * Whether a path marks a draft by the vault's underscore convention.
 *
 * `_index` is exempt — that is the folder-note filename Obsidian writes, not a
 * draft marker — so only a folder or a real filename carries the signal.
 */
export function hasDraftPrefix(path: string) {
  const segments = path.replace(/\.mdx?$/, '').split('/');
  return segments.some((segment, index) =>
    segment.startsWith('_') && !(index === segments.length - 1 && segment === '_index'));
}
