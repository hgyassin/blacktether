import type { ReactNode } from 'react';

/**
 * Voxel icons: original pixel sprites extruded into chunky 3D blocks (front, top and right faces),
 * a chunky "3D-printed pixel" look, applied to our own drawings. Each sprite cell is
 * one block; the depth is drawn first and every front face on top, so overlaps stay correct.
 *
 * Sprite legend:  x ember body · k ink detail · w cream · l lilac · p peach · g glow · . empty
 *                 mascot only: o obsidian · v visor · h visor glint · e glowing eye · a drawstring tip
 *
 * `mascot` is the Wayfarer: our own character, a simplified hooded figure in obsidian black with a glossy
 * visor, two glowing peach eyes, peach drawstrings, floating hands and short legs. It is original art; never
 * redraw another brand's mascot. It appears in the hero film (the adversary card) and in docs/brand/
 * (regenerate with `npm run brand`); the favicon is the W logo, not the mascot.
 */

export type VoxelName =
  | 'agent'
  | 'model'
  | 'memory'
  | 'mcp'
  | 'api'
  | 'sandbox'
  | 'ghost'
  | 'adversary'
  | 'key'
  | 'alert'
  | 'check'
  | 'report'
  | 'radar'
  | 'mask'
  | 'graph'
  | 'stamp'
  | 'cube'
  | 'bolt'
  | 'globe'
  | 'person'
  | 'repo'
  | 'cloud'
  | 'mascot';

const SPRITES: Record<VoxelName, string[]> = {
  agent: ['....xx....', '....xx....', '.xxxxxxxx.', 'xxxxxxxxxx', 'xxkkxxkkxx', 'xxkkxxkkxx', 'xxxxxxxxxx', 'xxxwwwwxxx', '.xxxxxxxx.', '...xxxx...'],
  model: ['.x.x.x.x.', 'xxxxxxxxx', '.xwwwwwx.', 'xxwkkkwxx', '.xwkkkwx.', 'xxwkkkwxx', '.xwwwwwx.', 'xxxxxxxxx', '.x.x.x.x.'],
  memory: ['.xxxxxxx.', 'xwwwwwwwx', 'xxxxxxxxx', 'xxxxxxxxx', '.kkkkkkk.', 'xxxxxxxxx', 'xxxxxxxxx', '.kkkkkkk.', 'xxxxxxxxx', '.xxxxxxx.'],
  mcp: ['..w...w..', '..w...w..', '.xxxxxxx.', '.xxxxxxx.', '.xxkxkxx.', '.xxxxxxx.', '..xxxxx..', '....x....', '....x....'],
  api: ['.xx...xx.', '.x.....x.', '.x.....x.', 'xx..w..xx', '.x.....x.', '.x.....x.', '.xx...xx.'],
  sandbox: ['xxxxxxxxx', 'wwwwwwwww', 'xxxxxxxxx', 'xxxxkxxxx', 'xxxkkkxxx', 'xxxxxxxxx', 'xxxxxxxxx'],
  ghost: ['lllllllll', 'lkkllllwl', 'lllllllll', 'lkkllllwl', 'lllllllll', '...lll...', '.lllllll.'],
  adversary: ['....x....', '..xxxxx..', '.xx.x.xx.', '.x..x..x.', 'xxxxkxxxx', '.x..x..x.', '.xx.x.xx.', '..xxxxx..', '....x....'],
  key: ['.xxx.....', 'x...x....', 'x.w.xxxxx', 'x...x.x.x', '.xxx..x..'],
  alert: ['....x....', '...xxx...', '...xkx...', '..xxkxx..', '..xxkxx..', '.xxxxxxx.', '.xxxkxxx.', 'xxxxxxxxx'],
  check: ['........x', '.......xx', '......xx.', 'x....xx..', 'xx..xx...', '.xxxx....', '..xx.....'],
  report: ['xxxxxx...', 'xwwwwxx..', 'xwkkwwxx.', 'xwwwwwwx.', 'xwkkkkwx.', 'xwwwwwwx.', 'xwkkkwwx.', 'xwwwwwwx.', 'xxxxxxxx.'],
  radar: ['..xxxxx..', '.xx...xx.', 'xx..p..xx', 'x..ppp..x', 'x.ppkpp.x', 'x..ppp..x', 'xx..p..xx', '.xx...xx.', '..xxxxx..'],
  mask: ['xxxxxxxxxx', 'xwwwwwwwwx', 'xwkkkkwwwx', 'xwwwwwwwwx', 'xwkkkkkkwx', 'xwwwwwwwwx', 'xxxxxxxxxx'],
  graph: ['...www...', '...wkw...', '...www...', '...x.x...', '..x...x..', '.x.....x.', 'xxx...xxx', 'xkx...xkx', 'xxx...xxx'],
  stamp: ['..xxxxx..', '.xxxxxxx.', 'xxxxxxwxx', 'xxxxxwwxx', 'xwxxwwxxx', 'xwwwwxxxx', 'xxwwxxxxx', '.xxxxxxx.', '..xxxxx..'],
  cube: ['x'],
  bolt: ['...xx', '..xx.', '.xxxx', '..xx.', '.xx..'],
  globe: ['..xxxxx..', '.xwxwxwx.', 'xxwxwxwxx', 'wwwwwwwww', 'xxwxwxwxx', 'wwwwwwwww', 'xxwxwxwxx', '.xwxwxwx.', '..xxxxx..'],
  person: ['..xxx..', '..xxx..', '.......', '.xxxxx.', 'xxxxxxx', 'xxxxxxx'],
  repo: ['xxxxxxx', 'xwwwwwx', 'xwkkkwx', 'xwwwwwx', 'xwkkwwx', 'xwwwwwx', 'xxxxxxx'],
  cloud: ['...xxx...', '..xxxxx..', '.xxxxxxxx', 'xxxxxxxxx', 'xxxxxxxxx', '.xxxxxxx.'],
  mascot: [
    '......oo......',
    '....oooooo....',
    '...oooooooo...',
    '..oooooooooo..',
    '..oovvvvvvoo..',
    '.oovhvvvvvvoo.',
    '.oovvevvevvoo.',
    '.oovvevvevvoo.',
    '.oovvvvvvvvoo.',
    '..oovvvvvvoo..',
    '...oopoopoo...',
    'oo.oopoopoo.oo',
    'oo.ooaooaoo.oo',
    '...oooooooo...',
    '....oo..oo....',
    '....oo..oo....',
  ],
};

