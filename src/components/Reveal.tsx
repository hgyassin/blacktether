import type { ElementType, ReactNode } from 'react';
import { useInView } from './useInView';

/**
 * Fades/lifts its children in once they enter the viewport (respects reduced motion via CSS).
 * `fade` skips the lift: use it for things people tap right away (the S2 pills), so nothing slides under a finger.
 */
export function Reveal({ as: Tag = 'div', delay = 0, fade = false, className = '', children }: { as?: ElementType; delay?: number; fade?: boolean; className?: string; children: ReactNode }) {
  const ref = useInView<HTMLElement>();
  return (
    <Tag ref={ref} data-reveal={fade ? 'fade' : ''} className={className} style={{ ['--d' as string]: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

/**
 * Headline that enters word by word (the crisp, per-word type entrance), with an optional
 * highlighted tail phrase drawn as a flat ember marker. The text stays one readable string for
 * assistive tech: the spans only split it visually.
 */
export function Words({ as: Tag = 'h2', text, mark, delay = 0, className = '' }: { as?: ElementType; text: string; mark?: string; delay?: number; className?: string }) {
  const ref = useInView<HTMLElement>();
  const head = mark && text.endsWith(mark) ? text.slice(0, -mark.length).trimEnd() : text;
  const words = head.split(' ');
  return (
    <Tag ref={ref} className={`wf-words ${className}`} style={{ ['--d' as string]: `${delay}ms` }}>
      {words.map((w, i) => (
        <span key={i}>
          <span className="wf-word" style={{ ['--i' as string]: i }}>
            {w}
          </span>{' '}
        </span>
      ))}
      {mark && head !== text && (
        <span className="wf-word" style={{ ['--i' as string]: words.length }}>
          <mark className="relative bg-transparent text-inherit [white-space:nowrap]">
            <span aria-hidden="true" className="absolute inset-x-[-0.08em] top-[0.12em] bottom-[0.02em] -z-0 -rotate-[0.6deg] bg-(image:--grad-aurora-soft)" />
            <span className="relative">{mark}</span>
          </mark>
        </span>
      )}
    </Tag>
  );
}
