import { findContactId, logNote, siteUrl, verifyTrack } from './_lib/common.js';

/**
 * GET /api/t?k=open|click&e=…&to=book|privacy&s=…
 * Email open pixel and click redirect. Events are logged on the HubSpot contact (private-app token, server only).
 * The click redirect goes only to our own /book and /privacy pages, so it cannot be used as an open redirect.
 */
const GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
type Req = { query: Record<string, string | string[] | undefined> };
type Res = { status: (n: number) => Res; setHeader: (k: string, v: string) => void; end: (b?: unknown) => void };
const q = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export default async function handler(req: Req, res: Res) {
  const kind = q(req.query.k);
  const to = q(req.query.to);
  const email = verifyTrack(kind, q(req.query.e), to, q(req.query.s));
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (email) {
    try {
      const id = await findContactId(email);
      if (id) {
        await logNote(id, kind === 'open' ? 'Email opened: founder follow-up.' : `Email link clicked: ${to === 'privacy' ? 'Privacy Policy' : 'Book a call'}.`);
      }
    } catch (err) {
      console.error('[t]', err instanceof Error ? err.message : err);
    }
  }

  if (kind === 'click') {
    const base = siteUrl() || '';
    const dest = to === 'privacy' ? `${base}/privacy` : `${base}/book?email=${encodeURIComponent(email ?? '')}&utm_source=email&utm_medium=email&utm_campaign=founders_waitlist&utm_content=book_call_button`;
    res.setHeader('Location', email || to === 'privacy' ? dest : `${base}/book`);
    return res.status(302).end();
  }
  res.setHeader('Content-Type', 'image/gif');
  res.status(200).end(GIF);
}
