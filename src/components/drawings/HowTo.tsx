import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { VALUE_HOWTO as H } from '../../content/copy';
import { Voxel, type VoxelName } from './voxel';
import { useLoop } from './useLoop';
import s from './HowTo.module.scss';

/**
 * Section 3 how-to canvas: the same dark product window as the hero, walking through one red-team run
 * step by step: a) continuous probing, b) in-memory PII masking, c) the OSINT knowledge graph of assets
 * and relations, d) the verified attack-chain report. The active step comes from the pinned scroll
 * (one step per value card); each step plays its own short loop while on screen.
 * Decorative (aria-hidden): the value cards beside it carry the meaning.
 */

const SW = 440;
const SH = 400;
type Pt = [number, number];
const pos = (x: number, y: number): CSSProperties => ({ left: x, top: y });

export function HowTo({ step, onStep, maxHeight = 9999 }: { step: number; onStep?: (i: number) => void; maxHeight?: number }) {
  const outer = useRef<HTMLDivElement | null>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const k = w ? Math.min(w / SW, 1.36, Math.max(0.6, maxHeight / SH)) : 1;

  return (
    <div ref={outer} className={s.outer} aria-hidden="true">
      <div className={`${s.window} ${SW * k < 560 ? s.compact : ''}`} style={{ width: SW * k }}>
        <div className={s.bar}>
          <span className={s.lights}>
            <i />
            <i />
            <i />
          </span>
          <span className={s.title}>{H.window}</span>
          <span className={s.tabs}>
            {H.steps.map((x, i) => (
              <button
                key={x.key}
                type="button"
                tabIndex={-1}
                className={`${s.tab} ${i === step ? s.tabOn : ''} ${i < step ? s.tabDone : ''}`}
                onClick={() => onStep?.(i)}
              >
                <b>{x.key}</b>
                <span>{x.label}</span>
              </button>
            ))}
          </span>
        </div>
        <div className={s.canvas} style={{ height: SH * k }}>
          <div className={s.stage} style={{ width: SW, height: SH, transform: `scale(${k})` }}>
            <span className={s.glow} />
            {step === 0 && <ProbeScene key="a" />}
            {step === 1 && <PiiScene key="b" />}
            {step === 2 && <GraphScene key="c" />}
            {step === 3 && <ReportScene key="d" />}
          </div>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ a) continuous probing
function ProbeScene() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [t, cycle] = useLoop(ref, 7200, 7000);
  const P = H.probe;
  const ROWS = [108, 170, 232, 294];
  const RESULT: ('exposed' | 'secured')[] = ['exposed', 'exposed', 'exposed', 'secured'];
  const adv: Pt = [86, 214];
  const state = (i: number) => {
    const a = 500 + i * 1450;
    return t < a ? 'queued' : t < a + 950 ? 'probing' : RESULT[i];
  };
  return (
    <div ref={ref} className={s.scene}>
      <div className={s.head} style={pos(20, 18)}>
        <b>{P.title}</b>
        <small>{P.sub}</small>
      </div>
      <span className={s.chip} style={{ ...pos(420, 30), transform: 'translate(-100%, -50%)' }}>
        <i className={s.live} />
        {(1284 + Math.floor(t / 60) + cycle * 120).toLocaleString('en-US')} {P.counter}
      </span>

      <svg className={s.svg} viewBox={`0 0 ${SW} ${SH}`}>
        {ROWS.map((y, i) => {
          const d = `M${adv[0] + 62} ${adv[1]} C${adv[0] + 92} ${adv[1]} ${146} ${y} ${174} ${y}`;
          const st = state(i);
          return (
            <g key={i} className={st === 'probing' ? s.on : s.off}>
              <path d={d} className={s.beam} />
              {st === 'probing' && <circle key={`${i}-${cycle}`} r={4} className={s.dot} style={{ offsetPath: `path('${d}')` } as CSSProperties} />}
            </g>
          );
        })}
      </svg>

      <div className={`${s.card} ${s.adv}`} style={{ ...pos(adv[0], adv[1]), transform: 'translate(-50%, -50%)' }}>
        <div className={s.inner}>
          <Voxel name="adversary" size={26} />
          <b>Wayfarers</b>
        </div>
      </div>

      {P.targets.map((x, i) => {
        const st = state(i);
        return (
          <div key={x.name} className={`${s.card} ${s.row} ${st === 'probing' ? s.rowProbe : ''} ${st === 'exposed' ? s.rowHot : ''}`} style={{ ...pos(174, ROWS[i]), width: 252 }}>
            <div className={s.inner}>
              <Voxel name={x.icon as VoxelName} size={20} />
              <span className={s.mono}>{x.name}</span>
              <span className={`${s.state} ${s[st]}`}>{P[st as keyof typeof P] as string}</span>
            </div>
          </div>
        );
      })}

      <span className={s.foot} style={pos(20, 372)}>
        <i className={s.live} />
        {P.footer}
      </span>
    </div>
  );
}

