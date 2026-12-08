import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter-tight';
import '@fontsource/playfair-display/700.css';
import '@fontsource-variable/geist-mono';
import '../styles/tailwind.css';
import { Footer } from '../components/Footer';
import { FoundersWaitlistForm } from '../components/FoundersWaitlistForm';
import { PageShell } from '../components/LegalLayout';
import { CLIMAX, NAV } from '../content/copy';

/** Standalone, branded waitlist page: nothing on it but the 2-step form (every CTA on the site lands here). */
function Waitlist() {
  return (
    <PageShell cta={false}>
      <div className="col-span-12 mx-auto flex w-full max-w-xl flex-col">
        <p className="wf-eyebrow mb-4 text-ink-muted">{CLIMAX.eyebrow}</p>
        <h1 className="mb-8 text-[clamp(34px,4.4vw,52px)] leading-[1.02] font-semibold tracking-[-0.04em] text-ink text-balance">{NAV.cta}</h1>
        <FoundersWaitlistForm />
        <Footer className="mt-10" />
      </div>
    </PageShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Waitlist />
  </StrictMode>
);
