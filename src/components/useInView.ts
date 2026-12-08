import { useEffect, useRef } from 'react';

/** Sets `data-in` on the element the first time it enters the viewport (drives CSS entrances). */
export function useInView<T extends HTMLElement | SVGElement>(once = true) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.in = '';
          if (once) io.disconnect();
        } else if (!once) {
          delete el.dataset.in;
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);
  return ref;
}
