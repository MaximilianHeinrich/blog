import type { Config, Context } from '@netlify/functions';
import { BUTTONDOWN_API, buttondownHeaders, requireApiKey } from './_buttondown.mts';

/**
 * Relays a newsletter sign-up to Buttondown.
 *
 * The API key never reaches the browser, and no address is stored here —
 * Buttondown owns the list, the double opt-in mail and the unsubscribe link.
 */

type Outcome = 'success' | 'invalid' | 'suppressed' | 'failed';

/** Reader-facing replies. The site is German-only. */
const MESSAGES = {
  success: 'Fast geschafft! Bitte bestätige die Anmeldung über den Link in deinem Postfach.',
  invalid: 'Bitte gib eine gültige E-Mail-Adresse ein.',
  suppressed: 'Diese Adresse wurde früher abgemeldet und lässt sich nicht automatisch wieder eintragen. Schreib mir kurz, dann trage ich dich von Hand wieder ein.',
  failed: 'Die Anmeldung hat gerade nicht geklappt. Bitte versuche es später noch einmal.',
  title: 'Newsletter',
  back: 'Zurück zur Startseite'
} as const;

function isValidEmail(value: unknown): value is string {
  return typeof value === 'string'
    && value.length <= 254
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function statusFor(outcome: Outcome) {
  if (outcome === 'success') return 200;
  if (outcome === 'invalid') return 400;
  // A suppressed address is a state conflict, not an outage: retrying cannot help.
  if (outcome === 'suppressed') return 409;
  return 502;
}

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Minimal reply for a no-JavaScript form submit. */
function htmlResponse(outcome: Outcome) {
  const m = MESSAGES;
  const home = '/';
  return new Response(
    `<!doctype html><html lang="de"><head><meta charset="utf-8" />`
    + `<meta name="viewport" content="width=device-width" /><meta name="robots" content="noindex" />`
    + `<title>${escapeHtml(m.title)}</title></head>`
    + `<body style="font-family:system-ui,sans-serif;margin:0;display:grid;min-height:100vh;place-items:center;padding:1.5rem">`
    + `<main style="max-width:32rem;text-align:center">`
    + `<h1 style="font-size:1.25rem;margin:0 0 .75rem">${escapeHtml(m.title)}</h1>`
    + `<p style="margin:0 0 1.5rem;line-height:1.6">${escapeHtml(m[outcome])}</p>`
    + `<a href="${escapeHtml(home)}">${escapeHtml(m.back)}</a>`
    + `</main></body></html>`,
    { status: statusFor(outcome), headers: { 'content-type': 'text/html; charset=utf-8' } }
  );
}

async function subscribe(email: string, apiKey: string): Promise<Outcome> {
  let response: Response;
  try {
    response = await fetch(`${BUTTONDOWN_API}/subscribers`, {
      method: 'POST',
      headers: buttondownHeaders(apiKey),
      // `type` is deliberately omitted: Buttondown's default applies double
      // opt-in, so the reader gets a confirmation mail. Sending `regular` here
      // would silently activate an address nobody confirmed.
      body: JSON.stringify({ email_address: email ,type: 'unactivated' })
    });
  } catch (error) {
    console.error('[newsletter] Could not reach Buttondown:', error);
    return 'failed';
  }

  if (response.ok) return 'success';

  // Buttondown reports failures as { code, detail, metadata }. Decide on `code`
  // rather than prose: the wording changes, the codes do not.
  const raw = await response.text().catch(() => '');
  let code = '';
  let detail = '';
  try {
    const parsed = JSON.parse(raw);
    code = String(parsed?.code ?? '');
    detail = String(parsed?.detail ?? '');
  } catch {
    // Not JSON — keep the raw body for the log below.
  }

  // Logged for every rejection, so a refusal is never invisible in the function log.
  console.error(
    `[newsletter] Buttondown ${response.status} code=${code || '(none)'} detail=${detail || raw.slice(0, 300)}`
  );

  // An address already on the list is not the reader's problem, and the reply
  // must not reveal who is subscribed.
  if (/already_exists|already_subscribed/i.test(code) || /already/i.test(detail)) return 'success';

  // Buttondown refuses addresses that previously unsubscribed or bounced, and no
  // amount of retrying changes that — telling the reader to try again would be a
  // lie. It is deliberately not auto-resubscribed: Buttondown suggests retrying
  // with `X-Buttondown-Collision-Behavior: add`, but their docs describe that
  // header as an append rule for fields like tags and do not say which state a
  // suppressed subscriber comes back in. If it restored them as active rather
  // than pending, we would have put someone who opted out back on the list
  // without a fresh confirmation. A person asking to be re-added by hand is the
  // cheaper mistake.
  if (/suppressed/i.test(code)) return 'suppressed';

  // Only tell readers their address is wrong when Buttondown actually says so.
  // Every other rejection is our problem and gets the generic try-again reply,
  // rather than blaming a perfectly good address.
  if (/invalid|malformed|blocked|denied/i.test(code) || /invalid email|not a valid email/i.test(detail)) {
    return 'invalid';
  }

  return 'failed';
}

export default async (request: Request, _context: Context) => {
  if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  const contentType = request.headers.get('content-type') || '';
  const wantsJson = contentType.includes('application/json');

  let email: unknown;
  let honeypot = '';

  try {
    if (wantsJson) {
      const body = await request.json();
      email = body?.email;
      honeypot = typeof body?.website === 'string' ? body.website : '';
    } else {
      const form = await request.formData();
      email = form.get('email');
      honeypot = String(form.get('website') || '');
    }
  } catch {
    email = undefined;
  }

  const reply = (outcome: Outcome) => {
    if (!wantsJson) return htmlResponse(outcome);
    return new Response(
      JSON.stringify({ ok: outcome === 'success', outcome, message: MESSAGES[outcome] }),
      { status: statusFor(outcome), headers: { 'content-type': 'application/json; charset=utf-8' } }
    );
  };

  // A filled honeypot means a bot. Answer as if it worked so it does not retry.
  if (honeypot.trim()) return reply('success');
  if (!isValidEmail(email)) return reply('invalid');

  const apiKey = requireApiKey();
  if (!apiKey) return reply('failed');

  return reply(await subscribe(email.trim(), apiKey));
};

export const config: Config = {
  path: '/api/newsletter'
};
