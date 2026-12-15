import nodemailer from 'nodemailer';
import { HTML, SUBJECT, TEXT } from './_lib/followup-template.js';
import { findContactId, logNote, siteUrl, trackUrl, validWorkEmail } from './_lib/common.js';

/**
 * POST /api/send-followup  { email }
 * Called by the waitlist form right after Step 1 reached HubSpot. Sends the founder follow-up email from
 * the company mailbox (SMTP_USER, default hesham@blacktethersecurity.com; Google SMTP with an app password). MAIL_FROM optionally sets the visible sender alias. Safe by default: without SMTP_PASS it does nothing.
 * Guards: fixed template (no caller-supplied content), work emails only, HubSpot contact must exist
 * (when HUBSPOT_PRIVATE_APP_TOKEN is set), one email per address per hour per warm instance.
 */
const recent = new Map<string, number>();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Req = { method?: string; body?: unknown };
type Res = { status: (n: number) => Res; json: (b: unknown) => void; setHeader: (k: string, v: string) => void };

export default async function handler(req: Req, res: Res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const raw = typeof req.body === 'string' ? safeParse(req.body) : (req.body as { email?: string } | undefined);
  const email = String(raw?.email ?? '').trim().toLowerCase();
  if (!validWorkEmail(email)) return res.status(400).json({ ok: false, error: 'invalid_email' });

  const pass = process.env.SMTP_PASS;
  const user = process.env.SMTP_USER || 'hesham@blacktethersecurity.com';
  const from = process.env.MAIL_FROM || user;
  if (!pass || !siteUrl()) return res.status(202).json({ ok: true, sent: false, reason: 'not_configured' });

  const last = recent.get(email);
  if (last && Date.now() - last < 3_600_000) return res.status(202).json({ ok: true, sent: false, reason: 'already_sent' });

  try {
    let contactId: string | null = null;
    if (process.env.HUBSPOT_PRIVATE_APP_TOKEN) {
      // HubSpot processes form submissions asynchronously; give the contact a few seconds to appear
      for (let i = 0; i < 4 && !contactId; i++) {
        contactId = await findContactId(email);
        if (!contactId) await sleep(1500);
      }
      if (!contactId) return res.status(202).json({ ok: true, sent: false, reason: 'no_contact' });
    }
    recent.set(email, Date.now());

    const fill = (s: string) =>
      s
        .replaceAll('{{BOOK_URL}}', trackUrl('click', email, 'book'))
        .replaceAll('{{PRIVACY_URL}}', trackUrl('click', email, 'privacy'))
        .replaceAll('{{PIXEL_URL}}', trackUrl('open', email));
    const transport = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass } });
    await transport.sendMail({
      from: `"Hesham Yassin, BlackTether" <${from}>`,
      replyTo: from,
      to: email,
      subject: SUBJECT,
      text: fill(TEXT),
      html: fill(HTML),
    });
    if (contactId) await logNote(contactId, 'Email sent: "' + SUBJECT + '" (follow-up after waitlist Step 1, sent from the BlackTether site).').catch(() => {});
    return res.status(200).json({ ok: true, sent: true });
  } catch (err) {
    recent.delete(email);
    console.error('[send-followup]', err instanceof Error ? err.message : err);
    return res.status(500).json({ ok: false, error: 'send_failed' });
  }
}

function safeParse(s: string) {
  try { return JSON.parse(s) as { email?: string }; } catch { return undefined; }
}
