import type { CollectionEntry } from 'astro:content';
import { withBase } from '../../config/paths';
import { HTML_LANG } from '../../config/strings';
import { siteConfig } from '../../config/site';
import { entryPath } from './entries';

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function renderRss(posts: Array<CollectionEntry<'posts'>>, origin: string) {
  const siteUrl = origin.replace(/\/$/, '');
  // Derived rather than hand-built, so both carry the deployment base.
  const channelUrl = `${siteUrl}${withBase('/')}`;
  const feedUrl = `${siteUrl}${withBase('/rss.xml')}`;

  const items = posts
    .map((entry) => {
      const url = `${siteUrl}${entryPath('posts', entry as any)}`;
      const date = entry.data.pubDate.toUTCString();
      return [
        '<item>',
        `<title>${escapeXml(entry.data.title)}</title>`,
        `<link>${escapeXml(url)}</link>`,
        `<guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `<pubDate>${escapeXml(date)}</pubDate>`,
        `<description>${escapeXml(entry.data.description || '')}</description>`,
        '</item>'
      ].join('');
    })
    .join('');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '<channel>',
    `<title>${escapeXml(siteConfig.name)}</title>`,
    `<link>${escapeXml(channelUrl)}</link>`,
    `<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    `<description>${escapeXml(siteConfig.author.description)}</description>`,
    `<language>${escapeXml(HTML_LANG)}</language>`,
    items,
    '</channel>',
    '</rss>'
  ].join('');
}
