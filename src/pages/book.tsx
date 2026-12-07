import { StrictMode, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter-tight';
import '@fontsource/playfair-display/700.css';
import '../styles/tailwind.css';
import { Footer } from '../components/Footer';
import { PageShell } from '../components/LegalLayout';
import { HUBSPOT } from '../config';

/**
 * Branded booking page for the 15-Min Founder Architecture Call.
 * Embeds the HubSpot Meetings scheduling page (one-on-one, Mon–Fri 12:00–15:00, 15-min buffer,
 * synced to the connected Google Calendar so booked slots show busy, confirmation email + invite
 * sent by HubSpot). The waitlist follow-up email links here as /book?email={{ contact.email }}
 * so the scheduler arrives pre-filled.
 */
const EXPECT = [
  'A quick map of your AI agents, MCP servers and API surface — what an outside-in attacker sees first.',
  'Your top enterprise-deal security or compliance blocker, and how adversarial proof closes it.',
  'Your place in the founding design-partner cohort and locked-in results-based pricing.',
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
      <div className="col-span-12 grid gap-6 rounded-[28px] border border-beige-100/15 bg-obsidian-900/55 p-[clamp(20px,4vw,48px)] shadow-[0_30px_80px_-30px_rgba(13,11,10,0.9),inset_0_1px_0_rgba(245,230,216,0.14)] backdrop-blur-xl desktop:grid-cols-12">
        <div className="desktop:col-span-5">
          <p className="wf-eyebrow mb-4">Founding Cohort · 15 minutes</p>
          <h1 className="text-[clamp(32px,4.2vw,60px)] leading-[1.02] font-semibold tracking-[-0.03em] text-beige-50 text-balance">Reserve your Founder Architecture Call.</h1>
          <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-beige-300">
            A sharp, founder-to-founder conversation to review your stack priorities — no slides, no sales script. Pick any open slot; you’ll get a confirmation email with the calendar
            invite straight away.
          </p>
          <ul className="mt-8 space-y-4">
            {EXPECT.map((e, i) => (
              <li key={i} className="flex gap-4 text-[14px] leading-relaxed text-beige-300">
                <span className="grid size-7 shrink-0 place-items-center rounded-full border border-ember-400/50 bg-ember-500/15 text-[11px] font-bold text-ember-400">0{i + 1}</span>
                {e}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[12px] text-beige-400">Available Monday–Friday, 12:00–15:00. Times are shown in your local time zone.</p>
        </div>
        <div className="min-h-[640px] overflow-hidden rounded-[22px] border border-beige-100/12 bg-beige-50 desktop:col-span-7">
          {src ? (
            <div className="meetings-iframe-container h-full" data-src={src} />
          ) : (
            <div className="grid h-full min-h-[640px] place-items-center bg-obsidian-950/60 p-8 text-center">
              <div>
                <p className="wf-eyebrow mb-3">Scheduler</p>
                <p className="max-w-sm text-[15px] text-beige-300">The booking calendar is being connected. Please check back shortly.</p>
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
