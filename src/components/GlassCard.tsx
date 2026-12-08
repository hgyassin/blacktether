import type { CSSProperties, ReactNode } from 'react';
import styles from './GlassCard.module.scss';

/** Sharp-edged glass panel — Section 3 swipe strip (panels sit 8px apart, nearly continuous). */
export function SwipeCard({
  eyebrow,
  title,
  body,
  active,
  compact = false,
  style,
}: {
  eyebrow: string;
  title: string;
  body: string;
  active: boolean;
  compact?: boolean;
  style?: CSSProperties;
}) {
  return (
    <article className={`${styles.swipe} ${active ? styles.active : ''} ${compact ? styles.compact : ''}`} style={style} aria-current={active ? 'true' : undefined}>
      <div className={styles.eyebrow}>{eyebrow}</div>
      <div>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.body}>{body}</p>
      </div>
    </article>
  );
}

/** One smoked-glass surface wrapping the whole Section 4. */
export function SectionGlass({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${styles.section} ${className}`}>{children}</div>;
}

/** All mobile screens (minSide < 600): a single surface that morphs from a pill into a card. */
export function MorphPill({
  id,
  badge,
  title,
  body,
  open,
  landscape,
  onToggle,
}: {
  id: string;
  badge: string;
  title: string;
  body: string;
  open: boolean;
  landscape: boolean;
  onToggle: () => void;
}) {
  return (
    <div className={`${styles.pill} ${open ? styles.open : ''} ${landscape ? styles.landscape : ''}`}>
      <button type="button" className={styles.pillHeader} onClick={onToggle} aria-expanded={open} aria-controls={`pill-${id}`}>
        <span className={styles.badge}>{badge}</span>
        <span className={styles.pillLabel}>{title}</span>
        <svg className={styles.chev} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className={styles.drawer} id={`pill-${id}`}>
        <div className={styles.drawerInner}>
          <p style={{ margin: 0 }}>{body}</p>
        </div>
      </div>
    </div>
  );
}
