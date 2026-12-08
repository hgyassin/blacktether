import type { ReactNode } from 'react';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

/** Shared shell for the static pages: still canyon plate (no WebGL), smoked-glass document card. */
export function PageShell({ children, cta = true }: { children: ReactNode; cta?: boolean }) {
  return (
    <>
      <div aria-hidden="true" className="fixed inset-0 -z-10">
        <div className="absolute inset-0 scale-110 bg-cover bg-center blur-md" style={{ backgroundImage: "url('/plates/ground-1024.jpg')" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian-950/70 via-obsidian-950/80 to-obsidian-950/95" />
      </div>
      <Navbar home={false} cta={cta} />
      <main className="wf-grid pt-[calc(var(--nav-h)+clamp(24px,6vh,64px))] pb-10">{children}</main>
    </>
  );
}

export function LegalLayout({ title, updated, intro, children }: { title: string; updated: string; intro: ReactNode; children: ReactNode }) {
  return (
    <PageShell>
      <article className="col-span-12 mx-auto w-full max-w-3xl rounded-[28px] border border-beige-100/15 bg-obsidian-900/60 p-[clamp(24px,5vw,56px)] shadow-[0_30px_80px_-30px_rgba(13,11,10,0.9),inset_0_1px_0_rgba(245,230,216,0.14)] backdrop-blur-xl">
        <p className="wf-eyebrow mb-3">Legal</p>
        <h1 className="text-[clamp(34px,5vw,56px)] leading-[1.02] font-semibold tracking-[-0.03em] text-beige-50">{title}</h1>
        <p className="mt-3 text-[13px] text-beige-400">Last updated: {updated}</p>
        <div className="legal-prose mt-8">{intro}</div>
        <div className="legal-prose">{children}</div>
        <Footer />
      </article>
    </PageShell>
  );
}
