import { track } from './math';

/**
 * Responsive staging. Every keyframe is authored in *screen space* (sx, sy ∈ 0..1 from top-left)
 * plus a size as a fraction of the visible height, then projected into world space at runtime —
 * so the composition holds on any aspect ratio (phone portrait, tilted phone, iPad, ultrawide).
 */
export interface Pose {
  sx: number;
  sy: number;
  z: number;
  size: number; // cube edge as fraction of visible height at its depth
}

export interface Stage {
  cube: (t: number) => Pose;
  impact: Pose;
  stoneRest: Pose;
  ringOffsetY: number; // ring centre offset below the cube, in cube-size units
  ringScale: number;
}

const k = (t: number, keys: [number, Pose][]): Pose => ({
  sx: track(t, keys.map(([kt, p]) => [kt, p.sx])),
  sy: track(t, keys.map(([kt, p]) => [kt, p.sy])),
  z: track(t, keys.map(([kt, p]) => [kt, p.z])),
  size: track(t, keys.map(([kt, p]) => [kt, p.size])),
});

export function stageFor(aspect: number, orbitInDom: boolean): Stage {
  const portrait = aspect < 1.05;
  if (!portrait) {
    // laptops, desktops, tilted phones, landscape tablets
    const hero: Pose = { sx: 0.73, sy: 0.5, z: 0, size: aspect > 1.9 ? 0.36 : 0.32 };
    const s2: Pose = orbitInDom ? { sx: 0.8, sy: 0.55, z: -1, size: 0.26 } : { sx: 0.5, sy: 0.5, z: -0.5, size: 0.2 };
    const s3: Pose = { sx: 0.86, sy: aspect > 1.9 ? 0.44 : 0.24, z: -1.5, size: aspect > 1.9 ? 0.16 : 0.19 };
    return {
      cube: (t) =>
        k(t, [
          [0, hero],
          [1, s2],
          [2, { ...s2, sy: s2.sy + 0.02 }],
          [3, s3],
          [4, { ...s3, sx: s3.sx - 0.03, sy: s3.sy + 0.03 }],
        ]),
      impact: { sx: 1.02, sy: 0.4, z: -3, size: 0.2 },
      stoneRest: { sx: 0.76, sy: 0.73, z: -0.5, size: 0.28 },
      ringOffsetY: 0.35,
      ringScale: Math.min(1, aspect / 1.6),
    };
  }
  // portrait phones and portrait tablets
  const hero: Pose = { sx: 0.62, sy: 0.76, z: 0, size: aspect < 0.6 ? 0.17 : 0.2 };
  const s2: Pose = orbitInDom ? { sx: 0.5, sy: 0.86, z: -1, size: 0.13 } : { sx: 0.5, sy: 0.56, z: -0.5, size: 0.14 };
  const s3: Pose = { sx: 0.5, sy: 0.6, z: -1.5, size: 0.12 };
  return {
    cube: (t) =>
      k(t, [
        [0, hero],
        [1, s2],
        [2, s2],
        [3, s3],
        [4, { ...s3, sy: s3.sy - 0.02 }],
      ]),
    impact: { sx: 1.08, sy: 0.5, z: -3, size: 0.15 },
    stoneRest: { sx: 0.5, sy: 0.6, z: -0.5, size: 0.16 },
    ringOffsetY: 0.75,
    ringScale: Math.min(0.95, aspect * 1.3),
  };
}
