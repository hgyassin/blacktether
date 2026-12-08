import type { CSSProperties } from 'react';
import s from './Drawings.module.scss';

/** Animated line icons for the four attack vectors (paper strokes on ink, ember for the moving part). */
const v = (vars: Record<string, string | number>) => vars as CSSProperties;

// ------------------------------------------------------------------ S2 threat icons (on ink)
export function ThreatIcon({ id }: { id: string }) {
  switch (id) {
    case 'tokens':
      return (
        <svg viewBox="0 0 64 64" className={s.icon} aria-hidden="true">
          <circle cx={22} cy={34} r={10} />
          <circle cx={22} cy={34} r={3.5} />
          <path d="M32 34h24M46 34v7M52 34v5" />
          {[0, 0.8, 1.6].map((d, i) => (
            <circle key={i} cx={20} cy={26} r={2.4} className={`${s.accent} ${s.leak}`} style={v({ '--delay': `${d}s`, '--dx': `${-10 + i * 7}px`, '--dy': '-18px' })} />
          ))}
        </svg>
      );
    case 'shadow-ai':
      return (
        <svg viewBox="0 0 64 64" className={s.icon} aria-hidden="true">
          <rect x={8} y={20} width={36} height={32} rx={2} className={s.dashed} />
          <path d="M26 28l2.2 5.8L34 36l-5.8 2.2L26 44l-2.2-5.8L18 36l5.8-2.2z" className={s.spin} />
          {[6, 12, 18].map((r, i) => (
            <path key={r} d={`M44 ${20 - r}A${r} ${r} 0 0 1 ${44 + r} 20`} className={`${s.accentStroke} ${s.wave}`} style={v({ '--delay': `${i * 0.4}s` })} />
          ))}
        </svg>
      );
    case 'mcp-hijack':
      return (
        <svg viewBox="0 0 64 64" className={s.icon} aria-hidden="true">
          <g className={s.puppet}>
            <path d="M14 8h36" strokeWidth={2.2} />
            <path d="M16 8l4 22M48 8l-4 22M32 8v8" className={s.dashed} />
            <circle cx={32} cy={18} r={2} />
            <rect x={18} y={24} width={28} height={22} rx={5} />
            <circle cx={27} cy={35} r={2.6} className={s.eye} />
            <circle cx={37} cy={35} r={2.6} className={s.eye} />
            <path d="M24 52v-6M40 52v-6" />
          </g>
        </svg>
      );
    case 'sandbox-escape':
    default:
      return (
        <svg viewBox="0 0 64 64" className={s.icon} aria-hidden="true">
          <path d="M42 26V12H10v40h32V36" />
          <path d="M42 26l6-3M42 36l6 3" className={s.dashed} />
          <rect x={18} y={36} width={8} height={8} className={`${s.accent} ${s.escape}`} />
        </svg>
      );
  }
}
