import type { ReactNode } from 'react';

/**
 * Two icon families for the same set of ideas:
 *  - LineIcon: Notion-style 24px line icons (one 1.7px stroke, round joins, ember accent dot);
 *  - PixelIcon: 9×9 block sprites for the "Blocks" exploration (?style=blocks). These are original
 *    Wayfarers sprites (ember wayfarer, obsidian tools), not anyone else's mascot.
 */
export type IconName =
  | 'agent'
  | 'model'
  | 'memory'
  | 'mcp'
  | 'api'
  | 'sandbox'
  | 'search'
  | 'voice'
  | 'ghost'
  | 'adversary'
  | 'key'
  | 'alert'
  | 'check'
  | 'report';

const LINE: Record<IconName, ReactNode> = {
  agent: (
    <>
      <rect x="5" y="8" width="14" height="11" rx="3.5" />
      <path d="M12 8V5" />
      <circle cx="12" cy="4" r="1" />
      <circle cx="9.5" cy="13.5" r="1.1" className="fill-current stroke-none" />
      <circle cx="14.5" cy="13.5" r="1.1" className="fill-current stroke-none" />
      <path d="M3 12v3M21 12v3" />
    </>
  ),
  model: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" className="fill-ember-500 stroke-none" />
      <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
    </>
  ),
  memory: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="2.6" />
      <path d="M5 6v12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6" />
      <path d="M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6" />
    </>
  ),
  mcp: (
    <>
      <path d="M9 3v5M15 3v5" />
      <path d="M6 8h12v3a6 6 0 0 1-12 0z" />
      <path d="M12 17v4" />
    </>
  ),
  api: (
    <>
      <path d="M8 4c-2 0-3 1-3 3v2c0 1.5-1 2.5-2 3 1 .5 2 1.5 2 3v2c0 2 1 3 3 3" />
      <path d="M16 4c2 0 3 1 3 3v2c0 1.5 1 2.5 2 3-1 .5-2 1.5-2 3v2c0 2-1 3-3 3" />
      <circle cx="12" cy="12" r="1.3" className="fill-ember-500 stroke-none" />
    </>
  ),
  sandbox: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21" />
      <path d="M4 10.5h13M10.5 4c2 2 2 11 0 13M10.5 4c-2 2-2 11 0 13" strokeWidth="1.2" />
    </>
  ),
  voice: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </>
  ),
  ghost: (
    <>
      <path d="M5 20V10a7 7 0 0 1 14 0v10l-2.3-1.6L14.3 20 12 18.4 9.7 20l-2.4-1.6z" />
      <circle cx="9.5" cy="10.5" r="1" className="fill-current stroke-none" />
      <circle cx="14.5" cy="10.5" r="1" className="fill-current stroke-none" />
    </>
  ),
  adversary: (
    <>
      <circle cx="12" cy="6" r="2.6" />
      <path d="M8 21l2-7-2-3 4-2 4 2-1 4 3 6" />
      <path d="M18.5 3v18" />
      <circle cx="18.5" cy="3.5" r="1.3" className="fill-ember-500 stroke-none" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="12" r="4" />
      <path d="M12 12h9M18 12v3M21 12v2" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3l9.5 17h-19z" />
      <path d="M12 10v4" />
      <circle cx="12" cy="17" r="0.9" className="fill-current stroke-none" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  report: (
    <>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M15 3v4h4M9 12h7M9 16h5" />
    </>
  ),
};

export function LineIcon({ name, size = 20, className = '' }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      {LINE[name]}
    </svg>
  );
}

// '#' = ink (currentColor), 'o' = ember, '.' = empty
const PIXEL: Record<IconName, string[]> = {
  agent: ['..#####..', '.#######.', '.##o#o##.', '.#######.', '..#####..', '.#.###.#.', '.#.###.#.', '...#.#...', '..##.##..'],
  model: ['.#.#.#.#.', '#########', '.#.....#.', '##.ooo.##', '.#.ooo.#.', '##.ooo.##', '.#.....#.', '#########', '.#.#.#.#.'],
  memory: ['..#####..', '.#.....#.', '.#######.', '.#.....#.', '.#######.', '.#.....#.', '.#######.', '.#..o..#.', '..#####..'],
  mcp: ['..#...#..', '..#...#..', '.#######.', '.#.....#.', '.#..o..#.', '..#...#..', '...###...', '....#....', '....#....'],
  api: ['..##.##..', '.#.....#.', '.#.....#.', '#...o...#', '.#.....#.', '.#.....#.', '..##.##..', '.........', '.........'],
  sandbox: ['#########', '#.......#', '#.......#', '#...o...#', '#.......#', '#.......#', '#########', '.........', '.........'],
  search: ['..####...', '.#....#..', '#......#.', '#..o...#.', '#......#.', '.#....#..', '..####.#.', '.......##', '........#'],
  voice: ['...###...', '..#...#..', '..#.o.#..', '..#.o.#..', '..#...#..', '#..###..#', '.#.....#.', '..#####..', '....#....'],
  ghost: ['..#####..', '.#.....#.', '#..#.#..#', '#.......#', '#.......#', '#.......#', '#.#.#.#.#', '.........', '.........'],
  adversary: ['...ooo...', '..ooooo.#', '..o#o#o.#', '..ooooo.#', '...ooo..#', '.ooooooo#', 'o.ooooo.#', '..o...o.#', '..o...o.#'],
  key: ['.........', '.###.....', '#...#....', '#.o.#####', '#...#..#.', '.###...#.', '.........', '.........', '.........'],
  alert: ['....#....', '...#.#...', '...#o#...', '..#.o.#..', '..#.o.#..', '.#.....#.', '.#..o..#.', '#########', '.........'],
  check: ['.........', '........#', '.......##', '......##.', '#....##..', '##..##...', '.####....', '..##.....', '.........'],
  report: ['######...', '#....##..', '#.....##.', '#.ooo..#.', '#.......#', '#.oooo..#', '#.......#', '#########', '.........'],
};

export function PixelIcon({ name, size = 20, className = '' }: { name: IconName; size?: number; className?: string }) {
  const rows = PIXEL[name];
  return (
    <svg viewBox="0 0 9 9" width={size} height={size} aria-hidden="true" className={`shrink-0 ${className}`} shapeRendering="crispEdges">
      {rows.flatMap((row, y) =>
        [...row].map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} className={c === 'o' ? 'fill-ember-500' : 'fill-current'} />))
      )}
    </svg>
  );
}

export function Icon({ name, blocks, size, className }: { name: IconName; blocks?: boolean; size?: number; className?: string }) {
  return blocks ? <PixelIcon name={name} size={size} className={className} /> : <LineIcon name={name} size={size} className={className} />;
}
