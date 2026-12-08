import { BRAND, FOOTER, NAV } from '../content/copy';
import { CookieSettingsButton } from './CookieSettings';

/** Wordmark + slogan on the left; legal links, our mission and the legal line on the right. */
export function Footer({ tone = 'paper', className = '' }: { tone?: 'paper' | 'ink'; className?: string }) {
  const ink = tone === 'ink';
  const line = ink ? 'border-paper/15' : 'border-ink/12';
  const word = ink ? 'text-paper' : 'text-ink';
  const muted = ink ? 'text-paper-muted' : 'text-ink-muted';
  const link = ink ? 'text-paper-muted hover:text-paper' : 'text-ink-muted hover:text-ink';
  return (
    <footer className={`mt-14 flex flex-col gap-6 border-t pt-6 text-[13px] sm:flex-row sm:items-start sm:justify-between ${line} ${className}`}>
      <div>
        <a href="/" className={`font-display text-[22px] font-bold no-underline ${word}`}>
          {NAV.wordmark}
        </a>
        <p className={`mt-1 font-mono text-[11.5px] tracking-[0.02em] ${muted}`}>{BRAND.slogan}</p>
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
