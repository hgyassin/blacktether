import type { CSSProperties, ReactNode } from 'react';
import { spriteOf, voxels } from './voxel';
import s from './Drawings.module.scss';

/**
 * S2 threat icons: small voxel scenes (the 3D-printed pixel style) with one moving part each.
 * Decorative; under reduced motion they hold a still frame.
 */
const v = (vars: Record<string, string | number>) => vars as CSSProperties;

function Scene({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={s.icon} aria-hidden="true" shapeRendering="crispEdges">
      {children}
    </svg>
  );
}
const part = (name: Parameters<typeof spriteOf>[0], x: number, y: number, key: string) => voxels(spriteOf(name), x, y, key).nodes;

export function ThreatIcon({ id }: { id: string }) {
  switch (id) {
    case 'tokens':
      return (
        <Scene w={150} h={90}>
          <g className={s.bob}>{part('key', 20, 30, 'k')}</g>
          {[0, 0.7, 1.4].map((d, i) => (
            <g key={i} className={s.leak} style={v({ '--delay': `${d}s`, '--dx': `${34 + i * 10}px`, '--dy': `${-24 + i * 8}px` })}>
              {part('cube', 104, 40, `c${i}`)}
            </g>
          ))}
        </Scene>
      );
    case 'shadow-ai':
      return (
        <Scene w={150} h={90}>
          <g className={s.fade}>{part('ghost', 40, 12, 'g')}</g>
          <g className={s.blink}>{part('cube', 118, 20, 'q1')}</g>
          <g className={s.blink} style={v({ '--delay': '0.6s' })}>
            {part('cube', 128, 34, 'q2')}
          </g>
        </Scene>
      );
    case 'mcp-hijack':
      return (
        <Scene w={150} h={100}>
          <g className={s.shake}>{part('mcp', 40, 6, 'p')}</g>
          <g className={s.flicker}>{part('bolt', 110, 18, 'b')}</g>
          <g className={s.flicker} style={v({ '--delay': '0.35s' })}>
            {part('bolt', 14, 52, 'b2')}
          </g>
        </Scene>
      );
    case 'sandbox-escape':
      return (
        <Scene w={150} h={90}>
          {part('sandbox', 30, 20, 'box')}
          <g className={s.escape}>{part('cube', 70, 18, 'e')}</g>
          <g className={s.escape} style={v({ '--delay': '0.9s' })}>
            {part('cube', 70, 18, 'e2')}
          </g>
        </Scene>
      );
    default:
      return null;
  }
}
