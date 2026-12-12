/** Shared Buttondown API helpers for the newsletter functions. */

export const BUTTONDOWN_API = 'https://api.buttondown.com/v1';

/** Buttondown authenticates with `Token`, not `Bearer`. */
export function buttondownHeaders(apiKey: string) {
  return {
    Authorization: `Token ${apiKey}`,
    'Content-Type': 'application/json',
    Accept: 'application/json'
  };
}

export function requireApiKey(): string | undefined {
  const key = process.env.BUTTONDOWN_API_KEY?.trim();
  if (!key) {
    console.error('[newsletter] BUTTONDOWN_API_KEY is not set; the newsletter cannot run.');
    return undefined;
  }
  return key;
}
