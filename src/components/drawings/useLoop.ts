import { useEffect, useRef, useState, type RefObject } from 'react';

export const prefersReducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** `?style=blocks` switches the drawings to the pixel-block exploration. */
export function useBlocks() {
  const [blocks] = useState(() => typeof location !== 'undefined' && new URLSearchParams(location.search).get('style') === 'blocks');
  return blocks;
}

/**
 * A looping clock for scripted drawings: returns [msIntoCycle, cycleIndex], ticking every `step` ms
 * only while `ref` is on screen. Under reduced motion it parks at `still` (a representative frame).
 */
export function useLoop(ref: RefObject<Element | null>, cycle: number, still: number, step = 100): [number, number] {
  const reduce = useRef(prefersReducedMotion());
  const [t, setT] = useState<[number, number]>(() => [reduce.current ? still : 0, 0]);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce.current) return;
    let timer = 0;
    let start = performance.now() - 0;
    let pausedAt = 0;
    const tick = () => {
      const e = performance.now() - start;
      setT([e % cycle, Math.floor(e / cycle)]);
    };
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) {
        if (pausedAt) start += performance.now() - pausedAt;
        pausedAt = 0;
        clearInterval(timer);
        timer = window.setInterval(tick, step);
      } else {
        clearInterval(timer);
        pausedAt = performance.now();
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [ref, cycle, step]);
  return t;
}
