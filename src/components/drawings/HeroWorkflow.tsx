import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { HERO_FILM as F, HERO_WORKFLOW as W, ORBIT_CARDS } from '../../content/copy';
import { GraphScene, PiiScene, ReportScene, SH, SW } from './Scenes';
import { Voxel, type VoxelName } from './voxel';
import { useLoop } from './useLoop';
import s from './HeroWorkflow.module.scss';

/**
 * Hero film: one loop from problem to solution inside a single product window.
 *
 *   a  0.0s  the support copilot's workflow runs; the Wayfarer (our adversary) probes it and finds
 *            the four ways in: APIs → Leaked Non-Human Tokens, a shadow /v1/infer endpoint →
 *            Shadow AI Endpoints, MCP Tools → Agentic & MCP Hijacking, Sandbox → Sandbox Escaping
 *   b 12.8s  every payload it touched is masked in memory (PII)
 *   c 18.4s  OSINT assets and their relations form a knowledge graph with a 4-hop attack path
 *   d 25.8s  the verified attack-chain report → loop at 31.6s
 *
 * Three looks: dark (default), light, and clear (no window: straight on the paper). Decorative
 * (aria-hidden): the hero copy carries the message. Reduced motion shows the workflow's final frame.
 */

export type CanvasLook = 'dark' | 'light' | 'clear';

type NodeId = 'model' | 'memory' | 'mcp' | 'sandbox' | 'api' | 'ghost';
type Pt = [number, number];
type VState = 'idle' | 'probing' | 'found' | 'verified';

const SCENES = [0, 12800, 18400, 25800];
const CYCLE = 31600;
const VECTORS: { node: NodeId; at: number; card: string }[] = [
  { node: 'api', at: 1200, card: 'tokens' },
  { node: 'ghost', at: 4000, card: 'shadow-ai' },
  { node: 'mcp', at: 6800, card: 'mcp-hijack' },
  { node: 'sandbox', at: 9600, card: 'sandbox-escape' },
];
const PROBE = 1200;
const FOUND = 1500;
const GHOST_AT = 3500;

const ICONS: Record<NodeId, VoxelName> = { model: 'model', memory: 'memory', mcp: 'mcp', sandbox: 'sandbox', api: 'api', ghost: 'ghost' };

interface Layout {
  w: number;
  h: number;
  wide: boolean;
  nodeW: number;
  agentW: number;
  center: Pt;
  adversary: Pt;
  /** where the finding's name shows: over its block (wide) or one fixed spot (tall) */
  tagAt?: Pt;
  nodes: Record<NodeId, Pt>;
  wire: (id: NodeId) => string;
  probe: (id: NodeId) => string;
  /** scenes b–d: caption box and scene placement */
  caption: { x: number; y: number; w: number };
  scene: { x: number; y: number; k: number };
}

const c = (a: Pt, c1: Pt, c2: Pt, b: Pt) => `M${a[0]} ${a[1]} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${b[0]} ${b[1]}`;

function makeWide(): Layout {
  const center: Pt = [480, 280];
  const nodes: Record<NodeId, Pt> = { model: [480, 92], memory: [480, 470], ghost: [232, 160], api: [232, 400], mcp: [728, 160], sandbox: [728, 400] };
  const nodeW = 188;
  const agentW = 236;
  const adversary: Pt = [118, 280];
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
    const a: Pt = [adversary[0] + 70, adversary[1]];
    if (id === 'ghost' || id === 'api') return c(a, [a[0] + 40, a[1]], [t[0] - nodeW / 2 - 40, t[1]], [t[0] - nodeW / 2, t[1]]);
    const up = id === 'mcp';
    const yy = up ? 18 : 542;
    return c([adversary[0], adversary[1] + (up ? -50 : 50)], [adversary[0], yy], [t[0], yy], [t[0], t[1] + (up ? -30 : 30)]);
  };
  const k = 1.28;
  return { w: 960, h: 560, wide: true, nodeW, agentW, center, adversary, nodes, wire, probe, caption: { x: 52, y: 280, w: 290 }, scene: { x: 380, y: 280 - (SH * k) / 2, k } };
}

function makeTall(): Layout {
  const center: Pt = [180, 262];
  const nodes: Record<NodeId, Pt> = { ghost: [96, 150], model: [264, 150], api: [96, 380], mcp: [264, 380], memory: [96, 476], sandbox: [264, 476] };
  const nodeW = 156;
  const adversary: Pt = [180, 40];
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
    if (id === 'ghost') return c([adversary[0] - 40, adversary[1] + 20], [t[0], adversary[1] + 40], [t[0], t[1] - 70], [t[0], t[1] - 32]);
    const right = t[0] > center[0];
    const xx = right ? 352 : 8;
    return c([adversary[0] + (right ? 70 : -70), adversary[1]], [xx, adversary[1]], [xx, t[1]], [t[0] + (right ? nodeW / 2 : -nodeW / 2), t[1]]);
  };
  const k = 360 / SW;
  return { w: 360, h: 520, wide: false, nodeW, agentW: 220, center, adversary, tagAt: [180, 94], nodes, wire, probe, caption: { x: 20, y: 24, w: 320 }, scene: { x: 0, y: 150, k } };
}

const WIDE = makeWide();
const TALL = makeTall();

