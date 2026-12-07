import { useEffect, useRef, type ElementType, type ReactNode } from 'react';

/** Fades/lifts its children in once they enter the viewport (respects reduced motion via CSS). */
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children }: { as?: ElementType; delay?: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.in = '';
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} data-reveal="" className={className} style={{ ['--d' as string]: `${delay}ms` }}>
      {children}
    </Tag>
  );
}
