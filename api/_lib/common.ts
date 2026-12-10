import { createHmac, timingSafeEqual } from 'node:crypto';

/** Public site origin used inside emails: SITE_URL (custom domain) wins, else Vercel's production host. */
export function siteUrl(): string {
  const v = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
  return v.replace(/\/$/, '');
}

const FREE = new Set(['gmail.com', 'googlemail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'live.com', 'icloud.com', 'me.com', 'aol.com', 'proton.me', 'protonmail.com', 'gmx.com', 'yandex.com', 'mail.com', 'zoho.com']);
export function validWorkEmail(email: string): boolean {
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
  return !FREE.has(email.split('@')[1].toLowerCase());
}

const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64url');
const unb64 = (s: string) => Buffer.from(s, 'base64url').toString('utf8');

function secret(): string {
  return process.env.TRACKING_SECRET || '';
}
function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('base64url').slice(0, 22);
}

/** Tracking link: `/api/t?k=open|click&e=<email>&to=<book|privacy>&s=<signature>`; the signature stops anyone forging events. */
export function trackUrl(kind: 'open' | 'click', email: string, to?: 'book' | 'privacy'): string {
  const e = b64(email);
  const s = sign(`${kind}|${e}|${to ?? ''}`);
  return `${siteUrl()}/api/t?k=${kind}&e=${e}${to ? `&to=${to}` : ''}&s=${s}`;
}
export function verifyTrack(kind: string, e: string, to: string, s: string): string | null {
  if (!secret() || !e || !s) return null;
  const want = Buffer.from(sign(`${kind}|${e}|${to}`));
  const got = Buffer.from(s);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try { return unb64(e); } catch { return null; }
}

/** HubSpot private-app calls (server only). Returns null when HUBSPOT_PRIVATE_APP_TOKEN is not set. */
export async function hs(path: string, init: { method?: string; body?: unknown } = {}): Promise<unknown | null> {
  const token = process.env.HUBSPOT_PRIVATE_APP_TOKEN;
  if (!token) return null;
  const base = process.env.HUBSPOT_API_BASE || 'https://api.hubapi.com';
  const res = await fetch(`${base}${path}`, {
    method: init.method ?? 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  if (!res.ok) throw new Error(`HubSpot ${path} → ${res.status}`);
  return res.status === 204 ? {} : res.json();
}

export async function findContactId(email: string): Promise<string | null> {
  const r = (await hs('/crm/v3/objects/contacts/search', {
    method: 'POST',
    body: { filterGroups: [{ filters: [{ propertyName: 'email', operator: 'EQ', value: email }] }], limit: 1 },
  })) as { results?: { id: string }[] } | null;
  return r?.results?.[0]?.id ?? null;
}

/** Logs an email event on the contact's timeline as a note (no custom properties needed). */
export async function logNote(contactId: string, text: string): Promise<void> {
  await hs('/crm/v3/objects/notes', {
    method: 'POST',
    body: {
      properties: { hs_timestamp: new Date().toISOString(), hs_note_body: text },
      associations: [{ to: { id: contactId }, types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 202 }] }],
    },
  });
}
