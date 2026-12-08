import { useRef } from 'react';
import { VALUE_SCENES as V } from '../../content/copy';
import { LineIcon } from './icons';
import { useLoop } from './useLoop';
import s from './ValueScenes.module.scss';

/**
 * Section 3 "films": one small, looping product scene per value card (Notion-style mini UIs).
 * Clock-driven (useLoop) so every element shares one timeline; CSS transitions do the easing.
 * Decorative: the card's title and copy carry the meaning.
 */
export function ValueScene({ id }: { id: string }) {
  switch (id) {
    case 'probe':
      return <ProbeScene />;
    case 'pii':
      return <PiiScene />;
    case 'adapt':
      return <GraphScene />;
    default:
      return <ReportScene />;
  }
}

function ProbeScene() {
  const ref = useRef<HTMLDivElement | null>(null);
  const cycle = 6000;
  const [t, n] = useLoop(ref, cycle, 2000);
  const icons = ['api', 'mcp', 'ghost', 'sandbox'] as const;
  return (
    <div ref={ref} className={s.scene} aria-hidden="true">
      <div className={s.panel}>
        <div className={s.panelHead}>
          <LineIcon name="adversary" size={14} />
          {V.probe.title}
          <span className={s.live}>
            <i />
            live
          </span>
        </div>
        {V.probe.targets.map((target, i) => {
          const ph = (t - i * 1500 + cycle) % cycle;
          const st = n === 0 && t < i * 1500 ? 'queued' : ph < 1300 ? 'probing' : 'tested';
          return (
            <div key={target} className={`${s.row} ${st === 'probing' ? s.rowActive : ''}`}>
              <LineIcon name={icons[i]} size={15} />
              <span className={s.mono}>{target}</span>
              <span className={`${s.chip} ${s[st]}`}>
                {st === 'probing' && <i className={s.spinner} />}
                {st === 'tested' && <LineIcon name="check" size={11} />}
                {V.probe[st]}
              </span>
            </div>
          );
        })}
      </div>
      <p className={s.foot}>{V.probe.footer}</p>
    </div>
  );
}

function PiiScene() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [t] = useLoop(ref, 6500, 4000);
  const scan = Math.min(1, t / 1900);
  const on = t < 5900;
  return (
    <div ref={ref} className={s.scene} aria-hidden="true">
      <div className={`${s.panel} ${s.code}`}>
        <span className={s.brace}>{'{'}</span>
        {V.pii.lines.map((l, j) => {
          const masked = on && t > 350 + j * 420 && l.raw !== l.masked;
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
        <i className={s.scan} style={{ top: `${8 + scan * 84}%`, opacity: on && t < 2100 ? 1 : 0 }} />
      </div>
      <p className={`${s.badge} ${on && t > 2100 ? s.in : s.out}`}>
        <LineIcon name="check" size={12} />
        {V.pii.chip}
      </p>
    </div>
  );
}

// knowledge graph of the target, built live; the attack path adapts when a route is blocked
const G = {
  c: [160, 100] as const,
  nodes: [
    [70, 40],
    [160, 22],
    [250, 40],
    [290, 100],
    [250, 160],
    [160, 178],
    [70, 160],
    [30, 100],
  ] as const,
};
function GraphScene() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [t] = useLoop(ref, 7000, 5600);
  const live = t < 6400;
  const shown = (i: number) => live && t > 120 + i * 140;
  const seg = (at: number) => live && t > at;
  const [ex, ey] = G.nodes[7]; // entry
  const [ax, ay] = G.nodes[0]; // pivot
  const [bx, by] = G.nodes[1]; // blocked
  const [cx, cy] = G.c; // target model hub
  const [jx, jy] = G.nodes[3]; // crown jewel
  return (
    <div ref={ref} className={s.scene} aria-hidden="true">
      <svg viewBox="0 0 320 200" className={s.graph}>
        {G.nodes.map(([x, y], i) => (
          <line key={`e${i}`} x1={cx} y1={cy} x2={x} y2={y} className={`${s.edge} ${shown(i) ? s.in : s.out}`} />
        ))}
        {G.nodes.map(([x, y], i) => {
          const [nx, ny] = G.nodes[(i + 1) % G.nodes.length];
          return <line key={`r${i}`} x1={x} y1={y} x2={nx} y2={ny} className={`${s.edge} ${s.ring} ${shown(i) ? s.in : s.out}`} />;
        })}
        <path d={`M${ex} ${ey} L${ax} ${ay}`} pathLength={1} className={`${s.hot} ${seg(1900) ? s.drawn : ''}`} />
        <path d={`M${ax} ${ay} L${bx} ${by}`} pathLength={1} className={`${s.hot} ${s.dead} ${seg(2500) ? s.drawn : ''} ${seg(3100) ? s.faded : ''}`} />
        <path d={`M${ax} ${ay} L${cx} ${cy}`} pathLength={1} className={`${s.hot} ${seg(3500) ? s.drawn : ''}`} />
        <path d={`M${cx} ${cy} L${jx} ${jy}`} pathLength={1} className={`${s.hot} ${seg(4100) ? s.drawn : ''}`} />
        {G.nodes.map(([x, y], i) => (
          <circle key={`n${i}`} cx={x} cy={y} r={i === 3 ? 9 : 6} className={`${s.gnode} ${shown(i) ? s.in : s.out} ${i === 3 && seg(4600) ? s.jewel : ''} ${i === 7 && seg(1700) ? s.entry : ''}`} />
        ))}
        <circle cx={cx} cy={cy} r={13} className={`${s.hub} ${live ? s.in : s.out}`} />
        <g className={seg(3100) ? s.in : s.out}>
          <path d={`M${bx - 5} ${by - 5}l10 10M${bx + 5} ${by - 5}l-10 10`} className={s.cross} />
        </g>
      </svg>
      <span className={`${s.glabel} ${seg(1700) ? s.in : s.out}`} style={{ left: `${(ex / 320) * 100}%`, top: `${(ey / 200) * 100 + 9}%` }}>
        {V.graph.entry}
      </span>
      <span className={`${s.glabel} ${s.glabelHot} ${seg(4600) ? s.in : s.out}`} style={{ left: `${(jx / 320) * 100}%`, top: `${(jy / 200) * 100 + 10}%` }}>
        {V.graph.jewel}
      </span>
      <span className={`${s.glabel} ${seg(3100) ? s.in : s.out}`} style={{ left: `${(bx / 320) * 100}%`, top: `${(by / 200) * 100 - 9}%` }}>
        {V.graph.blocked}
      </span>
    </div>
  );
}

function ReportScene() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [t] = useLoop(ref, 7000, 5000);
  const live = t < 6400;
  return (
    <div ref={ref} className={s.scene} aria-hidden="true">
      <div className={`${s.panel} ${s.doc}`}>
        <div className={s.docHead}>
          <LineIcon name="report" size={15} />
          <span>{V.report.title}</span>
          <span className={`${s.sev} ${live && t > 300 ? s.in : s.out}`}>{V.report.severity}</span>
        </div>
        <ol className={s.steps}>
          {V.report.steps.map((step, i) => (
            <li key={step} className={live && t > 700 + i * 850 ? s.in : s.out}>
              <span className={s.num}>{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <span className={`${s.stamp} ${live && t > 3500 ? s.stampOn : ''}`}>
          <LineIcon name="check" size={13} />
          {V.report.stamp}
        </span>
      </div>
      <p className={`${s.foot} ${live && t > 3900 ? s.in : s.out}`}>{V.report.footer}</p>
    </div>
  );
}
