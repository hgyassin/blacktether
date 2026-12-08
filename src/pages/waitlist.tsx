import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter-tight';
import '@fontsource/playfair-display/700.css';
import '../styles/tailwind.css';
import { Footer } from '../components/Footer';
import { FoundersWaitlistForm } from '../components/FoundersWaitlistForm';
import { PageShell } from '../components/LegalLayout';
import { NAV } from '../content/copy';

/** Standalone, branded waitlist page: nothing on it but the 2-step form (every CTA on the site lands here). */
function Waitlist() {
  return (
    <PageShell cta={false}>
      <div className="col-span-12 mx-auto flex w-full max-w-xl flex-col">
        <h1 className="mb-6 text-[clamp(30px,4vw,44px)] leading-[1.05] font-semibold tracking-[-0.035em] text-beige-50">{NAV.cta}</h1>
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
