import { getCollection } from 'astro:content';
import { entryPath, isPublished, type ContentType } from '../../lib/content/entries';
import { seriesPath } from '../../lib/content/series';

export async function GET() {
  const collections: ContentType[] = ['posts', 'pages'];
  const items = [];

  for (const collection of collections) {
    const entries = await getCollection(collection, isPublished);
    for (const entry of entries) {
      items.push({
        title: entry.data.title,
        description: entry.data.description || '',
        url: entryPath(collection, entry as any),
        type: collection,
        tags: 'tags' in entry.data ? entry.data.tags : [],
        categories: 'categories' in entry.data ? entry.data.categories : [],
        date: entry.data.pubDate?.toISOString?.() || '',
        content: entry.body.slice(0, 8000)
      });
    }
  }

  const series = await getCollection('series', isPublished);
  for (const entry of series) {
    items.push({
      title: entry.data.title,
      description: entry.data.description || '',
      url: seriesPath(entry),
      type: 'series',
      tags: [],
      categories: [],
      date: '',
      content: entry.body.slice(0, 8000)
    });
  }

  return new Response(JSON.stringify(items), {
    headers: {
      'content-type': 'application/json; charset=utf-8'
    }
  });
}
