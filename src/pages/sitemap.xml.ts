import { getCollection } from 'astro:content';
import { contentTypes } from '../config/content';
import { withBase } from '../config/paths';
import { entryPath, isPublished } from '../lib/content/entries';
import { seriesPath } from '../lib/content/series';

function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function GET({ site, url }: { site?: URL; url: URL }) {
  const origin = (site?.origin || url.origin).replace(/\/$/, '');
  const posts = await getCollection('posts', isPublished);
  const pages = await getCollection('pages', isPublished);
  const series = await getCollection('series', isPublished);

  const staticPaths = [
    withBase('/'),
    ...Object.values(contentTypes).map((config) => withBase(config.path)),
    withBase('/series/'),
    withBase('/archives/'),
    withBase('/rss.xml')
  ];

  const postPaths = posts.map((entry) => entryPath('posts', entry as any));
  const pagePaths = pages.map((entry) => entryPath('pages', entry as any));
  const seriesPaths = series.map((entry) => seriesPath(entry));
  const urls = [...new Set([...staticPaths, ...postPaths, ...pagePaths, ...seriesPaths])]
    .map((path) => `<url><loc>${escapeXml(`${origin}${path}`)}</loc></url>`)
    .join('');

  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: {
      'content-type': 'application/xml; charset=utf-8'
    }
  });
}
