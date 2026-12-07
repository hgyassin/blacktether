import { FOOTER, NAV } from '../content/copy';

export function Footer({ className = '' }: { className?: string }) {
  return (
    <footer className={`mt-14 flex flex-col gap-4 border-t border-beige-100/12 pt-6 text-[12px] text-beige-400 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <a href="/" className="font-display text-[22px] font-bold text-beige-100 no-underline">
        {NAV.wordmark}
      </a>
      <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <a href="/privacy" className="text-beige-300 no-underline transition hover:text-beige-50">
          Privacy Policy
        </a>
        <a href="/terms" className="text-beige-300 no-underline transition hover:text-beige-50">
          Terms of Use
        </a>
        <button
          type="button"
          onClick={() => {
            // re-open HubSpot's cookie banner (Privacy & Consent)
            const w = window as unknown as { _hsp?: unknown[] };
            (w._hsp = w._hsp || []).push(['showBanner']);
          }}
          className="cursor-pointer border-0 bg-transparent p-0 text-[12px] text-beige-300 transition hover:text-beige-50"
        >
          Cookie Settings
        </button>
        <span>{FOOTER.legal}</span>
      </nav>
    </footer>
  );
}
