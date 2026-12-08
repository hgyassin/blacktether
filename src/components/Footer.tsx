import { FOOTER, NAV } from '../content/copy';
import { CookieSettingsButton } from './CookieSettings';

export function Footer({ tone = 'paper', className = '' }: { tone?: 'paper' | 'ink'; className?: string }) {
  const ink = tone === 'ink';
  const line = ink ? 'border-paper/15' : 'border-ink/12';
  const word = ink ? 'text-paper' : 'text-ink';
  const link = ink ? 'text-paper-muted hover:text-paper' : 'text-ink-muted hover:text-ink';
  return (
    <footer className={`mt-14 flex flex-col gap-4 border-t pt-6 text-[12.5px] sm:flex-row sm:items-center sm:justify-between ${line} ${className}`}>
      <a href="/" className={`font-display text-[22px] font-bold no-underline ${word}`}>
        {NAV.wordmark}
      </a>
      <nav aria-label="Legal" className={`flex flex-wrap items-center gap-x-5 gap-y-2 ${ink ? 'text-paper-muted' : 'text-ink-muted'}`}>
        <a href="/privacy" className={`no-underline transition-colors ${link}`}>
          Privacy Policy
        </a>
        <a href="/terms" className={`no-underline transition-colors ${link}`}>
          Terms of Use
        </a>
        <CookieSettingsButton className={`cursor-pointer border-0 bg-transparent p-0 text-[12.5px] transition-colors ${link}`} />
        <span className="font-mono text-[11.5px] tracking-[0.02em]">{FOOTER.legal}</span>
      </nav>
    </footer>
  );
}
