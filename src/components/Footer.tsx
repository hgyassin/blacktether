import type { ReactNode } from 'react';
import { BRAND, FOOTER, NAV } from '../content/copy';
import { CookieSettingsButton } from './CookieSettings';
import { DotField } from './DotField';
import { Voxel } from './drawings/voxel';

/** Wordmark + slogan on the left; legal links, our mission and the legal line on the right. */
export function Footer({ tone = 'paper', className = '' }: { tone?: 'paper' | 'ink'; className?: string }) {
  const ink = tone === 'ink';
  const word = ink ? 'text-paper' : 'text-ink';
  const muted = ink ? 'text-paper-muted' : 'text-ink-muted';
  const link = ink ? 'text-paper-muted hover:text-paper' : 'text-ink-muted hover:text-ink';
  return (
    <footer className={`flex flex-col gap-6 text-[13px] sm:flex-row sm:items-start sm:justify-between ${className}`}>
      <div className="flex items-end gap-4">
        <Voxel name="mascot" size={64} className="wf-mascot" />
        <div>
          <a href="/" className={`font-display text-[22px] font-bold no-underline ${word}`}>
            {NAV.wordmark}
          </a>
          <p className={`mt-1 font-mono text-[11.5px] tracking-[0.02em] ${muted}`}>{BRAND.slogan}</p>
        </div>
      </div>
      <div className={`flex max-w-[34rem] flex-col gap-2 ${muted}`}>
        <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a href="/privacy" className={`no-underline transition-colors ${link}`}>
            Privacy Policy
          </a>
          <a href="/terms" className={`no-underline transition-colors ${link}`}>
            Terms of Use
          </a>
          <CookieSettingsButton className={`cursor-pointer border-0 bg-transparent p-0 text-[13px] transition-colors ${link}`} />
        </nav>
        <p className={`mt-3 font-semibold ${word}`}>{FOOTER.missionLabel}</p>
        <p className="leading-[1.6]">{FOOTER.mission}</p>
        <p className="mt-3 font-mono text-[11.5px] tracking-[0.02em]">{FOOTER.legal}</p>
      </div>
    </footer>
  );
}

/**
 * The ink band that closes every page: a halftone seam down from the paper above, optional content
 * (the home page's S4), the footer with no separator line, then the dot-field waves in their own band.
 */
export function SiteFooter({ children, id, tall = false }: { children?: ReactNode; id?: string; tall?: boolean }) {
  return (
    <section id={id} className="relative overflow-x-clip bg-ink text-paper">
      <DotField variant="seam-down" className={`absolute inset-x-0 bottom-full w-full ${tall ? 'h-[220px] mobile:h-[140px]' : 'h-[120px] mobile:h-[80px]'}`} />
      {children ?? <div className="h-[clamp(64px,10vh,120px)]" />}
      <div className="px-(--gutter)">
        <Footer tone="ink" className="relative" />
      </div>
      <div className="relative mt-6 h-[clamp(200px,34vh,380px)] overflow-hidden mobile:h-[180px]" aria-hidden="true">
        <DotField variant="field" className="absolute inset-0 h-full w-full opacity-70" />
      </div>
    </section>
  );
}