// ------------------------------------------------------------------ b) in-memory PII masking
function PiiScene() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [t] = useLoop(ref, 7200, 6400);
  const P = H.pii;
  const scan = Math.min(1, t / 2200);
  return (
    <div ref={ref} className={s.scene}>
      <div className={`${s.card} ${s.json}`} style={{ ...pos(30, 40), width: 380 }}>
        <div className={s.inner}>
          <div className={s.jsonHead}>
            <Voxel name="mask" size={22} />
            <span className={s.mono}>{P.title}</span>
          </div>
          <div className={s.code}>
            <span className={s.brace}>{'{'}</span>
            {P.lines.map((l, j) => {
              const masked = t > 450 + j * 480 && l.raw !== l.masked;
              return (
                <div key={l.key} className={s.codeLine}>
                  <span className={s.key}>"{l.key}"</span>:&nbsp;
                  <span className={s.val}>
                    <span className={masked ? s.out : s.in}>"{l.raw}"</span>
                    <span className={`${s.mask} ${masked ? s.in : s.out}`}>"{l.masked}"</span>
                  </span>
                </div>
              );
            })}
            <span className={s.brace}>{'}'}</span>
            <i className={s.scan} style={{ top: `${6 + scan * 86}%`, opacity: t < 2400 ? 1 : 0 }} />
          </div>
        </div>
      </div>

      <div className={s.flow} style={pos(220, 316)}>
        <span className={s.chip}>
          <Voxel name="memory" size={14} />
          {P.from}
        </span>
        <span className={`${s.flowLine} ${t > 2600 ? s.flowOn : ''}`} />
        <span className={s.chip}>
          <Voxel name="report" size={14} />
          {P.to}
        </span>
      </div>
      <span className={`${s.result} ${t > 3000 ? s.in : s.out}`} style={pos(220, 368)}>
        {P.chip}
      </span>
    </div>
  );
}

// ------------------------------------------------------------------ c) OSINT knowledge graph
const C: Pt = [252, 214];
const R1 = 54;
const R2 = 112;
const deg = (d: number) => (d * Math.PI) / 180;
const polar = (r: number, a: number): Pt => [C[0] + Math.cos(deg(a)) * r, C[1] + Math.sin(deg(a)) * r];
const catAngle = (c: number) => -90 + c * 45;
const assetAngle = (c: number, a: number) => catAngle(c) + (a - 2) * 8.4;
const CAT_COLORS = ['#d77757', '#e8826e', '#f2b394', '#fbeee6', '#d6aad6', '#c9a0dc', '#e8957a', '#d77757'];