type Material = { front: string; top: string; side: string };
const MATERIALS: Record<string, Material> = {
  x: { front: '#d77757', top: '#eb9d80', side: '#a5513a' },
  k: { front: '#2b2421', top: '#4a403a', side: '#141110' },
  w: { front: '#f5e6d8', top: '#fff8f0', side: '#c9b19c' },
  l: { front: '#d6aad6', top: '#ecccec', side: '#a07aa2' },
  p: { front: '#f2b394', top: '#fbd3bd', side: '#c38568' },
  g: { front: '#fbeee6', top: '#ffffff', side: '#e8c8b4' },
  // the Wayfarer mascot: obsidian hood, black visor with a glint, glowing peach eyes, peach drawstrings
  o: { front: '#221c19', top: '#3d342e', side: '#0e0b0a' },
  v: { front: '#080706', top: '#1a1614', side: '#040303' },
  h: { front: '#2e2723', top: '#3d342e', side: '#0e0b0a' },
  e: { front: '#f7a986', top: '#ffd9c6', side: '#c97a5c' },
  a: { front: '#d98e6c', top: '#f2b394', side: '#a8634a' },
};

const U = 10; // one block
const D = 3.6; // extrusion offset (up-right)

/** Renders a sprite as extruded blocks at an origin; returns the SVG children and its bounding size. */
export function voxels(rows: string[], ox = 0, oy = 0, key = ''): { nodes: ReactNode[]; w: number; h: number } {
  const sides: ReactNode[] = [];
  const fronts: ReactNode[] = [];
  const at = (r: number, c: number) => rows[r]?.[c] ?? '.';
  rows.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      const m = MATERIALS[ch];
      if (!m) return;
      const x = ox + c * U;
      const y = oy + D + r * U;
      if (at(r - 1, c) === '.' || !MATERIALS[at(r - 1, c)])
        sides.push(<path key={`${key}t${r}-${c}`} d={`M${x} ${y}l${D} ${-D}h${U}l${-D} ${D}z`} fill={m.top} />);
      if (at(r, c + 1) === '.' || !MATERIALS[at(r, c + 1)])
        sides.push(<path key={`${key}s${r}-${c}`} d={`M${x + U} ${y}l${D} ${-D}v${U}l${-D} ${D}z`} fill={m.side} />);
      fronts.push(<rect key={`${key}f${r}-${c}`} x={x} y={y} width={U + 0.35} height={U + 0.35} fill={m.front} />);
    });
  });
  const cols = Math.max(...rows.map((r) => r.length));
  return { nodes: [...sides, ...fronts], w: cols * U + D, h: rows.length * U + D };
}

export function spriteOf(name: VoxelName) {
  return SPRITES[name];
}

/** A single voxel icon, sized by its longest side. Decorative. */
export function Voxel({ name, size = 28, className = '' }: { name: VoxelName; size?: number; className?: string }) {
  const { nodes, w, h } = voxels(SPRITES[name], 0, 0, name);
  const k = size / Math.max(w, h);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w * k} height={h * k} className={`shrink-0 ${className}`} aria-hidden="true" shapeRendering="crispEdges">
      {nodes}
    </svg>
  );
}
