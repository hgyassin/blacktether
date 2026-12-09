import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { HERO_WORKFLOW as W, ORBIT_CARDS } from '../../content/copy';
import { Voxel, type VoxelName } from './voxel';
import { useLoop } from './useLoop';
import s from './HeroWorkflow.module.scss';

/**
 * Hero "film": a real agentic workflow inside a dark product window. An AI agent is wired to its
 * model, memory, MCP tools, code sandbox and third-party APIs. The Wayfarers outside-in adversary
 * probes it and the four attack vectors are found one at a time; each finding shows its name once,
 * then settles into a quiet "verified" check so the canvas stays clean.
 *
 *   0.0s  workflow running: data pulses flow into the agent
 *   2.4s  APIs        → Leaked Non-Human Tokens
 *   5.6s  a shadow inference endpoint appears
 *   6.2s  /v1/infer   → Shadow AI Endpoints
 *  10.0s  MCP Tools   → Agentic & MCP Hijacking (the agent turns "hijacked")
 *  13.8s  Sandbox     → Autonomous Sandbox Escaping
 *  17.6s  attack-chain report ready → loop
 *
 * Decorative (aria-hidden): the hero copy carries the message. Reduced motion shows the final frame.
 */

type NodeId = 'model' | 'memory' | 'mcp' | 'sandbox' | 'api' | 'ghost';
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
const FOUND = 1700;
const GHOST_AT = 5600;
const REPORT_AT = 17600;

const ICONS: Record<NodeId, VoxelName> = { model: 'model', memory: 'memory', mcp: 'mcp', sandbox: 'sandbox', api: 'api', ghost: 'ghost' };

interface Layout {
  w: number;
  h: number;
  nodeW: number;
  agentW: number;
  labels: boolean;
  center: Pt;
  adversary: Pt;
  report: Pt;
  nodes: Record<NodeId, Pt>;
  /** wire from node to agent: start/end points */
  wire: (id: NodeId) => string;
  /** probe path from the adversary to a target */
  probe: (id: NodeId) => string;
}

const c = (a: Pt, c1: Pt, c2: Pt, b: Pt) => `M${a[0]} ${a[1]} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${b[0]} ${b[1]}`;

function makeWide(): Layout {
  const center: Pt = [480, 280];
  const nodes: Record<NodeId, Pt> = { model: [480, 92], memory: [480, 470], ghost: [232, 160], api: [232, 400], mcp: [728, 160], sandbox: [728, 400] };
  const nodeW = 188;
  const agentW = 236;
  const adversary: Pt = [134, 280];
  const wire = (id: NodeId) => {
    const [x, y] = nodes[id];
    const [cx, cy] = center;
    if (id === 'model') return c([x, y + 30], [x, y + 90], [cx, cy - 90], [cx, cy - 44]);
    if (id === 'memory') return c([x, y - 30], [x, y - 90], [cx, cy + 90], [cx, cy + 44]);
    const left = x < cx;
    const a: Pt = [left ? x + nodeW / 2 : x - nodeW / 2, y];
    const b: Pt = [left ? cx - agentW / 2 : cx + agentW / 2, cy + (y < cy ? -14 : 14)];
    const mx = (a[0] + b[0]) / 2;
    return c(a, [mx, a[1]], [mx, b[1]], b);
  };
  const probe = (id: NodeId) => {
    const t = nodes[id];
    const a: Pt = [adversary[0] + 112, adversary[1]];
    if (id === 'ghost' || id === 'api') return c(a, [a[0] + 40, a[1]], [t[0] - nodeW / 2 - 40, t[1]], [t[0] - nodeW / 2, t[1]]);
    const up = id === 'mcp';
    const yy = up ? 18 : 542;
    return c([adversary[0], adversary[1] + (up ? -26 : 26)], [adversary[0], yy], [t[0], yy], [t[0], t[1] + (up ? -30 : 30)]);
  };
  return { w: 960, h: 560, nodeW, agentW, labels: true, center, adversary, report: [760, 512], nodes, wire, probe };
}

function makeTall(): Layout {
  const center: Pt = [180, 330];
  const nodes: Record<NodeId, Pt> = { ghost: [96, 170], model: [264, 170], api: [96, 490], mcp: [264, 490], memory: [96, 612], sandbox: [264, 612] };
  const nodeW = 156;
  const adversary: Pt = [180, 46];
  const wire = (id: NodeId) => {
    const [x, y] = nodes[id];
    const up = y < center[1];
    const a: Pt = [x, y + (up ? 28 : -28)];
    const b: Pt = [center[0] + (x < center[0] ? -40 : 40), center[1] + (up ? -40 : 40)];
    const my = (a[1] + b[1]) / 2;
    return c(a, [a[0], my], [b[0], my], b);
  };
  const probe = (id: NodeId) => {
    const t = nodes[id];
    const a: Pt = [adversary[0], adversary[1] + 24];
    if (id === 'ghost') return c(a, [a[0], a[1] + 40], [t[0], t[1] - 70], [t[0], t[1] - 28]);
    const right = t[0] > center[0];
    const xx = right ? 352 : 8;
    return c([adversary[0] + (right ? 70 : -70), adversary[1]], [xx, adversary[1]], [xx, t[1]], [t[0] + (right ? nodeW / 2 : -nodeW / 2), t[1]]);
  };
  return { w: 360, h: 760, nodeW, agentW: 220, labels: false, center, adversary, report: [180, 716], nodes, wire, probe };
}

const WIDE = makeWide();
const TALL = makeTall();

