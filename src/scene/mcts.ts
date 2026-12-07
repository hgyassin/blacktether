import * as THREE from 'three';
import { rng } from './math';

/**
 * MCTS (Monte-Carlo Tree Search) exploit-path visuals for Section 3.
 * Refs: docs/references/images/mcts-graph-path-1.jpg / -2.jpg — an irregular wire-mesh knowledge
 * graph in which the search explores branches (amber) until the winning attack chain ignites (white-hot).
 *
 *  - createMctsCanvasTexture(): static radial knowledge graph (rings, spokes, nodes) on a canvas.
 *  - createMctsGraphTexture(): animated CanvasTexture — the search expanding over the radial graph and
 *    the best path igniting. Mapped onto the inner faces of the crystal cube.
 *  - MctsGraph3D: the volumetric version living *inside* the cube (lines + sparks, HDR for bloom).
 */

// ---------------------------------------------------------------------------------------------
// 2D canvas textures
// ---------------------------------------------------------------------------------------------

interface RadialNode {
  x: number;
  y: number;
  parent: number;
  depth: number;
}

export interface MctsCanvas {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  nodes: RadialNode[];
  bestPath: number[];
  drawBase: (alpha: number) => void;
}

export function createMctsCanvasTexture(size = 512, seed = 3): MctsCanvas {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const r = rng(seed);
  const c = size / 2;
  const rings = [0, size * 0.16, size * 0.29, size * 0.42];
  const fan = [1, 5, 3, 2];
  const nodes: RadialNode[] = [{ x: c, y: c, parent: -1, depth: 0 }];
  let frontier = [0];
  for (let d = 1; d < rings.length; d++) {
    const next: number[] = [];
    frontier.forEach((p, pi) => {
      const count = fan[d] - (r() < 0.3 ? 1 : 0);
      const base = d === 1 ? 0 : Math.atan2(nodes[p].y - c, nodes[p].x - c);
      const spread = d === 1 ? Math.PI * 2 : (Math.PI * 2) / (frontier.length + 0.5);
      for (let i = 0; i < count; i++) {
        const a =
          d === 1
            ? (i / count) * Math.PI * 2 + r() * 0.4
            : base + (i - (count - 1) / 2) * (spread / Math.max(count, 1)) * 0.9 + (r() - 0.5) * 0.15;
        const rad = rings[d] * (0.92 + r() * 0.16);
        nodes.push({ x: c + Math.cos(a) * rad, y: c + Math.sin(a) * rad, parent: p, depth: d });
        next.push(nodes.length - 1);
      }
      void pi;
    });
    frontier = next;
  }
  // best path: root → a deepest leaf
  const leaves = nodes.map((n, i) => ({ n, i })).filter(({ n }) => n.depth === rings.length - 1);
  let cur = leaves[Math.floor(r() * leaves.length)].i;
  const bestPath: number[] = [];
  while (cur !== -1) {
    bestPath.unshift(cur);
    cur = nodes[cur].parent;
  }

  const drawBase = (alpha: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(245, 230, 216, 0.22)';
    ctx.lineWidth = size / 340;
    rings.slice(1).forEach((rad) => {
      ctx.beginPath();
      ctx.arc(c, c, rad, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(245, 230, 216, 0.28)';
    nodes.forEach((n) => {
      if (n.parent < 0) return;
      const p = nodes[n.parent];
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(n.x, n.y);
      ctx.stroke();
    });
    ctx.fillStyle = 'rgba(245, 230, 216, 0.55)';
    nodes.forEach((n) => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, size / (n.depth === 0 ? 70 : 150), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  };

  drawBase(1);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, texture, nodes, bestPath, drawBase };
}

export interface MctsGraphTexture {
  texture: THREE.CanvasTexture;
  update: (time: number, intensity: number) => void;
}

/** Animated MCTS exploration drawn onto the radial graph canvas (cycle ≈ 6 s). */
export function createMctsGraphTexture(size = 512, seed = 3): MctsGraphTexture {
  const base = createMctsCanvasTexture(size, seed);
  const { ctx, nodes, bestPath, texture } = base;
  const cycle = 6;
  const maxDepth = Math.max(...nodes.map((n) => n.depth));
  const order = nodes.map((_, i) => i).sort((a, b) => nodes[a].depth - nodes[b].depth);
  const discover = new Map<number, number>();
  const r = rng(seed + 11);
  order.forEach((i) => discover.set(i, (nodes[i].depth / maxDepth) * 0.55 + r() * 0.06));
  let last = -1;

  const update = (time: number, intensity: number) => {
    if (time - last < 1 / 30) return; // throttle to 30 fps
    last = time;
    ctx.clearRect(0, 0, size, size);
    if (intensity <= 0.002) {
      texture.needsUpdate = true;
      return;
    }
    base.drawBase(0.55 * intensity);
    const c = (time % cycle) / cycle;
    ctx.save();
    ctx.lineCap = 'round';
    // exploration: branches light up amber as the search reaches them, then cool down
    nodes.forEach((n, i) => {
      if (n.parent < 0) return;
      const t0 = discover.get(i)!;
      const grow = Math.min(1, Math.max(0, (c - t0) / 0.05));
      if (grow <= 0) return;
      const age = c - t0;
      const a = Math.exp(-age * 4) * 0.9 + 0.12;
      const p = nodes[n.parent];
      ctx.strokeStyle = `rgba(217, 119, 54, ${a * intensity})`;
      ctx.lineWidth = size / 220;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + (n.x - p.x) * grow, p.y + (n.y - p.y) * grow);
      ctx.stroke();
    });
    // winning path ignites, a pulse runs root → exploit
    if (c > 0.6) {
      const k = Math.min(1, (c - 0.6) / 0.12) * (c > 0.93 ? Math.max(0, 1 - (c - 0.93) / 0.07) : 1);
      ctx.shadowColor = '#F09454';
      ctx.shadowBlur = size / 28;
      ctx.strokeStyle = `rgba(240, 148, 84, ${k * intensity})`;
      ctx.lineWidth = size / 85;
      ctx.beginPath();
      bestPath.forEach((ni, idx) => (idx === 0 ? ctx.moveTo(nodes[ni].x, nodes[ni].y) : ctx.lineTo(nodes[ni].x, nodes[ni].y)));
      ctx.stroke();
      const pulse = ((c - 0.6) / 0.33) * (bestPath.length - 1);
      bestPath.forEach((ni, idx) => {
        const glow = Math.exp(-Math.pow(idx - pulse, 2) * 1.5);
        ctx.fillStyle = idx === 1 || glow > 0.5 ? `rgba(251, 246, 241, ${k * intensity})` : `rgba(240, 148, 84, ${k * intensity})`;
        ctx.beginPath();
        ctx.arc(nodes[ni].x, nodes[ni].y, size / 60 + glow * (size / 40), 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
    texture.needsUpdate = true;
  };
  update(0, 0);
  return { texture, update };
}

// ---------------------------------------------------------------------------------------------
// Volumetric graph inside the cube
// ---------------------------------------------------------------------------------------------

const lineVertex = /* glsl */ `
  attribute float aDiscover;
  attribute float aSeg;
  attribute float aBest;
  attribute float aPath;
  varying float vDiscover;
  varying float vSeg;
  varying float vBest;
  varying float vPath;
  void main() {
    vDiscover = aDiscover; vSeg = aSeg; vBest = aBest; vPath = aPath;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const lineFragment = /* glsl */ `
  uniform float uCycleT;   // 0..1 position in the search cycle
  uniform float uIntensity;
  uniform float uWire;     // idle mesh visibility
  varying float vDiscover;
  varying float vSeg;
  varying float vBest;
  varying float vPath;
  void main() {
    float c = uCycleT;
    float grow = clamp((c - vDiscover) / 0.05, 0.0, 1.0);
    float on = step(vSeg, grow) * step(0.0001, grow);
    float age = max(c - vDiscover, 0.0);
    vec3 wire = vec3(0.96, 0.90, 0.85) * uWire;
    vec3 explore = vec3(1.0, 0.47, 0.17) * (exp(-age * 5.0) * 2.4 + 0.25) * on;
    float k = smoothstep(0.6, 0.7, c) * (1.0 - smoothstep(0.93, 1.0, c));
    float pulse = exp(-pow((c - 0.6) / 0.33 - vPath, 2.0) * 60.0);
    vec3 best = vBest * k * (vec3(1.0, 0.62, 0.3) * 2.2 + vec3(1.6, 1.4, 1.2) * pulse * 3.0);
    vec3 col = (wire + explore + best) * uIntensity;
    float a = clamp(max(max(col.r, col.g), col.b), 0.0, 1.0);
    gl_FragColor = vec4(col, a);
  }
`;

const sparkVertex = /* glsl */ `
  attribute float aDiscover;
  attribute float aBest;
  attribute float aPath;
  attribute float aSize;
  uniform float uCycleT;
  uniform float uIntensity;
  uniform float uPixel;
  varying float vGlow;
  varying float vHot;
  void main() {
    float c = uCycleT;
    float age = c - aDiscover;
    float lit = step(0.0, age) * (exp(-max(age, 0.0) * 6.0) * 1.2 + 0.18);
    float k = smoothstep(0.6, 0.7, c) * (1.0 - smoothstep(0.93, 1.0, c));
    float pulse = exp(-pow((c - 0.6) / 0.33 - aPath, 2.0) * 40.0);
    vHot = aBest * k * (0.6 + pulse * 1.6);
    vGlow = (lit + vHot) * uIntensity;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixel * (0.6 + vGlow * 1.6) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const sparkFragment = /* glsl */ `
  varying float vGlow;
  varying float vHot;
  void main() {
    vec2 d = gl_PointCoord - 0.5;
    float r = length(d);
    float core = smoothstep(0.5, 0.0, r);
    float a = core * core * vGlow;
    vec3 col = mix(vec3(1.0, 0.5, 0.18), vec3(1.0, 0.92, 0.82), clamp(vHot, 0.0, 1.0)) * (1.5 + vHot * 2.5);
    gl_FragColor = vec4(col * a, a);
  }
`;

export class MctsGraph3D {
  group = new THREE.Group();
  private lineMat: THREE.ShaderMaterial;
  private sparkMat: THREE.ShaderMaterial;
  private cycle = 5.5;

  constructor(radius = 0.8, seed = 5) {
    const r = rng(seed);
    const nodes: THREE.Vector3[] = [];
    // irregular outer shell (wire-mesh "skin" like the reference)
    const shellCount = 120;
    for (let i = 0; i < shellCount; i++) {
      const y = 1 - (i / (shellCount - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = i * 2.399963 + r() * 0.3;
      const rr = radius * (0.86 + r() * 0.22);
      nodes.push(new THREE.Vector3(Math.cos(th) * rad * rr, y * rr, Math.sin(th) * rad * rr));
    }
    // inner cluster (the "brain")
    const innerStart = nodes.length;
    for (let i = 0; i < 34; i++) {
      const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(radius * (0.12 + r() * 0.38));
      nodes.push(v);
    }
    const edges = new Map<string, [number, number]>();
    const addEdge = (a: number, b: number) => {
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!edges.has(key)) edges.set(key, a < b ? [a, b] : [b, a]);
    };
    const nearest = (i: number, from: number, to: number, k: number) =>
      Array.from({ length: to - from }, (_, j) => j + from)
        .filter((j) => j !== i)
        .sort((a, b) => nodes[i].distanceToSquared(nodes[a]) - nodes[i].distanceToSquared(nodes[b]))
        .slice(0, k);
    for (let i = 0; i < innerStart; i++) nearest(i, 0, innerStart, 4).forEach((j) => addEdge(i, j));
    for (let i = innerStart; i < nodes.length; i++) {
      nearest(i, innerStart, nodes.length, 2).forEach((j) => addEdge(i, j));
      nearest(i, 0, innerStart, 1).forEach((j) => addEdge(i, j));
    }
    // BFS tree from the root = MCTS expansion order
    const adj: number[][] = nodes.map(() => []);
    edges.forEach(([a, b]) => {
      adj[a].push(b);
      adj[b].push(a);
    });
    const root = innerStart;
    const depth = new Array(nodes.length).fill(-1);
    const parent = new Array(nodes.length).fill(-1);
    depth[root] = 0;
    const q = [root];
    while (q.length) {
      const n = q.shift()!;
      for (const m of adj[n]) {
        if (depth[m] < 0) {
          depth[m] = depth[n] + 1;
          parent[m] = n;
          q.push(m);
        }
      }
    }
    const maxD = Math.max(...depth);
    const discoverNode = depth.map((d) => (d < 0 ? 2 : (d / maxD) * 0.55 + r() * 0.04));
    // winning attack chain: root → a far shell node
    let target = 0;
    for (let i = 0; i < innerStart; i++) if (depth[i] === maxD) target = i;
    const path: number[] = [];
    for (let cur = target; cur !== -1; cur = parent[cur]) path.unshift(cur);
    const pathIndex = new Map(path.map((n, i) => [n, i / Math.max(1, path.length - 1)]));

    // lines
    const pos: number[] = [];
    const aDiscover: number[] = [];
    const aSeg: number[] = [];
    const aBest: number[] = [];
    const aPath: number[] = [];
    edges.forEach(([a, b]) => {
      // orient from parent to child so the line "grows" outward
      let [s, e] = [a, b];
      if (parent[a] === b) [s, e] = [b, a];
      const d = Math.max(discoverNode[e], discoverNode[s]);
      const best = pathIndex.has(s) && pathIndex.has(e) && Math.abs(path.indexOf(s) - path.indexOf(e)) === 1 ? 1 : 0;
      [s, e].forEach((n, k) => {
        pos.push(nodes[n].x, nodes[n].y, nodes[n].z);
        aDiscover.push(d);
        aSeg.push(k);
        aBest.push(best);
        aPath.push(pathIndex.get(n) ?? 0);
      });
    });
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    lg.setAttribute('aDiscover', new THREE.Float32BufferAttribute(aDiscover, 1));
    lg.setAttribute('aSeg', new THREE.Float32BufferAttribute(aSeg, 1));
    lg.setAttribute('aBest', new THREE.Float32BufferAttribute(aBest, 1));
    lg.setAttribute('aPath', new THREE.Float32BufferAttribute(aPath, 1));
    this.lineMat = new THREE.ShaderMaterial({
      vertexShader: lineVertex,
      fragmentShader: lineFragment,
      uniforms: { uCycleT: { value: 0 }, uIntensity: { value: 0 }, uWire: { value: 0.1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const lines = new THREE.LineSegments(lg, this.lineMat);
    lines.frustumCulled = false;
    this.group.add(lines);

    // sparks at nodes
    const sp: number[] = [];
    const sd: number[] = [];
    const sb: number[] = [];
    const spa: number[] = [];
    const ss: number[] = [];
    nodes.forEach((n, i) => {
      sp.push(n.x, n.y, n.z);
      sd.push(discoverNode[i]);
      sb.push(pathIndex.has(i) ? 1 : 0);
      spa.push(pathIndex.get(i) ?? 0);
      ss.push(pathIndex.has(i) ? 1.6 : 0.7 + r() * 0.5);
    });
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    sg.setAttribute('aDiscover', new THREE.Float32BufferAttribute(sd, 1));
    sg.setAttribute('aBest', new THREE.Float32BufferAttribute(sb, 1));
    sg.setAttribute('aPath', new THREE.Float32BufferAttribute(spa, 1));
    sg.setAttribute('aSize', new THREE.Float32BufferAttribute(ss, 1));
    this.sparkMat = new THREE.ShaderMaterial({
      vertexShader: sparkVertex,
      fragmentShader: sparkFragment,
      uniforms: { uCycleT: { value: 0 }, uIntensity: { value: 0 }, uPixel: { value: 40 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const sparks = new THREE.Points(sg, this.sparkMat);
    sparks.frustumCulled = false;
    this.group.add(sparks);
    this.group.name = 'mcts-graph';
  }

  /** @param pixelScale renderer height in px × dpr — keeps spark size resolution-independent */
  update(time: number, intensity: number, pixelScale: number) {
    const c = (time % this.cycle) / this.cycle;
    this.lineMat.uniforms.uCycleT.value = c;
    this.lineMat.uniforms.uIntensity.value = intensity;
    this.sparkMat.uniforms.uCycleT.value = c;
    this.sparkMat.uniforms.uIntensity.value = intensity;
    this.sparkMat.uniforms.uPixel.value = pixelScale * 0.012;
    this.group.visible = intensity > 0.003;
    this.group.rotation.y = time * 0.12;
  }
}