/** point on a cubic path string at t = 0.5 (for wire labels) */
function mid(d: string): Pt {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const [x0, y0, x1, y1, x2, y2, x3, y3] = n;
  return [(x0 + 3 * x1 + 3 * x2 + x3) / 8, (y0 + 3 * y1 + 3 * y2 + y3) / 8];
}

function workflow(t: number) {
  const v: Partial<Record<NodeId, VState>> = {};
  for (const x of VECTORS) {
    const d = t - x.at;
    v[x.node] = d < 0 ? 'idle' : d < PROBE ? 'probing' : d < PROBE + FOUND ? 'found' : 'verified';
  }
  return { v, ghost: t >= GHOST_AT };
}

const LOOK: Record<CanvasLook, string> = { dark: '', light: s.light, clear: s.clear };

export function HeroWorkflow({ className = '', look = 'dark' }: { className?: string; look?: CanvasLook }) {
  const box = useRef<HTMLDivElement | null>(null);
  const [t, cycleNo] = useLoop(box, CYCLE, SCENES[1] - 300);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the tall layout is for portrait phones; tilted phones keep the wide one, sized to fit the screen height
  const L = width && width < 520 && innerHeight > innerWidth ? TALL : WIDE;
  const k = width ? width / L.w : 1;
  let scene = 0;
  SCENES.forEach((x, i) => {
    if (t >= x) scene = i;
  });
  const local = (i: number) => (i < scene ? (SCENES[i + 1] ?? CYCLE) - SCENES[i] : i > scene ? 0 : t - SCENES[i]);
  const f = workflow(local(0));
  const hijacked = f.v.mcp === 'found';
  const pos = (p: Pt): CSSProperties => ({ left: p[0], top: p[1] });
  const titleOf = (card: string) => ORBIT_CARDS.find((x) => x.id === card)!.title;
  const ids = Object.keys(L.nodes) as NodeId[];
  const finding = VECTORS.find((x) => f.v[x.node] === 'found');

  const step = (i: 1 | 2 | 3) => {
    const key = (['b', 'c', 'd'] as const)[i - 1];
    const cap = F.captions[key];
    const Scene = [PiiScene, GraphScene, ReportScene][i - 1];
    return (
      <div key={key} className={`${s.scene} ${scene === i ? s.sceneOn : s.sceneOff}`}>
        <div className={s.caption} style={{ left: L.caption.x, top: L.caption.y, width: L.caption.w }}>
          <span className={s.capKey}>
            <b>{key}</b>
            {F.steps[i].label}
          </span>
          <strong>{cap.title}</strong>
          <p>{cap.line}</p>
        </div>
        <div className={s.sceneStage} style={{ left: L.scene.x, top: L.scene.y, width: SW, height: SH, transform: `scale(${L.scene.k})` }}>
          <Scene t={local(i)} />
        </div>
      </div>
    );
  };

  return (
    <div className={`${s.window} ${LOOK[look]} ${L.wide ? '' : s.tall} ${className}`} aria-hidden="true">
      <div className={s.bar}>
        <span className={s.lights}>
          <i />
          <i />
          <i />
        </span>
        <span className={s.title}>{W.window}</span>
        <span className={s.tabs}>
          {F.steps.map((x, i) => (
            <span key={x.key} className={`${s.tab} ${i === scene ? s.tabOn : ''} ${i < scene ? s.tabDone : ''}`}>
              <b>{x.key}</b>
              <span>{x.label}</span>
            </span>
          ))}
        </span>
      </div>

      <div ref={box} className={s.canvas} style={{ height: L.h * k }}>
        <div className={s.stage} style={{ width: L.w, height: L.h, transform: `scale(${k})` }}>
          <span className={s.glow} style={pos(L.center)} />

          {/* a) the workflow under test */}
          <div className={`${s.scene} ${scene === 0 ? s.sceneOn : s.sceneOff}`}>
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

            {L.wide &&
              ids.map((id) => {
                const hidden = id === 'ghost' && !f.ghost;
                return (
                  <span key={id} className={`${s.wireLabel} ${hidden ? s.hidden : s.shown}`} style={pos(mid(L.wire(id)))}>
                    {W.nodes[id].wire}
                  </span>
                );
              })}

            {/* the Wayfarer: our outside-in adversary */}
            <div className={`${s.node} ${s.adversary}`} style={pos(L.adversary)}>
              <div className={s.card}>
                <span className={s.mascot}>
                  <Voxel name="mascot" size={L.wide ? 52 : 34} />
                </span>
                <span className={s.text}>
                  <b>{W.adversary.label}</b>
                  <small>{W.adversary.sub}</small>
                </span>
              </div>
            </div>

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
                  {vec && !L.tagAt && <span className={`${s.tag} ${st === 'found' ? s.tagOn : ''}`}>{titleOf(vec.card)}</span>}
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

            {L.tagAt &&
              VECTORS.map((x) => (
                <span key={x.card} className={`${s.tag} ${s.tagFixed} ${finding === x ? s.tagOn : ''}`} style={pos(L.tagAt!)}>
                  {titleOf(x.card)}
                </span>
              ))}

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
          </div>

          {/* b–d) the solution */}
          {step(1)}
          {step(2)}
          {step(3)}
        </div>
      </div>
    </div>
  );
}
