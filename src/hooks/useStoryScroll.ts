import Lenis from 'lenis';
import { useEffect } from 'react';
import { story } from '../scene/story';

/**
 * Smooth scrolling (Lenis) + the scroll → story-timeline mapping.
 *
 * Anchors (document offsets, recomputed on any layout change):
 *   t=0  top of page (Hero)
 *   t=1  Agitation section reaches the top
 *   t=2  end of the Agitation sticky dwell
 *   t=3  Value-Map runway starts (pinned)
 *   t=4  Value-Map runway ends
 *   t=5  Climax section reaches the top (under the navbar)
 * Each frame also publishes `--nav-bg` (navbar background opacity: 0 on the hero → 1 from
 * Section 2, fading back out on scroll up).
 */
type FrameCb = (t: number, scrollY: number) => void;
const frameCbs = new Set<FrameCb>();
export function onStoryFrame(cb: FrameCb) {
  frameCbs.add(cb);
  return () => {
    frameCbs.delete(cb);
  };
}

let lenisRef: Lenis | null = null;
export function scrollToTarget(selector: string) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return;
  const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
  if (lenisRef) lenisRef.scrollTo(el, { offset: -nav, duration: 1.8 });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - nav, behavior: story.reducedMotion ? 'auto' : 'smooth' });
}

export function useStoryScroll(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    story.reducedMotion = reduced;
    const lenis = reduced ? null : new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false, wheelMultiplier: 0.9 });
    lenisRef = lenis;

    let anchors = [0, 1, 2, 3, 4, 5];
    const docTop = (el: Element | null) => (el ? el.getBoundingClientRect().top + window.scrollY : 0);
    const measure = () => {
      const vh = window.innerHeight;
      const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
      const s2 = document.querySelector('[data-story="agitation"]') as HTMLElement | null;
      const s3 = document.querySelector('[data-story="value"]') as HTMLElement | null;
      const s4 = document.querySelector('[data-story="climax"]') as HTMLElement | null;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const a1 = docTop(s2);
      const a2 = Math.max(a1 + vh * 0.35, a1 + (s2?.offsetHeight ?? vh) - vh);
      const a3 = Math.max(a2 + vh * 0.5, docTop(s3));
      const a4 = Math.max(a3 + vh * 0.5, a3 + (s3?.offsetHeight ?? vh) - vh);
      const a5 = Math.min(max, Math.max(a4 + vh * 0.6, docTop(s4) - nav));
      anchors = [0, a1, a2, a3, a4, a5];
      (window as unknown as { __wfAnchors?: number[] }).__wfAnchors = anchors; // QA / video capture
    };

    const toT = (y: number) => {
      for (let i = 0; i < anchors.length - 1; i++) {
        if (y <= anchors[i + 1]) return i + Math.max(0, (y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i]));
      }
      return 5;
    };

    let raf = 0;
    const tick = (now: number) => {
      lenis?.raf(now);
      const y = window.scrollY;
      const t = toT(y);
      story.t = t;
      const navFade = Math.min(1, Math.max(0, y / Math.max(1, anchors[1] * 0.85)));
      document.documentElement.style.setProperty('--nav-bg', navFade.toFixed(3));
      frameCbs.forEach((cb) => cb(t, y));
      raf = requestAnimationFrame(tick);
    };

    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', measure);
      lenis?.destroy();
      lenisRef = null;
    };
  }, [enabled]);
}
