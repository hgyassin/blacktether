import type { CSSProperties, ReactNode } from 'react';
import { spriteOf, voxels } from './voxel';
import s from './Drawings.module.scss';

/**
 * S2 threat icons and S3 value icons: small voxel scenes (the 3D-printed pixel style) with one moving part
 * each, shown big under the card copy.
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

/** S3 value icons, the same scale and placement as the S2 threat icons. */
export function ValueIcon({ id }: { id: string }) {
  switch (id) {
    case 'probe':
      return (
        <Scene w={150} h={100}>
          <circle cx={45} cy={50} r={30} className={s.ring} />
          <circle cx={45} cy={50} r={30} className={s.ring} style={v({ '--delay': '1.1s' })} />
          <g className={s.bob}>{part('radar', 0, 3, 'r')}</g>
          <g className={s.blink}>{part('cube', 112, 22, 't1')}</g>
          <g className={s.blink} style={v({ '--delay': '0.4s' })}>
            {part('cube', 128, 48, 't2')}
          </g>
          <g className={s.blink} style={v({ '--delay': '0.8s' })}>
            {part('cube', 108, 70, 't3')}
          </g>
        </Scene>
      );
    case 'pii':
      return (
        <Scene w={150} h={90}>
          {part('mask', 10, 10, 'm')}
          <rect x={6} y={10} width={112} height={3} className={s.scan} />
          <g className={s.leak} style={v({ '--delay': '0.3s', '--dx': '26px', '--dy': '-14px' })}>
            {part('cube', 116, 40, 'c1')}
          </g>
        </Scene>
      );
    case 'adapt':
      return (
        <Scene w={150} h={100}>
          {part('graph', 20, 4, 'g')}
          <g className={s.flicker}>{part('cube', 112, 16, 'n1')}</g>
          <g className={s.flicker} style={v({ '--delay': '0.5s' })}>
            {part('cube', 126, 44, 'n2')}
          </g>
          <g className={s.flicker} style={v({ '--delay': '0.9s' })}>
            {part('cube', 110, 72, 'n3')}
          </g>
        </Scene>
      );
    case 'verified':
      return (
        <Scene w={150} h={100}>
          <g className={s.stamp}>{part('stamp', 20, 4, 's')}</g>
          <g className={s.pop}>{part('check', 100, 36, 'k')}</g>
        </Scene>
      );
    default:
      return null;
  }
}
