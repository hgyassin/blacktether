import type { CSSProperties, ReactNode } from 'react';
import s from './Drawings.module.scss';

/**
 * Simple, animated line drawings (the brand's "moving icons"): one stroke weight, ink or paper,
 * ember as the only accent. All decorative: the copy next to them carries the meaning.
 */

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

// ------------------------------------------------------------------ geometry helpers
type P = [number, number];
function isoCube(cx: number, cy: number, e: number) {
  const k = e * 0.866;
  return {
    T: [cx, cy - e] as P,
    UR: [cx + k, cy - e / 2] as P,
    LR: [cx + k, cy + e / 2] as P,
    B: [cx, cy + e] as P,
    LL: [cx - k, cy + e / 2] as P,
    UL: [cx - k, cy - e / 2] as P,
    C: [cx, cy] as P,
  };
}
const pts = (...p: P[]) => p.map((q) => q.join(',')).join(' ');

/** Faceted obsidian stone, centred on (cx, cy), radius r: ink body, one ember facet. */
function Stone({ cx, cy, r, ink = '#0d0b0a', line = 'currentColor' }: { cx: number; cy: number; r: number; ink?: string; line?: string }) {
  const p = (x: number, y: number): P => [cx + x * r, cy + y * r];
  const a = p(0, -1), b = p(0.78, -0.42), c = p(0.62, 0.62), d = p(-0.1, 0.95), e = p(-0.8, 0.4), f = p(-0.66, -0.55), m = p(0.05, 0.05);
  return (
    <g strokeLinejoin="round">
      <polygon points={pts(a, b, c, d, e, f)} fill={ink} stroke={line} strokeWidth={1.5} />
      <polygon points={pts(a, b, m)} fill="#d97736" />
      <polyline points={pts(f, m, c)} fill="none" stroke={line} strokeOpacity={0.55} strokeWidth={1} />
      <polyline points={pts(m, d)} fill="none" stroke={line} strokeOpacity={0.55} strokeWidth={1} />
    </g>
  );
}

/** Crystal cube: visible edges solid, hidden edges dashed (it is transparent). */
function CubeLines({ cx, cy, e }: { cx: number; cy: number; e: number }) {
  const c = isoCube(cx, cy, e);
  return (
    <g fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
      <polygon points={pts(c.T, c.UR, c.LR, c.B, c.LL, c.UL)} strokeWidth={1.8} />
      <polyline points={pts(c.UL, c.C, c.UR)} strokeWidth={1.8} />
      <line x1={c.C[0]} y1={c.C[1]} x2={c.B[0]} y2={c.B[1]} strokeWidth={1.8} />
      <g strokeWidth={1.2} strokeDasharray="3 5" opacity={0.55}>
        <line x1={c.C[0]} y1={c.C[1]} x2={c.T[0]} y2={c.T[1]} />
        <line x1={c.C[0]} y1={c.C[1]} x2={c.LL[0]} y2={c.LL[1]} />
        <line x1={c.C[0]} y1={c.C[1]} x2={c.LR[0]} y2={c.LR[1]} />
      </g>
    </g>
  );
}