/** point on a cubic path string at t = 0.5 (for wire labels) */
function mid(d: string): Pt {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const [x0, y0, x1, y1, x2, y2, x3, y3] = n;
  return [(x0 + 3 * x1 + 3 * x2 + x3) / 8, (y0 + 3 * y1 + 3 * y2 + y3) / 8];
}

function frame(t: number) {
  const v: Partial<Record<NodeId, VState>> = {};
  for (const x of VECTORS) {
    const d = t - x.at;
    v[x.node] = d < 0 ? 'idle' : d < PROBE ? 'probing' : d < PROBE + FOUND ? 'found' : 'verified';
  }
  return { v, ghost: t >= GHOST_AT, report: t >= REPORT_AT, testing: t >= VECTORS[0].at };
}

export function HeroWorkflow({ className = '' }: { className?: string }) {
  const box = useRef<HTMLDivElement | null>(null);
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
  const pos = (p: Pt): CSSProperties => ({ left: p[0], top: p[1] });
  const titleOf = (card: string) => ORBIT_CARDS.find((x) => x.id === card)!.title;
  const ids = Object.keys(L.nodes) as NodeId[];
  const verifiedCount = VECTORS.filter((x) => f.v[x.node] === 'verified').length;

  return (
    <div className={`${s.window} ${className}`} aria-hidden="true">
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
          <span className={s.glow} style={pos(L.center)} />

          <svg className={s.wires} viewBox={`0 0 ${L.w} ${L.h}`} width={L.w} height={L.h}>
            <defs>
              <linearGradient id="wf-aurora" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#d77757" />
                <stop offset="0.45" stopColor="#f2b394" />
                <stop offset="1" stopColor="#d6aad6" />
              </linearGradient>
            </defs>
            {ids.map((id, i) => {
              const d = L.wire(id);
              const hidden = id === 'ghost' && !f.ghost;
              const hot = id === 'mcp' && hijacked;
              return (
                <g key={id} className={hidden ? s.hidden : s.shown}>
                  <path d={d} className={`${s.wire} ${id === 'ghost' ? s.wireDashed : ''} ${hot ? s.wireHot : ''}`} />
                  {!hidden && <circle r={hot ? 3.4 : 2.6} className={`${s.pulse} ${hot ? s.pulseHot : ''}`} style={{ offsetPath: `path('${d}')`, animationDelay: `${(i * 0.53) % 2.4}s` } as CSSProperties} />}
                </g>
              );
            })}
            {VECTORS.map((x) => {
              const st = f.v[x.node];
              const d = L.probe(x.node);
              const on = st === 'probing' || st === 'found';
              return (
                <g key={x.node} className={on ? s.shown : s.hidden}>
                  <path d={d} className={s.probePath} />
                  {st === 'probing' && <circle key={`${x.node}-${cycleNo}`} r={5} className={s.probe} style={{ offsetPath: `path('${d}')` } as CSSProperties} />}
                </g>
              );
            })}
          </svg>

          {L.labels &&
            ids.map((id) => {
              const m = mid(L.wire(id));
              const hidden = id === 'ghost' && !f.ghost;
              return (
                <span key={id} className={`${s.wireLabel} ${hidden ? s.hidden : s.shown}`} style={pos(m)}>
                  {W.nodes[id].wire}
                </span>
              );
            })}

          {/* the adversary */}
          <div className={`${s.node} ${s.adversary}`} style={pos(L.adversary)}>
            <div className={s.card}>
              <Voxel name="adversary" size={26} />
              <span className={s.text}>
                <b>{W.adversary.label}</b>
                <small>{W.adversary.sub}</small>
              </span>
            </div>
          </div>

          {/* the agent's blocks */}
          {ids.map((id) => {
            const st = (f.v[id] ?? 'idle') as VState;
            const vec = VECTORS.find((x) => x.node === id);
            const hidden = id === 'ghost' && !f.ghost;
            return (
              <div
                key={id}
                className={`${s.node} ${id === 'ghost' ? s.ghost : ''} ${hidden ? s.hidden : s.shown} ${st === 'probing' ? s.probed : ''} ${st === 'found' ? s.found : ''} ${st === 'verified' ? s.verified : ''}`}
                style={{ ...pos(L.nodes[id]), width: L.nodeW }}
              >
                <div className={s.card}>
                  <span className={s.vox}>
                    <Voxel name={ICONS[id]} size={30} />
                  </span>
                  <span className={s.text}>
                    <b>{W.nodes[id].label}</b>
                    <small>{W.nodes[id].sub}</small>
                  </span>
                  <svg className={s.check} width="14" height="14" viewBox="0 0 14 14">
                    <path d="M2.5 7.4l2.8 2.8L11.5 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                {vec && <span className={`${s.tag} ${st === 'found' ? s.tagOn : ''}`}>{titleOf(vec.card)}</span>}
                {id === 'api' && st === 'found' && (
                  <span className={s.leak}>
                    <Voxel name="key" size={22} />
                  </span>
                )}
                {id === 'sandbox' && st === 'found' && (
                  <span className={s.escape}>
                    <Voxel name="cube" size={9} />
                  </span>
                )}
              </div>
            );
          })}

          {/* the agent */}
          <div className={`${s.node} ${s.agent} ${hijacked ? s.hijacked : ''}`} style={{ ...pos(L.center), width: L.agentW }}>
            <div className={s.card}>
              <span className={s.vox}>
                <Voxel name="agent" size={42} />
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
          </div>

          {/* report */}
          <div className={`${s.node} ${s.report} ${f.report ? s.shown : s.hidden}`} style={pos(L.report)}>
            <div className={s.card}>
              <Voxel name="report" size={28} />
              <span className={s.text}>
                <b>{W.report}</b>
                <small>{W.reportSub}</small>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
