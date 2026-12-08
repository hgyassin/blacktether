import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { HERO_WORKFLOW as W, ORBIT_CARDS } from '../../content/copy';
import { Icon, type IconName } from './icons';
import { useBlocks, useLoop } from './useLoop';
import s from './HeroWorkflow.module.scss';

/**
 * Hero "film": a real agentic workflow (an AI agent wired to its model, memory, tools, APIs, voice,
 * search and a code sandbox) inside a product window. The Wayfarers outside-in adversary probes it,
 * and the four attack vectors light up one after another, first as findings, then as verified.
 *
 *   0.0s  workflow running: data pulses flow into the agent
 *   2.4s  APIs        → Leaked Non-Human Tokens
 *   5.6s  a shadow endpoint appears
 *   6.2s  /v1/infer   → Shadow AI Endpoints
 *  10.0s  MCP Tools   → Agentic & MCP Hijacking (the agent turns "hijacked")
 *  13.8s  Sandbox     → Autonomous Sandbox Escaping
 *  17.6s  attack-chain report ready → loop
 *
 * Decorative (aria-hidden): the hero copy carries the message. Reduced motion shows the final frame.
 */

type NodeId = 'model' | 'memory' | 'search' | 'voice' | 'sandbox' | 'api' | 'mcp' | 'ghost';
type Pt = [number, number];
type VState = 'idle' | 'probing' | 'found' | 'verified';

const CYCLE = 20000;
const VECTORS: { node: NodeId; at: number; card: string }[] = [
  { node: 'api', at: 2400, card: 'tokens' },
  { node: 'ghost', at: 6200, card: 'shadow-ai' },
  { node: 'mcp', at: 10000, card: 'mcp-hijack' },
  { node: 'sandbox', at: 13800, card: 'sandbox-escape' },
];
const PROBE = 1400;
const FOUND = 1300;
const GHOST_AT = 5600;
const REPORT_AT = 17600;

const ICONS: Record<NodeId, IconName> = { model: 'model', memory: 'memory', search: 'search', voice: 'voice', sandbox: 'sandbox', api: 'api', mcp: 'mcp', ghost: 'ghost' };

interface Layout {
  w: number;
  h: number;
  node: { w: number; h: number };
  center: Pt;
  adversary: Pt;
  report: Pt;
  nodes: Record<NodeId, Pt>;
}
const WIDE: Layout = {
  w: 960,
  h: 500,
  node: { w: 156, h: 48 },
  center: [520, 250],
  adversary: [92, 250],
  report: [830, 452],
  nodes: { model: [520, 64], memory: [748, 122], search: [836, 250], voice: [748, 378], sandbox: [520, 436], api: [292, 378], mcp: [270, 250], ghost: [292, 122] },
};
const TALL: Layout = {
  w: 360,
  h: 720,
  node: { w: 134, h: 46 },
  center: [180, 380],
  adversary: [180, 44],
  report: [180, 682],
  nodes: { ghost: [92, 158], model: [268, 158], mcp: [80, 278], memory: [280, 278], api: [80, 482], search: [280, 482], sandbox: [92, 592], voice: [268, 592] },
};

function curve(a: Pt, b: Pt) {
  const [ax, ay] = a, [bx, by] = b;
  if (Math.abs(bx - ax) > Math.abs(by - ay)) {
    const mx = (ax + bx) / 2;
    return `M${ax} ${ay} C${mx} ${ay} ${mx} ${by} ${bx} ${by}`;
  }
  const my = (ay + by) / 2;
  return `M${ax} ${ay} C${ax} ${my} ${bx} ${my} ${bx} ${by}`;
}

function frame(t: number) {
  const v: Record<string, VState> = {};
  for (const x of VECTORS) {
    const d = t - x.at;
    v[x.node] = d < 0 ? 'idle' : d < PROBE ? 'probing' : d < PROBE + FOUND ? 'found' : 'verified';
  }
  return { v, ghost: t >= GHOST_AT, report: t >= REPORT_AT, testing: t >= VECTORS[0].at };
}

