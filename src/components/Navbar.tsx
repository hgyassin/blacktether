import { useEffect, useRef } from 'react';
import { NAV } from '../content/copy';
import { scrollToTarget } from '../hooks/useStoryScroll';

/**
 * Sticky navbar — Playfair "Wayfarers" wordmark only (no emblem) + waitlist pill.
 * Background is fully transparent over the hero, gains opacity while scrolling down until it is
 * solid smoked glass from Section 2, and fades back out when scrolling up (driven by --nav-bg).
 * Its height is measured live (ResizeObserver → --nav-h) so headings never clip under it when a
 * phone rotates or an iPad tilts.
 */
export function Navbar({ home = true }: { home?: boolean }) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const h = Math.round(entry.borderBoxSize?.[0]?.blockSize ?? el.offsetHeight);
      document.documentElement.style.setProperty('--nav-h', `${h}px`);
    });
    ro.observe(el);
    if (!home) document.documentElement.style.setProperty('--nav-bg', '1');
    return () => ro.disconnect();
  }, [home]);

  return (
    <header
      ref={ref}
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-(--gutter) py-3 mobile-land:py-2"
      style={{
        background: 'rgba(13, 11, 10, calc(var(--nav-bg, 0) * 0.72))',
        backdropFilter: 'blur(calc(var(--nav-bg, 0) * 18px)) saturate(calc(1 + var(--nav-bg, 0) * 0.3))',
        WebkitBackdropFilter: 'blur(calc(var(--nav-bg, 0) * 18px)) saturate(calc(1 + var(--nav-bg, 0) * 0.3))',
        borderBottom: '1px solid rgba(245, 230, 216, calc(var(--nav-bg, 0) * 0.14))',
        paddingTop: 'max(12px, env(safe-area-inset-top))',
      }}
    >
      <a href="/" className="font-display text-[26px] leading-none font-bold tracking-[-0.01em] text-beige-100 no-underline mobile:text-[22px]" aria-label="Wayfarers — home">
        {NAV.wordmark}
      </a>
      <a
        href={home ? '#waitlist' : '/#waitlist'}
        onClick={(e) => {
          if (!home) return;
          e.preventDefault();
          scrollToTarget('#waitlist');
        }}
        className="rounded-full bg-beige-100 px-5 py-2.5 text-[13px] font-semibold text-obsidian-950 no-underline shadow-[0_8px_30px_-8px_rgba(217,119,54,0.45)] transition duration-300 ease-out-expo hover:bg-beige-50 hover:shadow-[0_10px_36px_-6px_rgba(217,119,54,0.6)] mobile:px-4 mobile:py-2 mobile:text-[12px]"
      >
        {NAV.cta}
      </a>
    </header>
  );
}
