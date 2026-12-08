import type { ReactNode } from 'react';
import { useDeviceProfile } from '../hooks/useDeviceProfile';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

/** Shared shell for the static pages: paper with a faint dot grid, crisp bordered document sheet. */
export function PageShell({ children, cta = true }: { children: ReactNode; cta?: boolean }) {
  useDeviceProfile();
  return (
    <>
      <div aria-hidden="true" className="wf-dots fixed inset-0 -z-10 [mask-image:linear-gradient(to_bottom,#000,transparent_70%)]" />
      <Navbar home={false} cta={cta} />
      <main className="wf-grid pt-[calc(var(--nav-h)+clamp(24px,6vh,64px))] pb-10">{children}</main>
    </>
  );
}

export function LegalLayout({ title, updated, intro, children }: { title: string; updated: string; intro: ReactNode; children: ReactNode }) {
  return (
    <PageShell>
      <article className="col-span-12 mx-auto w-full max-w-3xl border border-ink/12 bg-paper p-[clamp(24px,5vw,56px)]">
        <p className="wf-eyebrow mb-4 text-ink-muted">Legal</p>
        <h1 className="text-[clamp(34px,5vw,56px)] leading-[1.02] font-semibold tracking-[-0.035em] text-ink">{title}</h1>
        <p className="mt-3 font-mono text-[12px] text-ink-muted">Last updated: {updated}</p>
        <div className="legal-prose mt-8">{intro}</div>
        <div className="legal-prose">{children}</div>
        <Footer />
      </article>
    </PageShell>
  );
}
