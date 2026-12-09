import type { ReactNode } from 'react';
import { useDeviceProfile } from '../hooks/useDeviceProfile';
import { SiteFooter } from './Footer';
import { Navbar } from './Navbar';
import { PulseDots } from './PulseDots';
import { Reveal, Words } from './Reveal';

/**
 * Shared shell for every page that is not the home page: the same chrome as the landing page.
 * Paper, no dot grid, the navbar that turns solid on scroll, a centred hero-style heading, and the
 * same ink footer band (seam, footer, dot-field waves) that closes the home page.
 */
export function PageShell({ children, cta = true }: { children: ReactNode; cta?: boolean }) {
  useDeviceProfile();
  return (
    <>
      <Navbar cta={cta} />
      <main className="relative px-(--gutter) pt-[calc(var(--nav-h)+clamp(32px,8vh,104px))] pb-[clamp(160px,20vh,220px)] mobile:pb-[120px]">{children}</main>
      <SiteFooter />
    </>
  );
}

/** Centred heading block in the hero's style: pulse-dot eyebrow, word-by-word headline, optional sub. */
export function PageHead({ eyebrow, title, sub, className = '' }: { eyebrow: string; title: string; sub?: ReactNode; className?: string }) {
  return (
    <header className={`mx-auto w-full text-center tablet-up:max-w-[75vw] ${className}`}>
      <Reveal>
        <p className="inline-flex items-center gap-3 font-mono text-[12px] font-medium tracking-[0.08em] text-ink-muted uppercase mobile:text-[11px] mobile:leading-[1.5]">
          <PulseDots size={20} />
          <span>{eyebrow}</span>
        </p>
      </Reveal>
      <Words as="h1" text={title} delay={120} className="mt-6 text-[clamp(40px,5.6vw,84px)] leading-[0.98] font-semibold tracking-[-0.045em] text-ink text-balance" />
      {sub && (
        <Reveal delay={360}>
          <p className="mx-auto mt-6 max-w-[46ch] text-[clamp(18px,1.55vw,22px)] leading-[1.45] font-medium text-ink-muted text-pretty">{sub}</p>
        </Reveal>
      )}
    </header>
  );
}

export function LegalLayout({ title, updated, intro, children }: { title: string; updated: string; intro: ReactNode; children: ReactNode }) {
  return (
    <PageShell>
      <PageHead eyebrow="Legal" title={title} sub={<span className="font-mono text-[13px] font-normal">Last updated: {updated}</span>} />
      <article className="mx-auto mt-[clamp(40px,7vh,80px)] w-full max-w-3xl">
        <div className="legal-prose">{intro}</div>
        <div className="legal-prose">{children}</div>
      </article>
    </PageShell>
  );
}
