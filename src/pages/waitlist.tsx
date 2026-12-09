import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter-tight';
import '@fontsource/playfair-display/700.css';
import '@fontsource-variable/geist-mono';
import '../styles/tailwind.css';
import { FoundersWaitlistForm } from '../components/FoundersWaitlistForm';
import { PageHead, PageShell } from '../components/LegalLayout';
import { Reveal } from '../components/Reveal';
import { HERO, NAV } from '../content/copy';

/** Standalone, branded waitlist page: nothing on it but the 2-step form (every CTA on the site lands here). */
function Waitlist() {
  return (
    <PageShell cta={false}>
      <PageHead eyebrow={HERO.eyebrow} title={NAV.cta} sub={HERO.sub} />
      <Reveal delay={420} className="mx-auto mt-[clamp(36px,6vh,64px)] w-full max-w-xl">
        <FoundersWaitlistForm />
      </Reveal>
    </PageShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Waitlist />
  </StrictMode>
);
