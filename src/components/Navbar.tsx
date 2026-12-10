import { useEffect, useRef } from 'react';
import { NAV } from '../content/copy';
import { WAITLIST_PATH } from '../config';

/**
 * Sticky navbar: Playfair "BlackTether" wordmark + waitlist pill.
 * Transparent over the hero; it fills to solid paper with a hairline as you scroll (--nav-bg 0 → 1)
 * and fades back out on the way up. Its height is measured live (ResizeObserver → --nav-h) so
 * headings never clip under it when a phone rotates or an iPad tilts.
 */
export function Navbar({ home = true, cta = true }: { home?: boolean; cta?: boolean }) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(([entry]) => {
      const h = Math.round(entry.borderBoxSize?.[0]?.blockSize ?? el.offsetHeight);
      root.style.setProperty('--nav-h', `${h}px`);
    });
    ro.observe(el);
    if (!home) {
      root.style.setProperty('--nav-bg', '1');
      return () => ro.disconnect();
    }
    let raf = 0;
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => root.style.setProperty('--nav-bg', Math.min(1, Math.max(0, window.scrollY / 160)).toFixed(3)));
    };
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', sync);
    };
  }, [home]);

  return (
    <header
      ref={ref}
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-(--gutter) py-3 mobile-land:py-2"
      style={{
        background: 'rgb(251 246 241 / calc(var(--nav-bg, 0) * 0.9))',
        backdropFilter: 'blur(calc(var(--nav-bg, 0) * 14px))',
        borderBottom: '1px solid rgb(13 11 10 / calc(var(--nav-bg, 0) * 0.1))',
        paddingTop: 'max(12px, env(safe-area-inset-top))',
      }}
    >
      <a href="/" className="font-display text-[26px] leading-none font-bold tracking-[-0.01em] text-ink no-underline mobile:text-[22px]" aria-label="BlackTether — home">
        {NAV.wordmark}
      </a>
      {cta && (
        <a
          href={WAITLIST_PATH}
          className="rounded-full bg-ink px-5 py-2.5 text-[13.5px] font-semibold text-paper no-underline transition-colors duration-300 hover:bg-ink-3 mobile:px-4 mobile:py-2 mobile:text-[12.5px]"
        >
          {NAV.cta}
        </a>
      )}
    </header>
  );
}