export function HeroWorkflow({ className = '' }: { className?: string }) {
  const box = useRef<HTMLDivElement | null>(null);
  const blocks = useBlocks();
  const [t, cycleNo] = useLoop(box, CYCLE, CYCLE - 600);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const L = width && width < 600 ? TALL : WIDE;
  const k = width ? width / L.w : 1;
  const f = frame(t);
  const hijacked = f.v.mcp === 'found';
  const pct = (p: Pt): CSSProperties => ({ left: p[0], top: p[1] });
  const titleOf = (card: string) => ORBIT_CARDS.find((c) => c.id === card)!.title;
  const ids = Object.keys(L.nodes) as NodeId[];
  const verifiedCount = VECTORS.filter((x) => f.v[x.node] === 'verified').length;

  return (
    <div className={`${s.window} ${blocks ? s.blocks : ''} ${className}`} aria-hidden="true">
      {/* product window chrome */}
      <div className={s.bar}>
        <span className={s.lights}>
          <i />
          <i />
          <i />
        </span>
        <span className={s.title}>{W.window}</span>
        <span className={`${s.status} ${f.testing ? s.statusTest : ''}`}>
          <i />
          {f.testing ? `${W.testing} · ${verifiedCount}/4` : W.running}
        </span>
      </div>

      <div ref={box} className={s.canvas} style={{ height: L.h * k }}>
        <div className={s.stage} style={{ width: L.w, height: L.h, transform: `scale(${k})` }}>
          <svg className={s.wires} viewBox={`0 0 ${L.w} ${L.h}`} width={L.w} height={L.h}>
            {ids.map((id) => {
              const p = L.nodes[id];
              const d = `M${p[0]} ${p[1]} L${L.center[0]} ${L.center[1]}`;
              const hidden = id === 'ghost' && !f.ghost;
              const hot = id === 'mcp' && hijacked;
              return (
                <g key={id} className={hidden ? s.hidden : s.shown}>
                  <path d={d} className={`${s.wire} ${id === 'ghost' ? s.wireDashed : ''} ${hot ? s.wireHot : ''}`} />
                  {!hidden && <circle r={hot ? 4 : 3} className={`${s.pulse} ${hot ? s.pulseHot : ''}`} style={{ offsetPath: `path('${d}')`, animationDelay: `${(ids.indexOf(id) * 0.37) % 2.2}s` } as CSSProperties} />}
                </g>
              );
            })}
            {VECTORS.map((x) => {
              const st = f.v[x.node];
              const d = curve(L.adversary, L.nodes[x.node]);
              return (
                <g key={x.node} className={st === 'idle' ? s.hidden : s.shown}>
                  <path d={d} className={`${s.probePath} ${st === 'verified' ? s.probeDone : ''}`} />
                  {st === 'probing' && <circle key={`${x.node}-${cycleNo}`} r={6} className={s.probe} style={{ offsetPath: `path('${d}')` } as CSSProperties} />}
                </g>
              );
            })}
          </svg>

          {/* adversary */}
          <div className={`${s.node} ${s.adversary}`} style={pct(L.adversary)}>
            <span className={s.tile}>
              <Icon name="adversary" blocks={blocks} size={18} />
            </span>
            <span className={s.text}>
              <b>{W.adversary.label}</b>
              <small>{W.adversary.sub}</small>
            </span>
          </div>

          {/* tools around the agent */}
          {ids.map((id) => {
            const st = (f.v[id] ?? 'idle') as VState;
            const vec = VECTORS.find((x) => x.node === id);
            const hidden = id === 'ghost' && !f.ghost;
            return (
              <div
                key={id}
                className={`${s.node} ${id === 'ghost' ? s.ghost : ''} ${hidden ? s.hidden : s.shown} ${st === 'found' ? s.found : ''} ${st === 'verified' ? s.verified : ''} ${st === 'probing' ? s.probed : ''}`}
                style={{ ...pct(L.nodes[id]), width: L.node.w }}
              >
                <span className={s.tile}>
                  <Icon name={ICONS[id]} blocks={blocks} size={18} />
                </span>
                <span className={s.text}>
                  <b>{W.nodes[id].label}</b>
                  <small>{W.nodes[id].sub}</small>
                </span>
                {vec && (
                  <span className={`${s.tag} ${st === 'found' || st === 'verified' ? s.tagOn : ''} ${st === 'verified' ? s.tagVerified : ''}`}>
                    <Icon name={st === 'verified' ? 'check' : 'alert'} blocks={blocks} size={12} />
                    {st === 'verified' ? `${W.verified} · ` : ''}
                    {titleOf(vec.card)}
                  </span>
                )}
                {id === 'api' && st === 'found' && (
                  <span className={s.leak}>
                    <Icon name="key" blocks={blocks} size={16} />
                  </span>
                )}
                {id === 'sandbox' && st === 'found' && <span className={s.escape} />}
              </div>
            );
          })}

          {/* the agent */}
          <div className={`${s.node} ${s.agent} ${hijacked ? s.hijacked : ''}`} style={pct(L.center)}>
            <span className={`${s.tile} ${s.agentTile}`}>
              <Icon name="agent" blocks={blocks} size={24} />
            </span>
            <span className={s.text}>
              <b>{W.agent.label}</b>
              <small>{W.agent.sub}</small>
              <em>
                <i />
                {hijacked ? W.agent.hijacked : W.agent.healthy}
              </em>
            </span>
          </div>

          {/* report */}
          <div className={`${s.node} ${s.report} ${f.report ? s.shown : s.hidden}`} style={pct(L.report)}>
            <span className={s.tile}>
              <Icon name="report" blocks={blocks} size={18} />
            </span>
            <span className={s.text}>
              <b>{W.report}</b>
              <small>{W.reportSub}</small>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