/** Wraps an SVG with HTML labels positioned in viewBox units (labels keep a readable size on phones). */
function Labelled({ w, h, labels, children, className = '' }: { w: number; h: number; labels: { x: number; y: number; text: string; solid?: boolean; blink?: boolean }[]; children: ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <svg viewBox={`0 0 ${w} ${h}`} className={s.art}>
        {children}
      </svg>
      {labels.map((l) => (
        <span key={l.text} className={`${s.label} ${l.solid ? s.labelSolid : ''}`} style={{ left: `${(l.x / w) * 100}%`, top: `${(l.y / h) * 100}%` }}>
          {l.blink && <span className={`mr-1.5 inline-block size-[6px] bg-ember-500 align-[1px] ${s.blink}`} />}
          {l.text}
        </span>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ hero: the terrain map
function contour(cx: number, cy: number, r: number, seed: number) {
  const n = 40;
  const q: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + 0.09 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 5 - seed * 1.7) + 0.035 * Math.cos(a * 2 + seed * 0.6));
    q.push([cx + Math.cos(a) * rr * 1.12, cy + Math.sin(a) * rr * 0.86]);
  }
  // closed Catmull-Rom → cubic Bézier
  let d = `M${q[0][0].toFixed(1)} ${q[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = q[(i - 1 + n) % n], p1 = q[i], p2 = q[(i + 1) % n], p3 = q[(i + 2) % n];
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}
const CONTOURS = [0, 1, 2, 3, 4, 5].map((k) => contour(300, 262, 104 + k * 40, k * 1.3 + 0.4));
const ROUTES = [
  { d: 'M40 96 C110 110 120 180 170 176 S215 200 232 211', start: [40, 96] as P, mid: [170, 176] as P },
  { d: 'M560 84 C500 120 470 100 430 150 S380 190 368 211', start: [560, 84] as P, mid: [430, 150] as P },
  { d: 'M48 456 C90 410 150 430 180 380 S215 300 232 289', start: [48, 456] as P, mid: [180, 380] as P },
  { d: 'M556 448 C520 400 470 420 430 370 S380 300 368 289', start: [556, 448] as P, mid: [430, 370] as P },
];

/**
 * Hero: outside-in attack paths walk through the terrain toward your product (the crystal cube
 * with the obsidian stone inside). Each wayfarer that arrives sends an ember ring: a verified way in.
 */
export function HeroTerrain({ className = '' }: { className?: string }) {
  return (
    <Labelled
      w={600}
      h={520}
      className={className}
      labels={[
        { x: 52, y: 60, text: 'TOKENS' },
        { x: 538, y: 48, text: 'SHADOW AI' },
        { x: 62, y: 492, text: 'MCP' },
        { x: 548, y: 484, text: 'SANDBOX' },
        { x: 300, y: 372, text: 'YOUR AI PRODUCT', solid: true, blink: true },
      ]}
    >
      <g className="text-ink">
        {CONTOURS.map((d, i) => (
          <path key={i} d={d} className={s.contour} />
        ))}
        {ROUTES.map((r, i) => (
          <g key={i}>
            <path d={r.d} className={s.route} />
            <circle cx={r.start[0]} cy={r.start[1]} r={5} fill="#fbf8f4" stroke="currentColor" strokeWidth={1.5} />
            <rect x={r.mid[0] - 4} y={r.mid[1] - 4} width={8} height={8} fill="#fbf8f4" stroke="currentColor" strokeWidth={1.5} />
            <g className={s.walker} style={v({ offsetPath: `path('${r.d}')`, '--delay': `${i * 1.3}s` })}>
              <circle r={9} fill="#d97736" opacity={0.18} />
              <circle r={4.5} fill="#d97736" />
            </g>
          </g>
        ))}
        <circle cx={300} cy={250} r={96} className={s.ring} />
        <g className={s.float}>
          <polygon points={pts(...(Object.values(isoCube(300, 250, 78)).slice(0, 6) as P[]))} fill="#fbf8f4" />
          <Stone cx={300} cy={262} r={24} />
          <CubeLines cx={300} cy={250} e={78} />
        </g>
      </g>
    </Labelled>
  );
}

// ------------------------------------------------------------------ S2: one agent, everything exposed
const SYSTEMS = ['CRM', 'BILLING', 'REPO', 'DOCS', 'SLACK', 'DATABASE', 'EMAIL', 'CLOUD'];

export function ExposureGraph({ className = '' }: { className?: string }) {
  const cx = 260, cy = 186;
  const nodes = SYSTEMS.map((name, i) => {
    const a = (i / SYSTEMS.length) * Math.PI * 2 - Math.PI / 2 + Math.PI / 8;
    return { name, x: cx + Math.cos(a) * 200, y: cy + Math.sin(a) * 136, delay: 0.35 + i * 0.16 };
  });
  return (
    <Labelled
      w={520}
      h={372}
      className={`text-paper-muted [--label-bg:var(--color-ink)] ${className}`}
      labels={[
        ...nodes.map((n) => ({ x: n.x, y: n.y + (n.y < cy ? -22 : 22), text: n.name })),
      ]}
    >
      <g className="text-paper">
        {nodes.map((n) => (
          <g key={n.name}>
            <line x1={cx} y1={cy} x2={n.x} y2={n.y} className={s.edge} />
            <line x1={cx} y1={cy} x2={n.x} y2={n.y} pathLength={1} className={s.spread} style={v({ '--delay': `${n.delay}s` })} />
            <rect x={n.x - 6} y={n.y - 6} width={12} height={12} className={s.node} style={v({ '--delay': `${n.delay}s` })} />
          </g>
        ))}
        <rect x={cx - 58} y={cy - 22} width={116} height={44} className={s.core} stroke="currentColor" strokeWidth={1.5} />
        <text x={cx} y={cy + 4.5} textAnchor="middle" fill="currentColor" style={{ font: '500 13px var(--font-mono)', letterSpacing: '0.06em' }}>
          AI AGENT
        </text>
      </g>
    </Labelled>
  );
}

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

// ------------------------------------------------------------------ S3 value icons (on paper)
export function ValueIcon({ id }: { id: string }) {
  switch (id) {
    case 'probe':
      return (
        <svg viewBox="0 0 64 64" className={s.icon} aria-hidden="true">
          <circle cx={32} cy={32} r={24} />
          <circle cx={32} cy={32} r={15} className={s.dashed} />
          <circle cx={32} cy={32} r={6} className={s.dashed} />
          <g className={s.sweep}>
            <path d="M32 32L32 8" strokeWidth={2} />
            <path d="M32 8A24 24 0 0 0 15 15L32 32z" fill="currentColor" stroke="none" opacity={0.12} />
          </g>
          <circle cx={45} cy={22} r={3} className={`${s.accent} ${s.blip}`} style={v({ '--delay': '0.5s' })} />
          <circle cx={20} cy={44} r={3} className={`${s.accent} ${s.blip}`} style={v({ '--delay': '1.9s' })} />
        </svg>
      );
    case 'pii':
      return (
        <svg viewBox="0 0 64 64" className={s.icon} aria-hidden="true">
          <rect x={8} y={10} width={48} height={44} rx={2} />
          <path d="M16 22h20M16 32h32M16 42h26" strokeWidth={3} opacity={0.3} />
          <rect x={28} y={29} width={20} height={6} className={`${s.accent} ${s.redact}`} style={v({ '--delay': '0s' })} />
          <rect x={16} y={39} width={14} height={6} fill="currentColor" stroke="none" className={s.redact} style={v({ '--delay': '0.35s' })} />
        </svg>
      );
    case 'adapt':
      return (
        <svg viewBox="0 0 64 64" className={s.icon} aria-hidden="true">
          <path d="M32 10L16 28M32 10L48 28M16 28L9 48M16 28L23 48M48 28L41 48M48 28L55 48" opacity={0.45} />
          <path d="M32 10L16 28L23 48" pathLength={1} className={s.path} style={v({ '--delay': '0s' })} />
          <path d="M32 10L48 28L55 48" pathLength={1} className={s.path} style={v({ '--delay': '2.5s' })} />
          {[
            [32, 10],
            [16, 28],
            [48, 28],
            [9, 48],
            [23, 48],
            [41, 48],
            [55, 48],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={3.6} fill="#f3eee7" />
          ))}
        </svg>
      );
    case 'verified':
    default:
      return (
        <svg viewBox="0 0 64 64" className={s.icon} aria-hidden="true">
          <path d="M12 6h30l10 10v42H12z" />
          <path d="M42 6v10h10" />
          <path d="M19 20h16M19 28h24M19 36h12" opacity={0.45} />
          <g className={s.stamp}>
            <circle cx={42} cy={44} r={11} fill="#d97736" stroke="none" />
          </g>
          <path d="M37 44.5l3.6 3.6L47.5 41" stroke="#fbf8f4" strokeWidth={2.4} pathLength={1} className={s.check} />
        </svg>
      );
  }
}

// ------------------------------------------------------------------ S4: shatter and reassemble
export function ShatterCube({ className = '' }: { className?: string }) {
  const c = isoCube(200, 196, 112);
  const pieces: { p: P[]; fill: number }[] = [
    { p: [c.T, c.UR, c.C], fill: 0.1 },
    { p: [c.T, c.C, c.UL], fill: 0.1 },
    { p: [c.UL, c.C, c.LL], fill: 0.04 },
    { p: [c.C, c.B, c.LL], fill: 0.04 },
    { p: [c.C, c.UR, c.LR], fill: 0 },
    { p: [c.C, c.LR, c.B], fill: 0 },
  ];
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <svg viewBox="0 0 400 400" className={s.art}>
        <g className="text-paper" strokeLinejoin="round">
          {pieces.map((pc, i) => {
            const gx = (pc.p[0][0] + pc.p[1][0] + pc.p[2][0]) / 3 - c.C[0];
            const gy = (pc.p[0][1] + pc.p[1][1] + pc.p[2][1]) / 3 - c.C[1];
            const len = Math.hypot(gx, gy) || 1;
            return (
              <polygon
                key={i}
                points={pts(...pc.p)}
                className={s.piece}
                fill="#fbf8f4"
                fillOpacity={pc.fill}
                stroke="currentColor"
                strokeWidth={1.6}
                style={v({ '--dx': `${(gx / len) * 30}px`, '--dy': `${(gy / len) * 30}px`, '--rot': `${i % 2 ? 5 : -5}deg`, transformOrigin: `${c.C[0] + gx}px ${c.C[1] + gy}px` })}
              />
            );
          })}
          <g className={s.stone}>
            <Stone cx={200} cy={206} r={38} ink="#0d0b0a" line="#fbf8f4" />
          </g>
        </g>
      </svg>
    </div>
  );
}

// ------------------------------------------------------------------ halftone edge between paper and ink
/** Rows of dots that grow toward the dark section: a dithered seam, CodeWall-style. */
export function Halftone({ flip = false, className = '' }: { flip?: boolean; className?: string }) {
  const rows = [0.7, 1.1, 1.5, 1.9, 2.4, 2.9, 3.5, 4];
  const ordered = flip ? [...rows].reverse() : rows;
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      {ordered.map((r, i) => (
        <div
          key={i}
          className="h-[9px]"
          style={{
            backgroundImage: `radial-gradient(circle, var(--color-ink) ${r}px, transparent ${r + 0.4}px)`,
            backgroundSize: '9px 9px',
            backgroundPosition: i % 2 ? '4.5px 0' : '0 0',
          }}
        />
      ))}
    </div>
  );
}
