import { StrictMode, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter-tight';
import '@fontsource/playfair-display/700.css';
import '@fontsource-variable/geist-mono';
import '../styles/tailwind.css';
import { Footer } from '../components/Footer';
import { PageShell } from '../components/LegalLayout';
import { HUBSPOT } from '../config';
import { identifyFromUrl } from '../lib/hubspot';

identifyFromUrl();

/**
 * Branded booking page for the 15-Min Discovery Call.
 * Embeds the HubSpot Meetings scheduling page (one-on-one, Mon–Fri 12:00–15:00, 15-min buffer,
 * synced to the connected Google Calendar so booked slots show busy, confirmation email + invite
 * sent by HubSpot). The waitlist follow-up email links here as /book?email={{ contact.email }}
 * so the scheduler arrives pre-filled.
 */
const EXPECT = [
  'A quick map of your AI agents, MCP servers and API surface — what an outside-in attacker sees first.',
  'Your top enterprise-deal security or compliance blocker, and how adversarial proof closes it.',
  'Your place in the Founders Cohort of design partners and locked-in results-based pricing.',
];

function Book() {
  const src = useMemo(() => {
    if (!HUBSPOT.meetingsUrl) return '';
    const u = new URL(HUBSPOT.meetingsUrl);
    u.searchParams.set('embed', 'true');
    const params = new URLSearchParams(location.search);
    ['email', 'firstName', 'lastName'].forEach((k) => {
      const v = params.get(k);
      if (v) u.searchParams.set(k, v);
    });
    return u.toString();
  }, []);

  useEffect(() => {
    if (!src) return;
    const s = document.createElement('script');
    s.src = 'https://static.hsappstatic.net/MeetingsEmbed/ex/MeetingsEmbedCode.js';
    s.async = true;
    document.body.appendChild(s);
    return () => s.remove();
  }, [src]);

  return (
    <PageShell>
      <div className="col-span-12 grid gap-8 border border-ink/12 bg-paper p-[clamp(20px,4vw,48px)] desktop:grid-cols-12">
        <div className="desktop:col-span-5">
          <p className="wf-eyebrow mb-4 text-ink-muted">Founders Cohort · 15 minutes</p>
          <h1 className="text-[clamp(32px,4.2vw,60px)] leading-[1.02] font-semibold tracking-[-0.04em] text-ink text-balance">Reserve your 15-Min Discovery Call.</h1>
          <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-ink-muted">
            A sharp, founder-to-founder conversation to review your stack priorities — no slides, no sales script. Pick any open slot; you’ll get a confirmation email with the calendar
            invite straight away.
          </p>
          <ul className="mt-8 space-y-4">
            {EXPECT.map((e, i) => (
              <li key={i} className="flex gap-4 text-[15px] leading-relaxed text-ink">
                <span className="grid size-7 shrink-0 place-items-center bg-ink font-mono text-[11px] font-medium text-paper">0{i + 1}</span>
                {e}
              </li>
            ))}
          </ul>
          <p className="mt-8 font-mono text-[12px] text-ink-muted">Available Monday–Friday, 12:00–15:00. Times are shown in your local time zone.</p>
        </div>
        <div className="min-h-[640px] overflow-hidden border border-ink/12 bg-white desktop:col-span-7">
          {src ? (
            <div className="meetings-iframe-container h-full" data-src={src} />
          ) : (
            <div className="wf-dots grid h-full min-h-[640px] place-items-center p-8 text-center">
              <div>
                <p className="wf-eyebrow mb-3 text-ink-muted">Scheduler</p>
                <p className="max-w-sm bg-paper text-[15px] text-ink-muted">The booking calendar is being connected. Please check back shortly.</p>
              </div>
            </div>
          )}
        </div>
        <div className="desktop:col-span-12">
          <Footer className="mt-4" />
        </div>
      </div>
    </PageShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Book />
  </StrictMode>
);
