/**
 * Internal link helper.
 *
 * The site is German-only and has no locale prefixes, but it can still be
 * deployed under a sub-path (`ASTRO_BASE`, e.g. a GitHub Pages project site).
 * Build internal paths through this rather than hard-coding a leading slash,
 * or they will escape that base.
 */
export function withBase(path = '/') {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const base = import.meta.env.BASE_URL || '/';
  if (base === '/') return normalized;
  return `${base.replace(/\/$/, '')}${normalized}`.replace(/\/+/g, '/');
}