function GraphScene() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [t] = useLoop(ref, 9400, 8800);
  const G = H.graph;
  const path = G.path.map(([c, a]) => polar(R2, assetAngle(c, a)));
  const onPath = (c: number, a: number) => G.path.some(([pc, pa]) => pc === c && pa === a);
  const hop = (i: number) => t > 4200 + i * 520;
  const jewel: Pt = [70, 318];
  const seg = (a: Pt, b: Pt) => {
    const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const q: Pt = [C[0] + (m[0] - C[0]) * 0.35, C[1] + (m[1] - C[1]) * 0.35];
    return `M${a[0]} ${a[1]} Q${q[0]} ${q[1]} ${b[0]} ${b[1]}`;
  };
  return (
    <div ref={ref} className={s.scene}>
      <svg className={s.svg} viewBox={`0 0 ${SW} ${SH}`}>
        <defs>
          <linearGradient id="wf-path" x1="0" x2="1">
            <stop offset="0" stopColor="#d77757" />
            <stop offset="0.5" stopColor="#f2b394" />
            <stop offset="1" stopColor="#d6aad6" />
          </linearGradient>
        </defs>
        {/* rings and ticks */}
        <circle cx={C[0]} cy={C[1]} r={R1} className={s.ring} />
        <circle cx={C[0]} cy={C[1]} r={R2} className={s.ring} />
        <circle cx={C[0]} cy={C[1]} r={R2 + 64} className={s.ringFaint} />
        {Array.from({ length: 90 }, (_, i) => {
          const a = i * 4;
          const p1 = polar(R2 + 64, a);
          const p2 = polar(R2 + (i % 5 === 0 ? 58 : 61), a);
          return <line key={i} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} className={s.tick} />;
        })}

        {G.categories.map((cat, c) => {
          const cp = polar(R1, catAngle(c));
          const shown = t > 500 + c * 140;
          return (
            <g key={cat.name} className={shown ? s.on : s.off}>
              <line x1={C[0]} y1={C[1]} x2={cp[0]} y2={cp[1]} className={s.edge} />
              {cat.assets.map((name, a) => {
                const ang = assetAngle(c, a);
                const ap = polar(R2, ang);
                const vis = t > 1100 + (c * 5 + a) * 45;
                const hot = onPath(c, a);
                const flip = ang > 90 && ang < 270;
                const lp = polar(R2 + 9, ang);
                return (
                  <g key={name} className={vis ? s.on : s.off}>
                    <path d={`M${cp[0]} ${cp[1]} L${ap[0]} ${ap[1]}`} className={s.edge} />
                    <circle cx={ap[0]} cy={ap[1]} r={hot && hop(0) ? 4.2 : 2.6} className={hot && hop(0) ? s.assetHot : s.asset} style={{ fill: hot && hop(0) ? undefined : CAT_COLORS[c] }} />
                    <text
                      x={lp[0]}
                      y={lp[1]}
                      className={hot && hop(0) ? s.assetLabelHot : s.assetLabel}
                      transform={`rotate(${flip ? ang + 180 : ang} ${lp[0]} ${lp[1]})`}
                      textAnchor={flip ? 'end' : 'start'}
                      dominantBaseline="middle"
                    >
                      {name}
                    </text>
                  </g>
                );
              })}
              <circle cx={cp[0]} cy={cp[1]} r={7} className={s.cat} style={{ stroke: CAT_COLORS[c] }} />
            </g>
          );
        })}

        {/* attack path */}
        {path.slice(1).map((p, i) => (
          <path key={i} d={seg(path[i], p)} className={`${s.path} ${hop(i + 1) ? s.pathOn : ''}`} pathLength={1} />
        ))}
        <path d={`M${path[path.length - 1][0]} ${path[path.length - 1][1]} Q${path[path.length - 1][0] - 60} ${jewel[1] + 46} ${jewel[0] + 54} ${jewel[1]}`} className={`${s.path} ${hop(path.length) ? s.pathOn : ''}`} pathLength={1} />
      </svg>

      {G.categories.map((cat, c) => {
        const cp = polar(R1 + 15, catAngle(c));
        return (
          <span key={cat.name} className={`${s.catLabel} ${t > 600 + c * 140 ? s.on : s.off}`} style={{ ...pos(cp[0], cp[1]) }}>
            {cat.name}
          </span>
        );
      })}

      <span className={s.center} style={pos(C[0], C[1])}>
        <Voxel name="globe" size={24} />
        <b>{G.center}</b>
      </span>

      <span className={`${s.jewel} ${hop(path.length) ? s.in : s.out}`} style={pos(jewel[0], jewel[1])}>
        <Voxel name="memory" size={14} />
        {G.jewel}
      </span>

      <div className={s.head} style={pos(16, 14)}>
        <b>{G.title}</b>
        <small className={t > 3200 ? s.in : s.out}>{G.stats.join(' · ')}</small>
      </div>
      <span className={`${s.chip} ${s.chipHot} ${hop(path.length) ? s.in : s.out}`} style={pos(14, 372)}>
        {G.pathLabel}
      </span>
    </div>
  );
}

// ------------------------------------------------------------------ d) verified attack-chain report
const STEP_ICONS: VoxelName[] = ['key', 'mcp', 'repo'];
function ReportScene() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [t] = useLoop(ref, 7600, 7200);
  const R = H.report;
  return (
    <div ref={ref} className={s.scene}>
      <div className={`${s.card} ${s.report}`} style={{ ...pos(34, 30), width: 372 }}>
        <div className={`${s.inner} ${s.reportInner}`}>
          <div className={s.reportHead}>
            <Voxel name="report" size={24} />
            <b>{R.title}</b>
            <span className={`${s.sev} ${t > 300 ? s.in : s.out}`}>{R.severity}</span>
          </div>
          <ol className={s.steps}>
            {R.steps.map((x, i) => (
              <li key={x} className={t > 700 + i * 650 ? s.in : s.out}>
                <span className={s.num}>{i + 1}</span>
                <Voxel name={STEP_ICONS[i]} size={20} />
                <span>{x}</span>
              </li>
            ))}
          </ol>
          <div className={`${s.footer} ${t > 3300 ? s.in : s.out}`}>{R.footer}</div>
        </div>
      </div>
      <div className={`${s.stamp} ${t > 2700 ? s.stampOn : ''}`} style={pos(344, 286)}>
        <Voxel name="stamp" size={58} />
        <b>{R.stamp}</b>
      </div>
    </div>
  );
}
