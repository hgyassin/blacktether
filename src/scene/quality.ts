/**
 * Quality tiers. Chosen once from the device profile + GPU hints, then adjusted live by an FPS
 * governor in the engine (resolution first, then bloom).
 *  high   — desktop/laptop: transmission glass, bloom, soft shadows, god rays, dpr ≤ 1.75
 *  medium — tablets / weaker laptops: transmission at half res, bloom, no shadow maps, dpr ≤ 1.5
 *  low    — phones: env-reflective glass (no transmission pass), no bloom, dpr ≤ 1.5
 */
export type Tier = 'high' | 'medium' | 'low';

export interface QualitySettings {
  tier: Tier;
  maxDpr: number;
  bloom: boolean;
  shadows: boolean;
  rays: boolean;
  transmissionScale: number;
  dust: number;
  antialias: boolean;
}

export function pickTier(device: 'mobile' | 'tablet' | 'desktop'): Tier {
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  if (device === 'mobile') return 'low';
  if (device === 'tablet') return cores >= 6 && mem >= 4 ? 'medium' : 'low';
  if (cores <= 4 || mem <= 4) return 'medium';
  return 'high';
}

export function settingsFor(tier: Tier): QualitySettings {
  switch (tier) {
    case 'high':
      return { tier, maxDpr: 1.75, bloom: true, shadows: true, rays: true, transmissionScale: 1, dust: 900, antialias: true };
    case 'medium':
      return { tier, maxDpr: 1.5, bloom: true, shadows: false, rays: true, transmissionScale: 0.5, dust: 500, antialias: true };
    default:
      return { tier, maxDpr: 1.5, bloom: false, shadows: false, rays: false, transmissionScale: 0.5, dust: 260, antialias: false };
  }
}
