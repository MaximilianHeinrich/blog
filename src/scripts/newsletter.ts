/**
 * Progressive enhancement for the newsletter card.
 *
 * The form posts to `/api/newsletter`, which relays the address to Buttondown
 * with the API key kept server-side. Submitting without JavaScript still works
 * and gets a plain HTML confirmation back; this intercepts the submit so the
 * reader stays on the page and sees the result inline instead.
 */
const forms = document.querySelectorAll<HTMLFormElement>('[data-newsletter-form]');

function setStatus(status: HTMLElement | null, message: string, tone: 'success' | 'error') {
  if (!status || !message) return;
  status.textContent = message;
  status.hidden = false;
  status.classList.toggle('text-primary', tone === 'success');
  status.classList.toggle('text-caution', tone === 'error');
}

function clearStatus(status: HTMLElement | null) {
  if (!status) return;
  status.hidden = true;
  status.textContent = '';
  status.classList.remove('text-primary', 'text-caution');
}

for (const form of forms) {
  const email = form.querySelector<HTMLInputElement>('[data-newsletter-email]');
  const honeypot = form.querySelector<HTMLInputElement>('[data-newsletter-honeypot]');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = form.parentElement?.querySelector<HTMLElement>('[data-newsletter-status]') ?? null;

  // The browser's own validation bubble is worded in the browser's UI language,
  // which need not be the page language, and it suppresses the submit event
  // before the localized message below can run. Turning it off here — rather
  // than with a `novalidate` attribute — keeps it as the no-JS fallback.
  form.noValidate = true;

  email?.addEventListener('input', () => clearStatus(status));

  form.addEventListener('submit', async (event) => {
    if (honeypot?.value) {
      event.preventDefault();
      return;
    }

    if (!email?.checkValidity()) {
      event.preventDefault();
      setStatus(status, status?.dataset.errorMessage || '', 'error');
      email?.focus();
      return;
    }

    event.preventDefault();
    clearStatus(status);
    if (submit) submit.disabled = true;

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: email.value.trim() })
      });
      const result = await response.json().catch(() => null);

      // The endpoint localizes its own reply; the data attribute is the
      // fallback for a response that never arrived in one piece.
      const message = result?.message || status?.dataset.failedMessage || '';
      if (result?.ok) {
        setStatus(status, message, 'success');
        form.reset();
      } else {
        setStatus(status, message, 'error');
      }
    } catch {
      setStatus(status, status?.dataset.failedMessage || '', 'error');
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}
