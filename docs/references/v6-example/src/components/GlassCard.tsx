import React, { useState } from 'react';
import styles from './GlassCard.module.scss';

export type GlassCardVariant = 'orbit' | 'swipe' | 'section';

export interface GlassCardProps {
  id: string;
  eyebrow?: string;
  title?: string;
  body?: string;
  variant?: GlassCardVariant;
  isActive?: boolean;
  isRear?: boolean;
  mobileVertical?: boolean;
  compactLandscape?: boolean;
  onSelect?: (id: string) => void;
  style?: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  id,
  eyebrow,
  title,
  body,
  variant = 'orbit',
  isActive = false,
  isRear = false,
  mobileVertical = false,
  compactLandscape = false,
  onSelect,
  style,
  className = '',
  children,
}) => {
  const [expanded, setExpanded] = useState<boolean>(isActive);

  if (mobileVertical) {
    const isOpen = expanded || isActive;
    return (
      <div
        className={`${styles.morphPill} ${
          isOpen ? styles['morphPill--expanded'] : styles['morphPill--collapsed']
        } ${compactLandscape ? styles['morphPill--landscape'] : ''} ${className}`}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
      >
        <button
          type="button"
          className={styles.morphPill__header}
          onClick={() => {
            setExpanded((prev) => !prev);
            onSelect?.(id);
          }}
          aria-expanded={isOpen}
        >
          <span className={styles.morphPill__badge}>
            {eyebrow || id.slice(0, 2).toUpperCase()}
          </span>
          <span className={styles.morphPill__pillLabel}>{title}</span>
        </button>
        <div className={styles.morphPill__drawer}>
          <div className={styles.morphPill__drawerInner}>
            {body && <p style={{ margin: 0 }}>{body}</p>}
            {children}
          </div>
        </div>
      </div>
    );
  }

  const variantClass =
    variant === 'swipe'
      ? styles['glassCard--swipe']
      : variant === 'section'
      ? styles['glassCard--section']
      : styles['glassCard--orbit'];

  return (
    <div
      id={id}
      style={style}
      onClick={() => onSelect?.(id)}
      className={`${styles.glassCard} ${variantClass} ${
        isActive ? styles['glassCard--active'] : ''
      } ${isRear ? styles['is-rear'] : ''} ${className}`}
    >
      <div>
        {eyebrow && <div className={styles.glassCard__eyebrow}>{eyebrow}</div>}
        {title && <h3 className={styles.glassCard__title}>{title}</h3>}
        {body && <p className={styles.glassCard__body}>{body}</p>}
      </div>
      {children}
    </div>
  );
};