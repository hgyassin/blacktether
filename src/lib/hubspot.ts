import { HUBSPOT } from '../config';

/**
 * HubSpot Forms Submission API v3 (unauthenticated, free tier).
 * POST https://api.hsforms.com/submissions/v3/integration/submit/{portalId}/{formGuid}
 *
 * Two forms by design (see docs/HUBSPOT_SETUP.md):
 *   "Waitlist – Step 1": email + website            → owns the Simple Follow-Up Email (15-min call invite)
 *   "Waitlist – Step 2": email + 3 discovery answers → no follow-up email (enriches the same contact)
 * HubSpot de-duplicates contacts by email, so Step 2 enriches the record Step 1 created and the
 * prospect receives exactly one email even if they complete both steps.
 */
export interface HsField {
  name: string;
  value: string;
}

export const CONSENT_TEXT =
  'I agree to BlackTether Security Ltd. storing and processing these details to respond to my request, as described in the Privacy Policy.';

export class HubSpotError extends Error {
  constructor(message: string, public code: string) {
    super(message);
  }
}

const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.uk', 'ymail.com', 'outlook.com', 'hotmail.com', 'hotmail.co.uk',
  'live.com', 'msn.com', 'icloud.com', 'me.com', 'mac.com', 'aol.com', 'proton.me', 'protonmail.com', 'pm.me',
  'gmx.com', 'gmx.de', 'gmx.net', 'web.de', 'yandex.com', 'yandex.ru', 'mail.ru', 'zoho.com', 'zohomail.com',
  'tutanota.com', 'tuta.io', 'fastmail.com', 'hey.com', 'qq.com', '163.com', '126.com', 'naver.com',
]);

export function isFreeEmail(email: string) {
  const domain = email.split('@')[1]?.toLowerCase().trim();
  return !!domain && FREE_EMAIL_DOMAINS.has(domain);
}

/** accept "company.ai", "www.company.ai" or a full URL; always send a full https URL */
export function normalizeWebsite(input: string) {
  const raw = input.trim();
  if (!raw) return '';
  const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const u = new URL(withProto);
    if (!u.hostname.includes('.')) return '';
    return `${u.protocol}//${u.hostname}${u.pathname === '/' ? '' : u.pathname}`;
  } catch {
    return '';
  }
}

export function domainOf(website: string) {
  try {
    return new URL(normalizeWebsite(website)).hostname.replace(/^www\./, '');
  } catch {
    return website;
  }
}

function readHutk() {
  return document.cookie
    .split('; ')
    .find((row) => row.startsWith('hubspotutk='))
    ?.split('=')[1];
}

const ERROR_COPY: Record<string, string> = {
  BLOCKED_EMAIL: 'Please use your work email — personal email providers aren’t accepted for the Founders Cohort.',
  INVALID_EMAIL: 'That email address doesn’t look right. Please check it and try again.',
  REQUIRED_FIELD: 'Please complete every required field.',
  VALUE_NOT_IN_FIELD_DEFINITION: 'One of the selected options isn’t recognised yet. Please try again in a moment.',
  FIELD_NOT_IN_FORM_DEFINITION: 'The waitlist form is being updated. Please try again in a moment.',
  MISSING_PROCESSING_CONSENT: 'Please confirm you agree to us processing your details.',
  FORM_HAS_RECAPTCHA_ENABLED: 'The waitlist is temporarily unavailable. Please try again shortly.',
  ERROR_429: 'Too many attempts — please wait a few seconds and retry.',
};

export async function submitHubSpotForm(formGuid: string, fields: HsField[], opts: { consent?: boolean } = {}) {
  // `?demo` (and local dev) walk through every step without touching HubSpot, so reviews and
  // screenshots never create real contacts. Production never pretends a visitor signed up.
  const demo = import.meta.env.DEV || new URLSearchParams(location.search).has('demo');
  if (demo) {
    console.warn('[blacktether] demo mode — submission simulated', fields);
    await new Promise((r) => setTimeout(r, 650));
    return { simulated: true };
  }
  if (!formGuid) throw new HubSpotError('The waitlist opens in a moment — please try again shortly.', 'NOT_CONFIGURED');
  const endpoint = `https://api.hsforms.com/submissions/v3/integration/submit/${HUBSPOT.portalId}/${formGuid}`;
  const hutk = readHutk();
  const payload: Record<string, unknown> = {
    fields,
    context: {
      ...(hutk ? { hutk } : {}),
      pageUri: window.location.href,
      pageName: document.title,
    },
  };
  if (opts.consent) {
    payload.legalConsentOptions = { consent: { consentToProcess: true, text: CONSENT_TEXT } };
  }
  let res: Response;
  try {
    res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  } catch {
    throw new HubSpotError('Network error — please check your connection and retry.', 'NETWORK');
  }
  if (res.ok) return { simulated: false };
  let code = `HTTP_${res.status}`;
  try {
    const body = (await res.json()) as { errors?: { errorType?: string; message?: string }[] };
    code = body.errors?.[0]?.errorType ?? code;
    // HubSpot reports "free email provider" blocks as INVALID_EMAIL / BLOCKED_EMAIL with a message
    if (/free email/i.test(body.errors?.[0]?.message ?? '')) code = 'BLOCKED_EMAIL';
  } catch {
    /* non-JSON error */
  }
  if (res.status === 429) code = 'ERROR_429';
  throw new HubSpotError(ERROR_COPY[code] ?? 'Submission failed. Please check your work email and try again.', code);
}

/**
 * Asks our own serverless function (api/send-followup, Gmail SMTP from the Vercel side) to send the founder
 * follow-up email once Step 1 has reached HubSpot. Fire-and-forget: the visitor never waits for it, and a
 * failure never blocks the form. Skipped in dev and `?demo`.
 */
export function requestFollowUpEmail(email: string) {
  if (import.meta.env.DEV || new URLSearchParams(location.search).has('demo')) return;
  void fetch('/api/send-followup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
    keepalive: true,
  }).catch(() => {});
}

/**
 * Links this browser's HubSpot tracking cookie to a known contact when a page is opened from one of our
 * own emails (`?email=` on /book). Queued on `_hsq` before the tracking script loads, so the page view it
 * records on load is attributed to that contact; HubSpot still applies the visitor's cookie consent.
 * UTM parameters on the same link are read by the tracking script itself (source attribution).
 */
export function identifyFromUrl() {
  const email = new URLSearchParams(location.search).get('email')?.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
  const w = window as unknown as { _hsq?: { push: (cmd: unknown[]) => void } };
  // before the tracking script runs, _hsq is a plain array it replays on load (and its own page view
  // carries the identity); once loaded it is HubSpot's queue object, so send a page view ourselves
  const loaded = !!w._hsq && !Array.isArray(w._hsq);
  const q = (w._hsq = w._hsq || ([] as unknown[][]));
  q.push(['identify', { email }]);
  if (loaded) q.push(['trackPageView']);
}
