import type { Config, Context } from '@netlify/functions';
import { BUTTONDOWN_API, buttondownHeaders, requireApiKey } from './_buttondown.mts';

/**
 * Stands in for Buttondown's paid RSS-to-email feature.
 *
 * Runs hourly, reads the site's own RSS feed, and turns each post that has no
 * email yet into one. Buttondown itself is the record of what has been sent —
 * each email carries the post URL as its `canonical_url` — so there is no
 * second store to keep in sync and re-running is harmless.
 *
 * Whether those emails actually go out is decided by two Netlify environment
 * variables, read at run time so the behaviour can change without a redeploy:
 *
 *   NEWSLETTER_AUTO_SEND=true             send them; anything else leaves drafts
 *   NEWSLETTER_AUTO_SEND_DELAY_MINUTES=60 how long the cancel window is
 *
 * With auto-send on, an email is created as `scheduled` with a `publish_date`
 * that many minutes out, which leaves time to cancel a wrong send in Buttondown.
 * A delay of 0 skips the window and queues the email immediately instead.
 */

/** Posts older than this are never mailed, so a first run cannot blast the archive. */
const MAX_AGE_DAYS = 14;

/** Fallback cancel window, in minutes, when the env var is unset or unusable. */
const DEFAULT_DELAY_MINUTES = 60;

type FeedItem = { title: string; link: string; description: string; pubDate: Date };
type ExistingEmail = { id: string; status: string };

function decodeXml(value: string) {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function parseFeed(xml: string): FeedItem[] {
  const items: FeedItem[] = [];
  for (const block of xml.match(/<item>[\s\S]*?<\/item>/g) || []) {
    const field = (name: string) => {
      const match = block.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
      return match ? decodeXml(match[1].trim()) : '';
    };
    const link = field('link');
    const pubDate = new Date(field('pubDate'));
    if (!link || Number.isNaN(pubDate.getTime())) continue;
    items.push({ title: field('title'), link, description: field('description'), pubDate });
  }
  return items;
}

/** Emails Buttondown already holds, keyed by the post URL they were built from. */
async function existingEmails(apiKey: string): Promise<Map<string, ExistingEmail>> {
  const byUrl = new Map<string, ExistingEmail>();
  let url: string | null = `${BUTTONDOWN_API}/emails`;

  while (url) {
    const response: Response = await fetch(url, { headers: buttondownHeaders(apiKey) });
    if (!response.ok) {
      throw new Error(`listing emails failed with ${response.status}: ${await response.text().catch(() => '')}`);
    }
    const page = await response.json();
    for (const email of page?.results || []) {
      if (email?.canonical_url) {
        byUrl.set(String(email.canonical_url), { id: String(email.id), status: String(email.status || '') });
      }
    }
    url = page?.next || null;
  }

  return byUrl;
}

function renderBody(item: FeedItem, siteName: string) {
  const intro = item.description ? `<p>${item.description}</p>` : '';
  return `${intro}<p><a href="${item.link}">${item.title}</a></p><p>— ${siteName}</p>`;
}

export default async (_request: Request, _context: Context) => {
  const apiKey = requireApiKey();
  if (!apiKey) return new Response('BUTTONDOWN_API_KEY is not set', { status: 500 });

  const origin = (process.env.ASTRO_SITE || process.env.URL || '').replace(/\/$/, '');
  if (!origin) return new Response('No site origin (ASTRO_SITE or URL) available', { status: 500 });

  const autoSend = process.env.NEWSLETTER_AUTO_SEND === 'true';
  const configuredDelay = Number(process.env.NEWSLETTER_AUTO_SEND_DELAY_MINUTES);
  const delayMinutes = Number.isFinite(configuredDelay) && configuredDelay >= 0
    ? configuredDelay
    : DEFAULT_DELAY_MINUTES;

  /**
   * How an email should leave this function.
   *
   * Buttondown's API defaults an email with no `status` to a draft, which is
   * why leaving the field off is the review path rather than an oversight.
   * Scheduling needs `status` and `publish_date` together — a `publish_date`
   * on its own is ignored and the email stays a draft.
   */
  function sendFields(): Record<string, unknown> {
    if (!autoSend) return {};
    if (delayMinutes === 0) return { status: 'about_to_send' };
    return {
      status: 'scheduled',
      publish_date: new Date(Date.now() + delayMinutes * 60 * 1000).toISOString()
    };
  }

  /**
   * Queueing a send immediately is refused once per API key until it is
   * confirmed with this header. Setting the delay to 0 is that confirmation.
   */
  const headers = autoSend && delayMinutes === 0
    ? { ...buttondownHeaders(apiKey), 'X-Buttondown-Live-Dangerously': 'true' }
    : buttondownHeaders(apiKey);

  const feedResponse = await fetch(`${origin}/rss.xml`);
  if (!feedResponse.ok) {
    return new Response(`Could not read ${origin}/rss.xml (${feedResponse.status})`, { status: 502 });
  }

  const cutoff = Date.now() - MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
  const candidates = parseFeed(await feedResponse.text())
    .filter((item) => item.pubDate.getTime() >= cutoff)
    .sort((a, b) => a.pubDate.getTime() - b.pubDate.getTime());

  if (candidates.length === 0) return Response.json({ created: 0, released: 0, reason: 'no recent posts' });

  const existing = await existingEmails(apiKey);
  const created: string[] = [];
  const released: string[] = [];

  for (const item of candidates) {
    const email = existing.get(item.link);

    // A draft left over from a run made before auto-send was switched on. Only
    // drafts are touched, so anything already sent, scheduled or in flight —
    // and anything written by hand, which carries no canonical_url — is safe.
    if (email) {
      if (!autoSend || email.status !== 'draft') continue;

      const response = await fetch(`${BUTTONDOWN_API}/emails/${email.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(sendFields())
      });

      if (!response.ok) {
        console.error(`[newsletter] Releasing the draft for ${item.link} failed with ${response.status}:`,
          await response.text().catch(() => ''));
        continue;
      }
      released.push(item.link);
      continue;
    }

    const response = await fetch(`${BUTTONDOWN_API}/emails`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        subject: item.title,
        body: renderBody(item, 'Blog | Maximilian Andreas Heinrich'),
        // Doubles as the de-duplication key on the next run.
        canonical_url: item.link,
        ...sendFields()
      })
    });

    if (!response.ok) {
      console.error(`[newsletter] Creating an email for ${item.link} failed with ${response.status}:`,
        await response.text().catch(() => ''));
      continue;
    }
    created.push(item.link);
  }

  return Response.json({
    created: created.length,
    createdUrls: created,
    released: released.length,
    releasedUrls: released,
    mode: autoSend ? (delayMinutes === 0 ? 'immediate' : `scheduled +${delayMinutes}m`) : 'draft'
  });
};

export const config: Config = {
  schedule: '@hourly'
};
